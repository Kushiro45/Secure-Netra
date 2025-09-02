// backend/server.js

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { spawn } = require("child_process");
const path = require("path");
const http = require("http");
require("dotenv").config();

// NEW: Import the adminOnly middleware, which we will create next.
const { authMiddleware, adminOnly } = require("./authMiddleware"); 

// MODIFIED: Import services for users and logs, which we will also create.
const alertsService = require("./alerts-service");
const cameraService = require("./camera-service");
const cameraHealthService = require("./camera-health-service");
const userService = require("./user-service"); 
const logService = require("./log-service");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

// MODIFIED: The users array is now managed by the userService.

const JWT_SECRET = process.env.JWT_SECRET || "a_default_secret_for_dev";
const activeStreams = {};
let nextWsPort = 9999;

const ffmpegExecutable = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";
const ffmpegPath = path.join(__dirname, ffmpegExecutable);

function startStream(rtspUrl, wsPort, username) {
  const WebSocket = require("ws");
  const wss = new WebSocket.Server({ port: wsPort });
  console.log(`Stream WebSocket server started on port ${wsPort}`);
  const ffmpegArgs = [
    "-rtsp_transport", "udp", "-i", rtspUrl, "-f", "mpegts",
    "-codec:v", "mpeg1video", "-s", "640x360", "-b:v", "500k", "-r", "20",
    "-preset", "ultrafast", "-tune", "zerolatency", "-bf", "0", "pipe:1",
  ];
  const ffmpegProcess = spawn(ffmpegPath, ffmpegArgs);
  activeStreams[rtspUrl] = { process: ffmpegProcess, wss: wss };
  alertsService.generateStreamAccessedAlert(username, rtspUrl);
  ffmpegProcess.stdout.on("data", (data) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) client.send(data);
    });
  });
  ffmpegProcess.stderr.on("data", (data) => {
    console.log(`FFMPEG (${wsPort}): ${data}`);
  });
  ffmpegProcess.on("close", (code) => {
    console.log(`FFMPEG process for port ${wsPort} exited with code ${code}`);
    if (code !== 0) {
      alertsService.generateStreamFailedAlert(rtspUrl, code);
    }
    wss.close();
    delete activeStreams[rtspUrl];
  });
  wss.on("close", () => {
    if (activeStreams[rtspUrl]) activeStreams[rtspUrl].process.kill("SIGKILL");
  });
}

app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    // MODIFIED: Use the userService to find the user.
    const user = await userService.findUserByUsername(username); 
    if (!user || !(await bcrypt.compare(password, user.password))) {
      await alertsService.generateFailedLoginAlert(req.ip, username);
      // NEW: Log the failed login attempt.
      await logService.addLog(null, "LOGIN_FAIL", { ip: req.ip, attemptedUser: username });
      return res.status(400).json({ message: "Invalid credentials" });
    }
    await alertsService.generateSuccessfulLoginAlert(req, user.username);
    // NEW: Log the successful login.
    await logService.addLog(user.id, "LOGIN_SUCCESS", { ip: req.ip });
    
    // MODIFIED: Add user's role to the JWT payload for RBAC.
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, {
      expiresIn: "8h",
    });
    // MODIFIED: Send role back to the frontend for UI changes.
    res.json({ message: "Login successful", token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// --- USER MANAGEMENT ENDPOINTS (NEW) ---
app.get("/api/users", authMiddleware, adminOnly, async (req, res) => {
    try {
        const users = await userService.getUsers();
        // Never send password hashes to the client.
        const safeUsers = users.map(({ password, ...user }) => user);
        res.json(safeUsers);
    } catch (error) {
        res.status(500).json({ message: "Error fetching users", error: error.message });
    }
});

app.post("/api/users", authMiddleware, adminOnly, async (req, res) => {
    try {
        const { username, password, role } = req.body;
        if (!username || !password || !role) {
            return res.status(400).json({ message: "Username, password, and role are required." });
        }
        const newUser = await userService.addUser({ username, password, role });
        // Log this administrative action.
        await logService.addLog(req.user.id, "ADD_USER", { createdUser: newUser.username, assignedRole: newUser.role });
        
        const { password: _, ...safeNewUser } = newUser; // Exclude password from response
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
        
        // Prevent admin from deleting themselves
        if (req.user.id === userIdToDelete) {
            return res.status(400).json({ message: "Admin cannot delete themselves." });
        }

        const removedUser = await userService.removeUser(userIdToDelete);
        
        // Log this action
        await logService.addLog(req.user.id, "DELETE_USER", { removedUserId: userIdToDelete, removedUsername: removedUser.username });
        
        res.status(204).send();
    } catch (error) {
        if (error.message.includes("not found")) {
            return res.status(404).json({ message: error.message });
        }
        res.status(500).json({ message: "Error deleting user", error: error.message });
    }
});

// --- LOGGING ENDPOINTS (NEW) ---

// Endpoint for admins to get all system logs
app.get("/api/logs", authMiddleware, adminOnly, async (req, res) => {
    try {
        const logs = await logService.getLogs();
        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: "Error fetching logs", error: error.message });
    }
});

// Endpoint for a regular user to get only their own activity logs
app.get("/api/my-logs", authMiddleware, async (req, res) => {
    try {
        const userLogs = await logService.getLogsByUserId(req.user.id);
        res.json(userLogs);
    } catch (error) {
        res.status(500).json({ message: "Error fetching your logs", error: error.message });
    }
});

// --- EXISTING ENDPOINTS ---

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

app.delete("/api/security-alerts", authMiddleware, adminOnly, async (req, res) => { // MODIFIED: Only admin can clear all alerts
  try {
    await alertsService.clearSecurityAlerts();
    await logService.addLog(req.user.id, "CLEAR_ALERTS", { alertType: "security" });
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
  const { username, id } = req.user; // MODIFIED: get user ID
  if (!rtspUrl) return res.status(400).json({ message: "RTSP URL is required" });
  
  // NEW: Log the stream view action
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

// MODIFIED: Camera management should be admin-only
app.post("/api/cameras", authMiddleware, adminOnly, async (req, res) => {
  try {
    const newCamera = req.body;
    const { username, id } = req.user;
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

// MODIFIED: Camera management should be admin-only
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

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});