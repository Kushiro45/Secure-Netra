// This is YOUR working code, with the ping history feature safely integrated.

const { spawn } = require("child_process");
const path = require("path");
const cameraService = require("./camera-service");
const alertsService = require("./alerts-service");

const ffprobeExecutable = process.platform === "win32" ? "ffprobe.exe" : "ffprobe";
const ffprobePath = path.join(__dirname, ffprobeExecutable);

const streamUptimes = {};

// --- NEW: In-memory store for ping history ---
const pingHistories = {};
const MAX_HISTORY_LENGTH = 12; // Store the last 12 pings

function formatUptime(millis) {
  if (millis < 0) return "0s";
  let seconds = Math.floor(millis / 1000);
  let minutes = Math.floor(seconds / 60);
  let hours = Math.floor(minutes / 60);

  seconds %= 60;
  minutes %= 60;

  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

async function getCameraStatus(camera) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const ffprobeArgs = [ "-v", "error", "-probesize", "32k", "-analyzeduration", "1000000", "-print_format", "json", "-show_streams", "-rtsp_transport", "tcp", "-timeout", "5000000", camera.rtspUrl ];
    const ffprobeProcess = spawn(ffprobePath, ffprobeArgs);
    let jsonData = "", errorData = "";
    ffprobeProcess.stdout.on("data", (data) => { jsonData += data.toString(); });
    ffprobeProcess.stderr.on("data", (data) => { errorData += data.toString(); });

    ffprobeProcess.on("close", (code) => {
      const responseTime = Date.now() - startTime;
      let currentStatus = "offline";
      let statusDetails = {};

      // --- NEW: Update the ping history for this camera ---
      if (!pingHistories[camera.id]) {
        pingHistories[camera.id] = [];
      }
      const history = pingHistories[camera.id];
      history.push(responseTime);
      if (history.length > MAX_HISTORY_LENGTH) {
        history.shift(); // Remove the oldest entry
      }
      // --- END OF NEW LOGIC ---

      if (code === 0 && jsonData) {
        try {
          const parsedData = JSON.parse(jsonData);
          const videoStream = parsedData.streams.find((s) => s.codec_type === "video");
          if (videoStream) {
            currentStatus = "online";
            statusDetails = {
              resolution: `${videoStream.width}x${videoStream.height}`,
              fps: Math.round(eval(videoStream.r_frame_rate) || 0),
            };
          }
        } catch (e) { /* Remains offline */ }
      }

      const previousStatus = streamUptimes[camera.id] ? "online" : "offline";
      if (currentStatus === "online" && previousStatus !== "online") {
        alertsService.generateCameraOnlineAlert(camera.name);
        streamUptimes[camera.id] = Date.now();
      } else if (currentStatus === "offline" && previousStatus === "online") {
        alertsService.generateCameraOfflineAlert(camera.name);
        delete streamUptimes[camera.id];
      }
      
      if (currentStatus === "online") {
        const uptimeMillis = Date.now() - (streamUptimes[camera.id] || Date.now());
        statusDetails.uptime = formatUptime(uptimeMillis);
      }

      resolve({
        id: camera.id,
        name: camera.name,
        status: currentStatus,
        responseTime,
        pingHistory: [...(pingHistories[camera.id] || [])], // --- NEW: Add the history to the response
        ...statusDetails,
      });
    });

    ffprobeProcess.on('error', (err) => {
      const responseTime = Date.now() - startTime;
      const previousStatus = streamUptimes[camera.id] ? "online" : "offline";
      if (previousStatus === "online") {
        alertsService.generateCameraOfflineAlert(camera.name);
      }
      delete streamUptimes[camera.id];
      resolve({
        id: camera.id,
        name: camera.name,
        status: "offline",
        responseTime,
        pingHistory: [...(pingHistories[camera.id] || [])], // --- NEW: Also add history on error
      });
    });
  });
}

// --- YOUR ORIGINAL POLLING LOGIC (UNCHANGED) ---
async function monitorAllCameras() {
  const configuredCameras = await cameraService.getCameras();
  if (!configuredCameras || configuredCameras.length === 0) return;
  const statusPromises = configuredCameras.map((camera) => getCameraStatus(camera));
  await Promise.all(statusPromises);
}

setInterval(monitorAllCameras, 5000);

// --- YOUR ORIGINAL GETTER (UNCHANGED) ---
async function getAllCameraStatuses() {
  const configuredCameras = await cameraService.getCameras();
  if (!configuredCameras || configuredCameras.length === 0) return [];
  const statuses = await Promise.all(configuredCameras.map(cam => getCameraStatus(cam)));
  return statuses;
}

// --- YOUR ORIGINAL EXPORTS (UNCHANGED) ---
module.exports = { getAllCameraStatuses };
