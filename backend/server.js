// backend/server.js

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { spawn } = require("child_process");
const path = require("path");
const http = require("http");
require("dotenv").config();

const authMiddleware = require("./authMiddleware");
const alertsService = require("./alerts-service");
const cameraService = require("./camera-service");
const cameraHealthService = require("./camera-health-service");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const users = [
  {
    id: 1,
    username: "admin",
    password: "$2b$10$8DTjqZxZZdBwL43kE4xTruHHwUt2tu9nO9oN/UPwpqpzZzImzr1SS",
  },
];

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
    const user = users.find((u) => u.username === username);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      await alertsService.generateFailedLoginAlert(req.ip, username);
      return res.status(400).json({ message: "Invalid credentials" });
    }
    await alertsService.generateSuccessfulLoginAlert(req, user.username);
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
      expiresIn: "8h",
    });
    res.json({ message: "Login successful", token });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.get("/api/stream-details/:cameraPath", authMiddleware, async (req, res) => {
  // The frontend will provide the camera's unique path (like "cam1" or "cam2") in the URL.
  const { cameraPath } = req.params;

  try {
    // MediaMTX has a built-in API server, which runs on port 9997 by default.
    // We will query its "/v3/paths/get/" endpoint to get live data.
    const apiResponse = await fetch(`http://localhost:9997/v3/paths/get/${cameraPath}`);

    // If a stream is not currently active (i.e., no one is viewing it and it was
    // set to run on demand), the MediaMTX API will correctly return a 404 Not Found.
    // We'll treat this as an "inactive" state.
    if (apiResponse.status === 404) {
      return res.json({
        status: "inactive",
        connectedClients: 0,
        encryptionType: "N/A",
        isSecure: false,
      });
    }
    
    // If we get any other error, we should report it.
    if (!apiResponse.ok) {
      throw new Error(`MediaMTX API responded with status: ${apiResponse.status}`);
    }

    // If the request was successful, we parse the JSON response from MediaMTX.
    const streamData = await apiResponse.json();
    
    // Now we'll process the technical data from MediaMTX into a simple format.
    let encryptionType = "Unsecure (RTSP/WS)";
    let isSecure = false;

    // We check how the source (the FFmpeg command) is connected to MediaMTX.
    if (streamData.source && streamData.source.type === "rtspSession") {
      // The MediaMTX API helpfully tells us if the transport is "tls" (secure).
      if (streamData.source.transport === "tls") {
        encryptionType = "Secure (RTSPS)";
        isSecure = true;
      }
    }
    
    // The "readerCount" property tells us how many clients are currently watching the stream.
    const connectedClients = streamData.readerCount || 0;

    // Finally, we send our clean, simple object back to the frontend.
    res.json({
      status: "active",
      connectedClients,
      encryptionType,
      isSecure,
    });

  } catch (error) {
    console.error(`Failed to get stream details for path '${cameraPath}':`, error);
    res.status(500).json({ message: "Failed to fetch stream details from server" });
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

app.delete("/api/security-alerts", authMiddleware, async (req, res) => {
  try {
    await alertsService.clearSecurityAlerts();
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
  const { username } = req.user;
  if (!rtspUrl) return res.status(400).json({ message: "RTSP URL is required" });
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

app.post("/api/cameras", authMiddleware, async (req, res) => {
  try {
    const newCamera = req.body;
    const { username } = req.user; // Get the user from the JWT
    if (!newCamera.name || !newCamera.rtspUrl) {
      return res.status(400).json({ message: "Camera name and RTSP URL are required." });
    }
    const addedCamera = await cameraService.addCamera(newCamera);
    
    // --- THIS IS THE MODIFIED LOGIC ---
    alertsService.generateCameraAddedAlert(addedCamera.name, username);
    
    res.status(201).json(addedCamera);
  } catch (error) {
    res.status(500).json({ message: "Error adding camera", error: error.message });
  }
});

app.delete("/api/cameras/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { username } = req.user; // Get the user from the JWT

    const cameras = await cameraService.getCameras();
    const cameraToRemove = cameras.find((cam) => cam.id === Number(id));

    if (cameraToRemove) {
      const wasRemoved = await cameraService.removeCamera(id);
      if (wasRemoved) {
        // --- THIS IS THE MODIFIED LOGIC ---
        alertsService.generateCameraRemovedAlert(cameraToRemove.name, username);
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

// =================================================================
// START: HONEYPOT ENDPOINTS
// =================================================================
const honeypotEndpoints = [
  "/api/system/export-config-full",
  "/api/cameras/all/root-access",
  "/api/users/all/credentials"
];

honeypotEndpoints.forEach(path => {
  app.all(path, async (req, res) => {
    // 1. Log the intrusion attempt using our new alert service function.
    await alertsService.generateHoneypotAlert(req);

    // 2. Respond with a fake but plausible error message to the attacker.
    //    We don't want to give them a 404, as that just says the page
    //    doesn't exist. A 403 Forbidden is much more enticing.
    res.status(403).json({
      error: "Forbidden",
      message: "You do not have the required administrative privileges to access this resource."
    });
  });
});
// =================================================================
// END: HONEYPOT ENDPOINTS
// =================================================================

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
