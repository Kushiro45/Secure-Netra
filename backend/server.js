// backend/server.js

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { spawn } = require("child_process");
const path = require("path");
const http = require("http");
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

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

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
    const user = await userService.findUserByUsername(username);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      await alertsService.generateFailedLoginAlert(req.ip, username);
      await logService.addLog(null, "LOGIN_FAIL", { ip: req.ip, attemptedUser: username });
      return res.status(400).json({ message: "Invalid credentials" });
    }
    await alertsService.generateSuccessfulLoginAlert(req, user.username);
    await logService.addLog(user.id, "LOGIN_SUCCESS", { ip: req.ip });
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, {
      expiresIn: "8h",
    });
    res.json({
      message: "Login successful",
      token,
      user: { id: user.id, username: user.username, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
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
    const { username, password, role } = req.body;
    if (!username || !password || !role) {
      return res.status(400).json({ message: "Username, password, and role are required." });
    }
    const newUser = await userService.addUser({ username, password, role });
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

app.get("/api/ip-info/:ip", authMiddleware, adminOnly, async (req, res) => {
  try {
    const ipAddress = decodeURIComponent(req.params.ip);
    const ipInfo = await ipInfoService.getIpInfo(ipAddress);
    res.json(ipInfo);
  } catch (error) {
    res.status(500).json({ message: "Error fetching IP information", error: error.message });
  }
});

app.post("/api/simulate/brute-force", authMiddleware, adminOnly, async (req, res) => {
  try {
    const fakeIp = "103.77.19.112";
    const fakeUsername = "root";
    console.log(`--- SIMULATION: Starting brute-force attack from IP ${fakeIp} ---`);
    for (let i = 0; i < 5; i++) {
      await alertsService.generateFailedLoginAlert(fakeIp, fakeUsername);
    }
    console.log(`--- SIMULATION: Attack finished. IP should now be blocked. ---`);
    res.json({ message: `Brute-force simulation from IP ${fakeIp} completed successfully.` });
  } catch (error) {
    res.status(500).json({ message: "Error running simulation", error: error.message });
  }
});

app.get("/api/logs", authMiddleware, adminOnly, async (req, res) => {
  try {
    const logs = await logService.getLogs();
    res.json(logs);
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

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
