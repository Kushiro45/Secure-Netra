// backend/server.js

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { spawn } = require("child_process");
const path = require("path");
const http = require("http"); // HTTPS: Needed for the redirect server
const https = require("https"); // HTTPS: Import the HTTPS module
const fs = require("fs"); // HTTPS: Import the File System module to read certs
require("dotenv").config();

const { authMiddleware, adminOnly } = require("./authMiddleware");
const alertsService = require("./alerts-service");
const cameraService = require("./camera-service");
const cameraHealthService = require("./camera-health-service");
const userService = require("./user-service");
const logService = require("./log-service");
const blocklistService = require("./blocklist-service");
const ipInfoService = require("./ip-info-service");
const threatIntelService = require("./threat-intel-service");
const geofenceService = require("./geofence-service");
const threatIntelSettingsService = require("./threat-intel-settings-service");
const abuseIpDbService = require("./abuseipdb-service");
const axios = require("axios");
const analyticsService = require("./analytics-service");
const evidenceService = require("./evidence-service"); // --- NEW: Import evidence service ---
const reportService = require("./report-service");

const app = express();

// --- CORS CONFIGURATION for HTTPS ---
// Define the list of allowed origins (your frontend URLs)
const allowedOrigins = [
  "https://localhost:3000",
  "http://localhost:3000", // Good to keep this for flexibility
  "https://thesecondcoming:3000",
  "https://laptop-f9knt3c7:3000"
];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = "The CORS policy for this site does not allow access from the specified Origin.";
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
  credentials: true, // Allow cookies to be sent
};

app.use(cors(corsOptions));
app.use(express.json());

// This tells Express to serve the video files from the directory you specified in mediamtx.yml
const recordingsPath = path.join(__dirname, "..", "mediamtx", "mediamtx", "recordings");
app.use("/recordings", authMiddleware, express.static(recordingsPath));
// --- MODIFIED: Add a new static path for the evidence folder ---
const evidencePath = path.join(__dirname, "..", "evidence");
app.use("/evidence", authMiddleware, express.static(evidencePath));

// --- START: ADD OTP IN-MEMORY STORE AND HELPER ---
const otpStore = new Map();

function generateOTP(userId) {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 5 * 60 * 1000; // OTP is valid for 5 minutes
  otpStore.set(userId, { otp, expiresAt });
  setTimeout(() => {
    if (otpStore.has(userId) && otpStore.get(userId).otp === otp) {
      otpStore.delete(userId);
    }
  }, 5 * 60 * 1000);
  return otp;
}
// --- END: ADD OTP IN-MEMORY STORE AND HELPER ---

// =================================================================
// START: "ZERO TRUST" POLICY ENFORCEMENT POINT (PEP) - The Gatekeeper
// =================================================================
const gatekeeper = (req, res, next) => {
  // Get the source IP address of the incoming request.
  const sourceIp = req.ip;

  // Use our new, highly-optimized function to check if the IP is on the blocklist.
  if (blocklistService.isIpBlocked(sourceIp)) {
    // If the IP is blocked:
    // 1. Log the attempt for forensic analysis.
    console.warn(
      `[GATEKEEPER] Denied blocked IP: ${sourceIp} for resource: ${req.method} ${req.originalUrl}`
    );
    logService.addLog(null, "BLOCKED_IP_DENIED", {
      ip: sourceIp,
      resource: `${req.method} ${req.originalUrl}`,
    });

    // 2. Immediately terminate the request with a generic 403 Forbidden status.
    return res.status(403).json({ message: "Forbidden" });
  }

  // If the IP is not blocked, allow the request to proceed.
  next();
};

// Register the gatekeeper globally to run for every API call.
app.use(gatekeeper);
// =================================================================
// END: "ZERO TRUST" POLICY ENFORCEMENT POINT (PEP)
// =================================================================

// =================================================================
// START: UPGRADED ATTACKER IP GENERATION (USING ABUSEIPDB)
// =================================================================
function getNewAttackerIp() {
  const maliciousIps = abuseIpDbService.getMaliciousIpCache();
  if (maliciousIps.length === 0) {
    return "1.2.3.4"; // Fallback
  }

  let attempts = 0;
  while (attempts < 100) {
    // Safety break
    const randomIndex = Math.floor(Math.random() * maliciousIps.length);
    const ip = maliciousIps[randomIndex];
    if (!blocklistService.isIpBlocked(ip)) {
      return ip; // Found a fresh, malicious IP
    }
    attempts++;
  }
  // If all cached IPs are already blocked, generate a random one as a last resort.
  return `${Math.floor(Math.random() * 255) + 1}.${Math.floor(
    Math.random() * 255
  )}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
}
// =================================================================
// END: UPGRADED ATTACKER IP GENERATION
// =================================================================

const JWT_SECRET = process.env.JWT_SECRET || "a_default_secret_for_dev";
const activeStreams = {};
let nextWsPort = 9999;
const ffmpegExecutable = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";
const ffmpegPath = path.join(__dirname, ffmpegExecutable);

// =================================================================
// START: (REFACTORED) DYNAMIC SCHEDULING LOGIC
// =================================================================
let threatIntelIntervalId = null; // A handle to our timer

/**
 * Stops any existing timer and starts a new one with the provided interval.
 * @param {number} hours - The interval in hours to check for new threat intel.
 */
function scheduleThreatIntelUpdates(hours) {
  // Always clear the old timer before starting a new one.
  if (threatIntelIntervalId) {
    clearInterval(threatIntelIntervalId);
  }

  // Basic validation to prevent errors.
  if (typeof hours !== "number" || hours <= 0) {
    console.error(`Invalid update interval: ${hours}. Threat intel updates are disabled.`);
    return;
  }

  const intervalMs = hours * 60 * 60 * 1000;
  console.log(`Scheduling threat intelligence updates to run every ${hours} hour(s).`);

  // Run it once now.
  threatIntelService.updateBlocklistFromFeeds();

  // Then, set it to run on the new schedule.
  threatIntelIntervalId = setInterval(threatIntelService.updateBlocklistFromFeeds, intervalMs);
}
// =================================================================
// END: DYNAMIC SCHEDULING LOGIC
// =================================================================
// --- NEW ENDPOINT: Create an incident report ---
app.post("/api/incidents/report", authMiddleware, async (req, res) => {
  try {
    // Extract camera and evidence data from the request body
    const { camera, evidence } = req.body;
    // Get the reporter's info from the auth token middleware
    const reporter = { id: req.user.id, username: req.user.username };

    // Basic validation to ensure required data is present
    if (!camera || !camera.id || !evidence) {
      return res.status(400).json({ message: "Camera and evidence data are required." });
    }

    // The frontend sends an array of evidence objects; we only need the filenames.
    const evidenceFilenames = evidence.map((item) => item.filename);

    // Call the service to create the report in reports.json
    const newReport = await reportService.createReport({
      camera,
      reporter,
      evidenceFilenames,
    });

    // Log this important action for security auditing
    await logService.addLog(reporter.id, "CREATE_INCIDENT_REPORT", {
      reportId: newReport.id,
      cameraName: camera.name,
    });

    // Send the newly created report back to the frontend with a "Created" status
    res.status(201).json(newReport);
  } catch (error) {
    console.error("Error creating incident report:", error);
    res.status(500).json({ message: "Failed to create incident report.", error: error.message });
  }
});

// --- NEW ENDPOINT: Get all incident reports for a specific camera ---
app.get("/api/incidents/camera/:cameraId", authMiddleware, async (req, res) => {
  try {
    const { cameraId } = req.params;
    const reports = await reportService.getReportsForCamera(cameraId);
    res.json(reports);
  } catch (error) {
    console.error(`Error fetching reports for camera ${req.params.cameraId}:`, error);
    res.status(500).json({ message: "Failed to fetch incident reports." });
  }
});
// --- NEW ENDPOINT: Delete a resolved incident report ---
app.delete("/api/incidents/:reportId", authMiddleware, async (req, res) => {
  try {
    const { reportId } = req.params;
    const { id: userId, username } = req.user;

    const wasDeleted = await reportService.deleteReport(reportId);

    if (wasDeleted) {
      await logService.addLog(userId, "DELETE_INCIDENT_REPORT", {
        reportId,
        deletedBy: username,
      });
      // Use 204 No Content for successful deletions
      res.status(204).send();
    } else {
      res.status(404).json({ message: "Report not found." });
    }
  } catch (error) {
    console.error(`Error deleting report ${req.params.reportId}:`, error);
    res.status(500).json({ message: "Failed to delete incident report." });
  }
});
// --- NEW ENDPOINT: Update the status of an incident report ---
app.put("/api/incidents/:reportId/status", authMiddleware, async (req, res) => {
  try {
    const { reportId } = req.params;
    const { newStatus } = req.body;
    const { id: userId, username } = req.user;

    if (!newStatus) {
      return res.status(400).json({ message: "New status is required." });
    }

    const updatedReport = await reportService.updateReportStatus(reportId, newStatus);

    await logService.addLog(userId, "UPDATE_INCIDENT_STATUS", {
      reportId,
      oldStatus: updatedReport.status, // Note: This will be the same as newStatus
      newStatus,
      updatedBy: username,
    });

    res.json(updatedReport);
  } catch (error) {
    console.error(`Error updating status for report ${req.params.reportId}:`, error);
    res.status(500).json({ message: "Failed to update incident status." });
  }
});

function startStream(rtspUrl, wsPort, username) {
  const WebSocket = require("ws");
  const wss = new WebSocket.Server({ port: wsPort });
  console.log(`Stream WebSocket server started on port ${wsPort}`);
  const ffmpegArgs = [
    "-rtsp_transport",
    "udp",
    "-i",
    rtspUrl,
    "-f",
    "mpegts",
    "-codec:v",
    "mpeg1video",
    "-s",
    "640x360",
    "-b:v",
    "500k",
    "-r",
    "20",
    "-preset",
    "ultrafast",
    "-tune",
    "zerolatency",
    "-bf",
    "0",
    "pipe:1",
  ];
  const ffmpegProcess = spawn(ffmpegPath, ffmpegArgs);
  activeStreams[rtspUrl] = { process: ffmpegProcess, wss: wss };
  alertsService.generateStreamAccessedAlert(username, rtspUrl);
  ffmpegProcess.stdout.on("data", (data) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) client.send(data);
    });
  });
  ffmpegProcess.stderr.on("data", (data) => console.log(`FFMPEG (${wsPort}): ${data}`));
  ffmpegProcess.on("close", (code) => {
    console.log(`FFMPEG process for port ${wsPort} exited with code ${code}`);
    if (code !== 0) alertsService.generateStreamFailedAlert(rtspUrl, code);
    wss.close();
    delete activeStreams[rtspUrl];
  });
  wss.on("close", () => {
    if (activeStreams[rtspUrl]) activeStreams[rtspUrl].process.kill("SIGKILL");
  });
}

// --- START: REPLACEMENT FOR /api/login ---
// In backend/server.js

app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const sourceIp = req.ip;
    const userAgent = req.headers["user-agent"]; // Get the User-Agent
    const country = await ipInfoService.getCountryForIp(sourceIp);

    // --- PRESERVED FEATURE: Geofencing ---
    if (!geofenceService.isCountryAllowed(country)) {
      await alertsService.generateGeofenceAlert(sourceIp, username, country);
      await logService.addLog(null, "LOGIN_FAIL_GEOFENCE", {
        ip: sourceIp,
        country,
        attemptedUser: username,
      });
      return res
        .status(403)
        .json({ message: `Access denied. Logins from ${country} are not permitted.` });
    }

    const user = await userService.findUserByUsername(username);

    // --- CHANGE #1: Block logins from inactive accounts ---
    if (user && user.status === "inactive") {
      await logService.addLog(user.id, "LOGIN_FAIL_INACTIVE", { ip: sourceIp });
      return res.status(403).json({ message: "Your account has been disabled." });
    }

    // --- PRESERVED FEATURE: Failed Login & Brute-Force Trigger ---
    if (!user || !(await bcrypt.compare(password, user.password))) {
      await alertsService.generateFailedLoginAlert(sourceIp, username);
      await logService.addLog(null, "LOGIN_FAIL", { ip: sourceIp, attemptedUser: username });
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // --- NEW FEATURE: Context-Aware Logic ---
    const isFirstLogin = !user.lastLoginIp || !user.lastLoginUserAgent;
    const contextMatch = user.lastLoginIp === sourceIp && user.lastLoginUserAgent === userAgent;

    if (isFirstLogin || contextMatch) {
      // If context is fine, proceed with normal login

      // --- CHANGE #2: Update the last login timestamp ---
      await userService.updateUserLastLogin(user.id);

      await userService.updateUserLoginContext(user.id, sourceIp, userAgent);
      await alertsService.generateSuccessfulLoginAlert(req, user.username);
      await logService.addLog(user.id, "LOGIN_SUCCESS", { ip: sourceIp });
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: "8h" }
      );
      res.json({
        message: "Login successful",
        token,
        user: { id: user.id, username: user.username, role: user.role },
      });
    } else {
      // If context mismatch, trigger OTP step-up
      const otp = generateOTP(user.id);
      console.log(`\n\n--- OTP FOR ${user.username}: ${otp} ---\n\n`); // For demo
      await logService.addLog(user.id, "LOGIN_STEP_UP_REQUIRED", { ip: sourceIp, userAgent });
      const stepUpToken = jwt.sign({ id: user.id, type: "step-up" }, JWT_SECRET, {
        expiresIn: "5m",
      });
      res.status(200).json({
        stepUpRequired: true,
        message: "Verification required. An OTP has been sent.",
        stepUpToken: stepUpToken,
      });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});
// --- END: REPLACEMENT FOR /api/login ---
// In backend/server.js

app.put("/api/users/:id/status", authMiddleware, adminOnly, async (req, res) => {
  try {
    const userIdToToggle = parseInt(req.params.id, 10);

    // Safety Check: Prevent an admin from deactivating their own account
    if (req.user.id === userIdToToggle) {
      return res.status(400).json({ message: "Admin cannot change their own status." });
    }

    const updatedUser = await userService.toggleUserStatus(userIdToToggle);
    await logService.addLog(req.user.id, "TOGGLE_USER_STATUS", {
      toggledUser: updatedUser.username,
      newStatus: updatedUser.status,
    });
    res.json(updatedUser);
  } catch (error) {
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: "Error toggling user status", error: error.message });
  }
});

// In backend/server.js

app.get("/api/logs/all-user-logs", authMiddleware, adminOnly, async (req, res) => {
  try {
    // 1. Get all logs from the system
    // We use a very large limit to ensure we get everything
    const { logs } = await logService.getLogs({ limit: Number.MAX_SAFE_INTEGER });

    // 2. Get all users to map IDs to usernames
    const users = await userService.getUsers();
    const userMap = new Map(users.map((user) => [user.id, user.username]));

    // 3. Filter for logs that belong to a user and enrich them with the username
    const enrichedLogs = logs
      .filter((log) => log.userId) // Only include logs that have a userId
      .map((log) => ({
        ...log,
        username: userMap.get(log.userId) || "Unknown User", // Add username to each log
      }));

    res.json(enrichedLogs);
  } catch (error) {
    console.error("Error fetching all user logs:", error);
    res.status(500).json({ message: "Failed to fetch all user logs." });
  }
});

// --- START: ADD THIS NEW ENDPOINT ---
app.post("/api/login/step-up", async (req, res) => {
  try {
    const { stepUpToken, otp } = req.body;
    const sourceIp = req.ip;
    const userAgent = req.headers["user-agent"];

    if (!stepUpToken || !otp) {
      return res.status(400).json({ message: "Token and OTP are required." });
    }

    let decoded;
    try {
      decoded = jwt.verify(stepUpToken, JWT_SECRET);
      if (decoded.type !== "step-up") throw new Error("Invalid token type");
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired verification session." });
    }

    const storedOtpData = otpStore.get(decoded.id);

    if (!storedOtpData || storedOtpData.expiresAt < Date.now() || storedOtpData.otp !== otp) {
      await logService.addLog(decoded.id, "LOGIN_STEP_UP_FAIL", { ip: sourceIp });
      return res.status(401).json({ message: "OTP is incorrect or has expired." });
    }

    // If OTP is correct:
    otpStore.delete(decoded.id); // Clean up used OTP
    await userService.updateUserLoginContext(decoded.id, sourceIp, userAgent);
    const user = await userService.findUserById(decoded.id);
    await alertsService.generateSuccessfulLoginAlert(req, user.username);
    await logService.addLog(user.id, "LOGIN_STEP_UP_SUCCESS", { ip: sourceIp });
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: "8h" }
    );
    res.json({
      message: "Verification successful",
      token,
      user: { id: user.id, username: user.username, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});
// --- END: ADD THIS NEW ENDPOINT ---

// --- START: ADD THIS NEW ENDPOINT FOR RESENDING OTP ---
app.post("/api/login/resend-otp", async (req, res) => {
  try {
    const { stepUpToken } = req.body;

    if (!stepUpToken) {
      return res.status(400).json({ message: "Verification token is required." });
    }

    let decoded;
    try {
      decoded = jwt.verify(stepUpToken, JWT_SECRET);
      if (decoded.type !== "step-up") throw new Error("Invalid token type");
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired verification session." });
    }

    const user = await userService.findUserById(decoded.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const newOtp = generateOTP(user.id);
    console.log(`\n\n--- (RESEND) NEW OTP FOR ${user.username}: ${newOtp} ---\n\n`);

    await logService.addLog(user.id, "OTP_RESENT", { ip: req.ip });

    res.status(200).json({ message: "A new OTP has been sent." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});
// --- END: ADD THIS NEW ENDPOINT ---

app.get("/api/geofence", authMiddleware, adminOnly, async (req, res) => {
  try {
    const settings = await geofenceService.getSettings();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: "Error fetching geofence settings", error: error.message });
  }
});

app.put("/api/geofence", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { enabled, countries, mode } = req.body;
    if (
      typeof enabled !== "boolean" ||
      !["allow", "deny"].includes(mode) ||
      !Array.isArray(countries)
    ) {
      return res.status(400).json({ message: "Invalid settings format." });
    }
    const updatedSettings = await geofenceService.updateSettings({ enabled, countries, mode });
    await logService.addLog(req.user.id, "GEOFENCE_UPDATED", { enabled, countries, mode });
    res.json(updatedSettings);
  } catch (error) {
    res.status(500).json({ message: "Error updating geofence settings", error: error.message });
  }
});

app.get("/api/users", authMiddleware, adminOnly, async (req, res) => {
  try {
    const users = await userService.getUsers();
    const safeUsers = users.map(({ password, ...user }) => user);
    res.json(safeUsers);
  } catch (error) {
    res.status(500).json({ message: "Error fetching users", error: error.message });
  }
});

app.post("/api/users", authMiddleware, adminOnly, async (req, res) => {
  try {
    // FIX 1: Add 'email' to the destructuring
    const { username, password, role, email } = req.body;

    if (!username || !password || !role) {
      return res.status(400).json({ message: "Username, password, and role are required." });
    }

    // FIX 2: Pass 'email' to the addUser service
    const newUser = await userService.addUser({ username, password, role, email });

    await logService.addLog(req.user.id, "ADD_USER", {
      createdUser: newUser.username,
      assignedRole: newUser.role,
    });
    const { password: _, ...safeNewUser } = newUser;
    res.status(201).json(safeNewUser);
  } catch (error) {
    if (error.message.includes("already exists")) {
      return res.status(409).json({ message: error.message });
    }
    res.status(500).json({ message: "Error adding user", error: error.message });
  }
});

app.delete("/api/users/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const userIdToDelete = parseInt(req.params.id, 10);
    if (req.user.id === userIdToDelete) {
      return res.status(400).json({ message: "Admin cannot delete themselves." });
    }
    const removedUser = await userService.removeUser(userIdToDelete);
    await logService.addLog(req.user.id, "DELETE_USER", {
      removedUserId: userIdToDelete,
      removedUsername: removedUser.username,
    });
    res.status(204).send();
  } catch (error) {
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: "Error deleting user", error: error.message });
  }
});

app.put("/api/users/:id/reset-password", authMiddleware, adminOnly, async (req, res) => {
  try {
    const userIdToReset = parseInt(req.params.id, 10);
    const { newPassword } = req.body;
    if (!newPassword) {
      return res.status(400).json({ message: "New password is required." });
    }
    await userService.resetPassword(userIdToReset, newPassword);
    const user = await userService.findUserById(userIdToReset);
    await logService.addLog(req.user.id, "RESET_PASSWORD", { resetUser: user.username });
    res.json({ message: `Password for user ${user.username} has been reset.` });
  } catch (error) {
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: "Error resetting password", error: error.message });
  }
});

app.put("/api/users/:id/role", authMiddleware, adminOnly, async (req, res) => {
  try {
    const userIdToChange = parseInt(req.params.id, 10);
    const { newRole } = req.body;
    if (!newRole) {
      return res.status(400).json({ message: "A new role is required." });
    }
    if (req.user.id === userIdToChange && newRole !== "Admin") {
      return res.status(400).json({ message: "Admin cannot demote themselves." });
    }
    const { updatedUser, oldRole } = await userService.changeUserRole(userIdToChange, newRole);
    await logService.addLog(req.user.id, "CHANGE_ROLE", {
      changedUser: updatedUser.username,
      fromRole: oldRole,
      toRole: newRole,
    });
    res.json(updatedUser);
  } catch (error) {
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: "Error changing user role", error: error.message });
  }
});

app.get("/api/blocklist", authMiddleware, adminOnly, async (req, res) => {
  try {
    const ips = await blocklistService.getBlockedIPs();
    res.json(ips);
  } catch (error) {
    res.status(500).json({ message: "Error fetching blocklist", error: error.message });
  }
});

app.post("/api/blocklist", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { ip, reason } = req.body;
    if (!ip || !reason) {
      return res.status(400).json({ message: "IP and reason are required." });
    }
    const newEntry = await blocklistService.blockIP({ ip, reason });
    if (!newEntry) {
      return res.status(409).json({ message: "IP is already on the blocklist." });
    }
    await logService.addLog(req.user.id, "IP_BLOCKED", { blockedIp: ip, reason });
    res.status(201).json(newEntry);
  } catch (error) {
    res.status(500).json({ message: "Error blocking IP", error: error.message });
  }
});

// --- START: NEW ENDPOINT TO CLEAR THE ENTIRE BLOCKLIST ---
app.delete("/api/blocklist", authMiddleware, adminOnly, async (req, res) => {
  try {
    // This function will be created in the next step
    await blocklistService.clearBlocklist();

    // Log the action for auditing purposes
    await logService.addLog(req.user.id, "BLOCKLIST_CLEARED", {
      action: "All IPs unblocked",
    });

    // Respond with a "204 No Content" success status
    res.status(204).send();
  } catch (error) {
    console.error("Error clearing blocklist:", error);
    res.status(500).json({ message: "Error clearing the blocklist", error: error.message });
  }
});
// --- END: NEW ENDPOINT ---

app.delete("/api/blocklist/:ip", authMiddleware, adminOnly, async (req, res) => {
  try {
    const ipToUnblock = decodeURIComponent(req.params.ip);
    const success = await blocklistService.unblockIP(ipToUnblock);
    if (!success) {
      return res.status(404).json({ message: "IP not found on the blocklist." });
    }
    await logService.addLog(req.user.id, "IP_UNBLOCKED", { unblockedIp: ipToUnblock });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: "Error unblocking IP", error: error.message });
  }
});

// --- NEW: ENDPOINT TO SET IP BLOCK TIMEOUT ---
app.put("/api/blocklist/:ip/timeout", authMiddleware, adminOnly, async (req, res) => {
  try {
    const ipToUpdate = decodeURIComponent(req.params.ip);
    const { duration } = req.body;

    if (!duration) {
      return res.status(400).json({ message: "A duration is required." });
    }

    const updatedEntry = await blocklistService.setIpTimeout(ipToUpdate, duration);

    if (!updatedEntry) {
      return res.status(404).json({ message: "IP not found on the blocklist." });
    }

    await logService.addLog(req.user.id, "IP_TIMEOUT_SET", {
      ip: ipToUpdate,
      newDuration: duration,
    });

    res.json(updatedEntry);
  } catch (error) {
    res.status(500).json({ message: "Error setting IP timeout", error: error.message });
  }
});

app.get("/api/ip-info/:ip", authMiddleware, adminOnly, async (req, res) => {
  try {
    const ipAddress = decodeURIComponent(req.params.ip);
    const ipInfo = await ipInfoService.getIpInfo(ipAddress);
    res.json(ipInfo);
  } catch (error) {
    res.status(500).json({ message: "Error fetching IP information", error: error.message });
  }
});

// =================================================================
// EXPANDED ATTACK SIMULATION ENDPOINT
// =================================================================
app.post("/api/simulate/attack", authMiddleware, adminOnly, async (req, res) => {
  const { type } = req.body;
  if (!type) return res.status(400).json({ message: "Simulation type is required." });

  try {
    // Use our new function to get a fresh IP for every attack
    const ip = getNewAttackerIp();

    switch (type) {
      case "brute-force":
        for (let i = 0; i < 5; i++) {
          await alertsService.generateFailedLoginAlert(ip, "admin");
        }
        break;

      case "credential-stuffing":
        const ips = [getNewAttackerIp(), getNewAttackerIp(), getNewAttackerIp()];
        const users = ["root", "guest", "user1"];
        for (const attackIp of ips) {
          await alertsService.generateFailedLoginAlert(
            attackIp,
            users[Math.floor(Math.random() * users.length)]
          );
          await blocklistService.blockIP({
            ip: attackIp,
            reason: "Automatic block: Credential stuffing.",
          });
        }
        break;

      case "sql-injection":
        const payload = "' OR '1'='1' --";
        await alertsService.generateSqlInjectionAlert(ip, payload);
        await blocklistService.blockIP({ ip, reason: "Automatic block: SQL Injection attempt." });
        break;

      case "insider-threat":
        await alertsService.generatePrivilegeEscalationAlert("testuser", ip, "GET /api/users");
        break;

      case "geofence-violation":
        const geoIp = "81.24.0.1"; // Static IP from Romania
        await alertsService.generateGeofenceAlert(geoIp, "testuser", "Romania");
        await blocklistService.blockIP({ ip: geoIp, reason: "Auto-block: Geofence Violation." });
        break;

      case "port-scan":
        const ports = [21, 22, 23, 80, 443, 3306, 3389, 8080];
        await alertsService.generatePortScanAlert(ip, ports);
        await blocklistService.blockIP({ ip, reason: "Automatic block: Port scan detected." });
        break;

      case "known-c2":
        const knownBadIp = getNewAttackerIp();
        await blocklistService.blockIP({ ip: knownBadIp, reason: "Threat Intel: Known C2 Server" });
        await alertsService.generateKnownThreatAlert(knownBadIp, "GET /api/cameras");
        break;

      case "log-tampering":
        const endpoint = "/api/logs/clear-all";
        await alertsService.generateLogTamperAlert(ip, endpoint);
        await blocklistService.blockIP({ ip, reason: "Auto-block: Log tampering attempt." });
        break;

      case "camera-tampering":
        // This simulation now triggers one of the honeypot endpoints.
        const honeypotUrl = "/api/cameras/all/root-access";
        // The 'ip' variable is the unique malicious IP already generated for this simulation.
        const mockReq = {
          ip: ip,
          originalUrl: honeypotUrl,
          method: "GET",
          headers: {
            "user-agent": "Simulated Attacker/5.0",
          },
        };

        // 1. Generate the same alert that a real honeypot would, using the mock request.
        await alertsService.generateHoneypotAlert(mockReq);
        // 2. Block the simulated attacker's IP with a clear, descriptive reason.
        await blocklistService.blockIP({
          ip: ip,
          reason: `Honeypot triggered (${honeypotUrl}).`,
        });
        break;

      case "data-exfiltration":
        await alertsService.generateDataExfiltrationAlert(ip, "5.2 GB");
        await blocklistService.blockIP({ ip, reason: "Auto-block: Data Exfiltration Anomaly." });
        break;

      default:
        return res.status(400).json({ message: "Invalid simulation type." });
    }

    await new Promise((resolve) => setTimeout(resolve, 100));

    res.json({ message: `Simulation '${type}' completed successfully.` });
  } catch (error) {
    console.error(`Error running simulation '${type}':`, error);
    res.status(500).json({ message: "Server error during simulation.", error: error.message });
  }
});

app.get("/api/logs", authMiddleware, adminOnly, async (req, res) => {
  try {
    const options = {
      page: parseInt(req.query.page, 10) || 0,
      limit: parseInt(req.query.limit, 10) || 10,
      query: req.query.query || "",
      level: req.query.level || "All",
      type: req.query.type || "All",
    };
    const result = await logService.getLogs(options);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Error fetching logs", error: error.message });
  }
});

app.get("/api/users/:id/logs", authMiddleware, adminOnly, async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);
    const userLogs = await logService.getLogsByUserId(userId);
    res.json(userLogs);
  } catch (error) {
    res.status(500).json({ message: "Error fetching user logs", error: error.message });
  }
});

app.get("/api/my-logs", authMiddleware, async (req, res) => {
  try {
    const userLogs = await logService.getLogsByUserId(req.user.id);
    res.json(userLogs);
  } catch (error) {
    res.status(500).json({ message: "Error fetching your logs", error: error.message });
  }
});

app.get("/api/threat-intel/tactics", authMiddleware, adminOnly, (req, res) => {
  try {
    const tactics = threatIntelService.getAllTactics();
    res.json(tactics);
  } catch (error) {
    res.status(500).json({ message: "Error fetching MITRE ATT&CK tactics." });
  }
});

app.get("/api/threat-intel/techniques/:tactic", authMiddleware, adminOnly, (req, res) => {
  try {
    const tacticShortname = req.params.tactic;
    const techniques = threatIntelService.getTechniquesByTactic(tacticShortname);
    res.json(techniques);
  } catch (error) {
    res.status(500).json({ message: "Error fetching techniques for tactic." });
  }
});

app.get("/api/threat-intel/technique/:techniqueId", authMiddleware, (req, res) => {
  try {
    const { techniqueId } = req.params;
    const technique = threatIntelService.getTechniqueById(techniqueId);
    if (!technique) {
      return res.status(404).json({ message: "Technique not found." });
    }
    res.json(technique);
  } catch (error) {
    res.status(500).json({ message: "Error fetching technique details." });
  }
});

app.get("/api/threat-intel/settings", authMiddleware, adminOnly, async (req, res) => {
  try {
    const settings = await threatIntelSettingsService.getSettings();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: "Error fetching threat intelligence settings." });
  }
});

app.put("/api/threat-intel/settings", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { updateIntervalHours } = req.body;
    if (typeof updateIntervalHours !== "number" || updateIntervalHours <= 0) {
      return res.status(400).json({ message: "Invalid update interval provided." });
    }
    const updatedSettings = await threatIntelSettingsService.updateSettings({
      updateIntervalHours,
    });

    scheduleThreatIntelUpdates(updatedSettings.updateIntervalHours);

    await logService.addLog(req.user.id, "THREAT_INTEL_INTERVAL_UPDATED", {
      newIntervalHours: updatedSettings.updateIntervalHours,
    });
    res.json(updatedSettings);
  } catch (error) {
    res.status(500).json({ message: "Error updating threat intelligence settings." });
  }
});

// =================================================================
// START: HTTPS-ENFORCED AND CONFIGURABLE STREAM DETAILS ENDPOINT
// =================================================================
const mediamtxCert = fs.readFileSync(path.join(__dirname, "..", "mediamtx", "server.crt"));

// This httpsAgent is now guaranteed to be used by Axios
const httpsAgent = new https.Agent({
  ca: mediamtxCert,
});

app.get("/api/stream-details/:cameraPath", authMiddleware, async (req, res) => {
  const { cameraPath } = req.params;
  const mediamtxApiUrl = process.env.MEDIAMTX_API_URL || "https://localhost:9997";

  try {
    // Using axios.get() which correctly uses the httpsAgent
    const apiResponse = await axios.get(`${mediamtxApiUrl}/v3/paths/get/${cameraPath}`, {
      httpsAgent: httpsAgent, // Note: the property is 'httpsAgent' for axios
    });

    // The actual data is in the .data property of the response
    const streamData = apiResponse.data;

    let encryptionType = "Unsecure (RTSP/WS)";
    let isSecure = false;
    if (streamData.source && streamData.source.type === "rtspSession") {
      if (streamData.source.transport === "tls") {
        encryptionType = "Secure (RTSPS)";
        isSecure = true;
      }
    }
    const connectedClients = streamData.readerCount || 0;
    res.json({
      status: "active",
      connectedClients,
      encryptionType,
      isSecure,
    });
  } catch (error) {
    // Axios provides detailed error objects
    if (error.response && error.response.status === 404) {
      return res.json({
        status: "inactive",
        connectedClients: 0,
        encryptionType: "N/A",
        isSecure: false,
      });
    }

    // The 'self-signed cert' error will no longer happen, but we keep this for other errors
    console.error(`Failed to get stream details for path '${cameraPath}':`, error.message);
    res.status(500).json({ message: "Failed to fetch stream details from server" });
  }
});
// =================================================================
// END: HTTPS-ENFORCED AND CONFIGURABLE STREAM DETAILS ENDPOINT
// =================================================================
app.get("/api/analytics/dashboard", authMiddleware, async (req, res) => {
  // ADD THIS LOG to be 100% sure the request is hitting the server
  console.log("--- Received request for /api/analytics/dashboard ---");

  try {
    const data = await analyticsService.getDashboardData();
    res.json(data);
  } catch (error) {
    // THIS CATCH BLOCK WILL EXECUTE AND SHOW US THE ERROR
    console.error("--- ANALYTICS ENDPOINT CRASHED ---", error); // Makes the error stand out
    res.status(500).json({ message: "Failed to retrieve analytics data.", error: error.message });
  }
});
// Add this near your other routes in backend/server.js

app.get("/api/analytics/attack-chain/:ip", authMiddleware, async (req, res) => {
  try {
    const { ip } = req.params;
    const data = await analyticsService.getAttackChainForIp(ip);
    res.json(data);
  } catch (error) {
    console.error(`Error fetching attack chain for IP ${req.params.ip}:`, error);
    res.status(500).json({ message: "Failed to retrieve attack chain data." });
  }
});

app.get("/api/alerts", authMiddleware, async (req, res) => {
  const allAlerts = await alertsService.getAlerts();
  res.json(allAlerts);
});

app.get("/api/security-alerts", authMiddleware, async (req, res) => {
  try {
    const securityAlerts = await alertsService.getSecurityAlerts();
    res.json(securityAlerts);
  } catch (error) {
    res.status(500).json({ message: "Error fetching security alerts", error: error.message });
  }
});

app.delete("/api/security-alerts", authMiddleware, adminOnly, async (req, res) => {
  try {
    await alertsService.clearSecurityAlerts();
    await logService.addLog(req.user.id, "CLEAR_ALERTS", { alertType: "security" });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: "Error clearing security alerts", error: error.message });
  }
});

app.delete("/api/security-alerts/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const wasDismissed = await alertsService.dismissSecurityAlert(id);
    if (wasDismissed) {
      res.status(204).send();
    } else {
      res.status(404).json({ message: "Alert not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Error dismissing security alert", error: error.message });
  }
});

app.post("/api/start-stream", authMiddleware, async (req, res) => {
  const { rtspUrl } = req.body;
  const { username, id } = req.user;
  if (!rtspUrl) return res.status(400).json({ message: "RTSP URL is required" });
  await logService.addLog(id, "VIEW_STREAM", { rtspUrl: rtspUrl });
  if (activeStreams[rtspUrl]) {
    const wsPort = activeStreams[rtspUrl].wss.options.port;
    return res.json({ wsPort });
  }
  const wsPort = nextWsPort++;
  startStream(rtspUrl, wsPort, username);
  res.json({ wsPort });
});

app.get("/api/cameras", authMiddleware, async (req, res) => {
  try {
    const cameras = await cameraService.getCameras();
    res.json(cameras);
  } catch (error) {
    res.status(500).json({ message: "Error fetching cameras", error: error.message });
  }
});

app.post("/api/cameras", authMiddleware, adminOnly, async (req, res) => {
  try {
    const newCamera = req.body;
    const { username, id } = req.user;
    if (!newCamera.name || !newCamera.rtspUrl) {
      return res.status(400).json({ message: "Camera name and RTSP URL are required." });
    }
    const addedCamera = await cameraService.addCamera(newCamera);
    alertsService.generateCameraAddedAlert(addedCamera.name, username);
    await logService.addLog(id, "ADD_CAMERA", { cameraName: addedCamera.name });
    res.status(201).json(addedCamera);
  } catch (error) {
    res.status(500).json({ message: "Error adding camera", error: error.message });
  }
});

app.delete("/api/cameras/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { username, id: userId } = req.user;
    const cameras = await cameraService.getCameras();
    const cameraToRemove = cameras.find((cam) => cam.id === Number(id));
    if (cameraToRemove) {
      const wasRemoved = await cameraService.removeCamera(id);
      if (wasRemoved) {
        alertsService.generateCameraRemovedAlert(cameraToRemove.name, username);
        await logService.addLog(userId, "DELETE_CAMERA", { cameraName: cameraToRemove.name });
        res.status(204).send();
      } else {
        res.status(404).json({ message: "Camera not found for deletion" });
      }
    } else {
      res.status(404).json({ message: "Camera not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Error deleting camera", error: error.message });
  }
});

app.get("/api/cameras/status", authMiddleware, async (req, res) => {
  try {
    const statuses = await cameraHealthService.getAllCameraStatuses();
    res.json(statuses);
  } catch (error) {
    res.status(500).json({ message: "Failed to get camera statuses", error: error.message });
  }
});

// backend/index.js

// ... other code ...

// REVISED ENDPOINT: Get recordings for a specific camera by its ID
app.get("/api/cameras/:id/recordings", authMiddleware, async (req, res) => {
  try {
    const cameraId = parseInt(req.params.id, 10);
    const camera = await cameraService.getCameraById(cameraId);

    if (!camera) {
      return res.status(404).json({ message: "Camera not found" });
    }

    // --- THIS IS THE NEW, SMARTER LOGIC ---
    // 1. Parse the full RTSP URL from the database.
    const url = new URL(camera.rtspUrl);

    // 2. Extract the pathname (e.g., "/cam1") and remove the leading slash.
    const actualPath = url.pathname.substring(1);

    // 3. Use this *correct* path to find the recordings.
    const recordings = await cameraService.getRecordingsForCamera(actualPath);
    // --- END OF NEW LOGIC ---

    // Send the list of filenames back to the frontend
    res.json(recordings);
  } catch (error) {
    console.error(`Error fetching recordings for camera ID ${req.params.id}:`, error);
    res.status(500).json({ message: "Failed to fetch recordings" });
  }
});

// --- FIXED ENDPOINT: Trigger a snapshot capture ---
app.post("/api/cameras/:id/snapshot", authMiddleware, async (req, res) => {
  try {
    const camera = await cameraService.getCameraById(parseInt(req.params.id, 10));
    if (!camera) return res.status(404).json({ message: "Camera not found" });

    // The 'captureSnapshot' service returns the full evidence object.
    const newEvidence = await cameraService.captureSnapshot(camera);
    // Send the flat object directly in the response.
    res.status(201).json(newEvidence);
  } catch (error) {
    res.status(500).json({ message: "Failed to capture snapshot.", error: error.message });
  }
});

// --- FIXED ENDPOINT: Trigger a video clip capture ---
app.post("/api/cameras/:id/clip", authMiddleware, async (req, res) => {
  try {
    const camera = await cameraService.getCameraById(parseInt(req.params.id, 10));
    if (!camera) return res.status(404).json({ message: "Camera not found" });

    // The 'captureClip' service returns the full evidence object.
    const newEvidence = await cameraService.captureClip(camera);
    // Send the flat object directly in the response.
    res.status(201).json(newEvidence);
  } catch (error) {
    res.status(500).json({ message: "Failed to capture clip.", error: error.message });
  }
});

// ... rest of the file

// =================================================================
// START: HONEYPOT ENDPOINTS (ACTIVE DEFENSE UPGRADE)
// =================================================================
const honeypotEndpoints = [
  "/api/system/export-config-full",
  "/api/cameras/all/root-access",
  "/api/users/all/credentials",
];

honeypotEndpoints.forEach((path) => {
  app.all(path, async (req, res) => {
    const attackerIp = req.ip;
    await alertsService.generateHoneypotAlert(req);
    await blocklistService.blockIP({
      ip: attackerIp,
      reason: `Automatic block: Honeypot endpoint (${req.originalUrl}) triggered.`,
    });
    res.status(403).json({
      error: "Forbidden",
      message: "You do not have the required administrative privileges to access this resource.",
    });
  });
});
// =================================================================
// END: HONEYPOT ENDPOINTS
// =================================================================

// GET /api/dashboard-stats - Provides key statistics for the HUD
app.get("/api/dashboard-stats", async (req, res) => {
  try {
    // --- THIS IS THE FIX ---
    // We call getLogs with a very high limit to get all logs, then destructure the 'logs' property.
    const { logs: logsArray } = await logService.getLogs({ limit: Number.MAX_SAFE_INTEGER });

    if (!Array.isArray(logsArray)) {
      console.error("logService.getLogs() did not resolve to an array:", logsArray);
      return res.json({ failedLogins24h: 0 });
    }

    const now = new Date();
    const twentyFourHoursAgo = now.getTime() - 24 * 60 * 60 * 1000;

    const failedLogins24h = logsArray.filter((log) => {
      const logTimestamp = new Date(log.timestamp).getTime();
      return log.action === "LOGIN_FAIL" && logTimestamp > twentyFourHoursAgo;
    }).length;

    res.json({
      failedLogins24h: failedLogins24h,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ error: "Could not retrieve dashboard statistics" });
  }
});


// --- START: EVIDENCE MANAGEMENT API ROUTES ---

// Route to handle the deletion of a specific evidence file.
app.delete("/api/evidence/:filename", authMiddleware, async (req, res) => {
  try {
    const { filename } = req.params;
    const { id: userId, username } = req.user;

    // Optional: Keep this log for debugging purposes if you want.
    console.log(`[server.js] DELETE request received for filename: "${filename}"`);

    const wasDeleted = await evidenceService.deleteEvidence(filename);

    if (wasDeleted) {
      // Log the action for security auditing purposes.
      await logService.addLog(userId, "DELETE_EVIDENCE", {
        deletedFile: filename,
        deletedBy: username,
      });
      // Respond with 204 No Content, which is the standard for a successful DELETE operation.
      res.status(204).send();
    } else {
      // If the service returns false, it means the file/record wasn't found in the database.
      res.status(404).json({ message: "Evidence not found." });
    }
  } catch (error) {
    console.error(`Error deleting evidence ${req.params.filename}:`, error);
    res.status(500).json({ message: "Server error during evidence deletion." });
  }
});

// Route to get all evidence records for a specific camera.
app.get("/api/cameras/:id/evidence", authMiddleware, async (req, res) => {
  try {
    const cameraId = parseInt(req.params.id, 10);
    const evidence = await evidenceService.getEvidenceForCamera(cameraId);
    res.json(evidence);
  } catch (error) {
    console.error(`Error fetching evidence for camera ${req.params.id}:`, error);
    res.status(500).json({ message: "Failed to fetch evidence." });
  }
});


// =================================================================
// START: HTTPS SERVER SETUP
// =================================================================

// Define ports for HTTP and HTTPS
const HTTP_PORT = process.env.PORT || 5000;
const HTTPS_PORT = process.env.HTTPS_PORT || 8443;

// SSL/TLS certificate options
const options = {
  key: fs.readFileSync(path.join(__dirname, "../mediamtx/server.key")),
  cert: fs.readFileSync(path.join(__dirname, "../mediamtx/server.crt")),
};

// Create the secure HTTPS server
const httpsServer = https.createServer(options, app);

httpsServer.listen(HTTPS_PORT, async () => {
  console.log(`✅ HTTPS Server is running on port ${HTTPS_PORT}`);

  // Initialize dynamic background tasks
  try {
    const settings = await threatIntelSettingsService.getSettings();
    scheduleThreatIntelUpdates(settings.updateIntervalHours);
  } catch (error) {
    console.error("Failed to initialize threat intelligence scheduler, using default:", error);
    // Fallback to a default interval if settings can't be loaded
    scheduleThreatIntelUpdates(4);
  }
});

// Create an insecure HTTP server that redirects to HTTPS
const httpServer = http.createServer((req, res) => {
  res.writeHead(301, { Location: `https://localhost:${HTTPS_PORT}${req.url}` });
  res.end();
});

httpServer.listen(HTTP_PORT, () => {
  console.log(` HTTP server is running on port ${HTTP_PORT} and will redirect to HTTPS.`);
});
// =================================================================
// END: HTTPS SERVER SETUP
// =================================================================
