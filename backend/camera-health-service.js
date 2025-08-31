// backend/camera-health-service.js

const { spawn } = require("child_process");
const path = require("path");
const cameraService = require("./camera-service");
const alertsService = require("./alerts-service");

const ffprobeExecutable = process.platform === "win32" ? "ffprobe.exe" : "ffprobe";
const ffprobePath = path.join(__dirname, ffprobeExecutable);

// --- RE-ADDING UPTIME TRACKING ---
const streamUptimes = {};

/**
 * Formats a duration in milliseconds into a human-readable string (e.g., 1h 15m 30s).
 * @param {number} millis - The duration in milliseconds.
 * @returns {string} The formatted uptime string.
 */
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
        streamUptimes[camera.id] = Date.now(); // Start the uptime timer
      } else if (currentStatus === "offline" && previousStatus === "online") {
        alertsService.generateCameraOfflineAlert(camera.name);
        delete streamUptimes[camera.id]; // Clear the uptime timer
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
      resolve({ id: camera.id, name: camera.name, status: "offline", responseTime });
    });
  });
}

async function monitorAllCameras() {
  const configuredCameras = await cameraService.getCameras();
  if (!configuredCameras || configuredCameras.length === 0) return;
  const statusPromises = configuredCameras.map((camera) => getCameraStatus(camera));
  await Promise.all(statusPromises);
}

setInterval(monitorAllCameras, 15000);

async function getAllCameraStatuses() {
  const configuredCameras = await cameraService.getCameras();
  if (!configuredCameras || configuredCameras.length === 0) return [];
  const statuses = await Promise.all(configuredCameras.map(cam => getCameraStatus(cam)));
  return statuses;
}

module.exports = { getAllCameraStatuses };
