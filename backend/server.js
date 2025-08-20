const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { spawn } = require("child_process");
const path = require("path");
const http = require("http");
const WebSocket = require("ws");
require("dotenv").config();

const authMiddleware = require("./authMiddleware");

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

function startStream(rtspUrl, wsPort) {
  const wss = new WebSocket.Server({ port: wsPort });
  console.log(`WebSocket server started on port ${wsPort}`);

  const ffmpegArgs = [
    "-rtsp_transport", "udp",
    "-i", rtspUrl,
    "-f", "mpegts",
    "-codec:v", "mpeg1video",
    "-b:v", "1000k",
    "-maxrate", "1000k",
    "-bufsize", "1000k",
    "-r", "30",
    "-bf", "0",
    "pipe:1",
  ];

  const ffmpegProcess = spawn(ffmpegPath, ffmpegArgs);
  console.log(`Spawning FFMPEG for port ${wsPort}: ${ffmpegPath} ${ffmpegArgs.join(" ")}`);
  
  activeStreams[rtspUrl] = { process: ffmpegProcess, wss: wss };

  ffmpegProcess.stdout.on("data", (data) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    });
  });

  ffmpegProcess.stderr.on("data", (data) => {
    console.log(`FFMPEG (${wsPort}): ${data}`);
  });

  ffmpegProcess.on("close", (code) => {
    console.log(`FFMPEG process for port ${wsPort} exited with code ${code}`);
    wss.close();
    delete activeStreams[rtspUrl];
  });

  wss.on("close", () => {
    console.log(`WebSocket server on port ${wsPort} closed.`);
    if (activeStreams[rtspUrl]) {
        activeStreams[rtspUrl].process.kill("SIGKILL");
    }
  });
}

app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: "Credentials required" });
    const user = users.find((u) => u.username === username);
    if (!user) return res.status(400).json({ message: "Invalid credentials" });
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) return res.status(400).json({ message: "Invalid credentials" });
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: "8h" });
    res.json({ message: "Login successful", token });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.post("/api/start-stream", authMiddleware, (req, res) => {
  const { rtspUrl } = req.body;
  if (!rtspUrl) return res.status(400).json({ message: "RTSP URL is required" });

  if (activeStreams[rtspUrl]) {
    const wsPort = activeStreams[rtspUrl].wss.options.port;
    console.log(`Stream for ${rtspUrl} is already active. Returning port ${wsPort}`);
    return res.json({ wsPort });
  }

  const wsPort = nextWsPort++;
  startStream(rtspUrl, wsPort);
  res.json({ wsPort });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});