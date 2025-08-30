// backend/camera-health-service.js

const { spawn } = require("child_process");
const path = require("path");
const cameraService = require("./camera-service");

const ffprobeExecutable = process.platform === "win32" ? "ffprobe.exe" : "ffprobe";
const ffprobePath = path.join(__dirname, ffprobeExecutable);

// --- NEW UPTIME TRACKING ---
// This simple object will store the timestamp of when a camera was first detected as online.
// It will be reset if the server restarts.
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
      
      if (code !== 0 || errorData.includes("Server returned 404 Not Found") || errorData.includes("Connection refused")) {
        // --- UPTIME LOGIC: If offline, clear its uptime record ---
        delete streamUptimes[camera.id];
        resolve({ id: camera.id, name: camera.name, status: "offline", responseTime: code !== 0 ? 5000 : responseTime });
        return;
      }
      
      try {
        const parsedData = JSON.parse(jsonData);
        const videoStream = parsedData.streams.find((s) => s.codec_type === "video");

        if (videoStream) {
          // --- UPTIME LOGIC: If online, check or set its start time ---
          if (!streamUptimes[camera.id]) {
            streamUptimes[camera.id] = Date.now(); // First time seeing it online, record start time
          }
          const uptimeMillis = Date.now() - streamUptimes[camera.id];
          const uptimeFormatted = formatUptime(uptimeMillis);

          resolve({
            id: camera.id, name: camera.name, status: "online", responseTime,
            resolution: `${videoStream.width}x${videoStream.height}`,
            fps: Math.round(eval(videoStream.r_frame_rate) || 0),
            uptime: uptimeFormatted, // Add the new uptime field
          });
        } else {
          delete streamUptimes[camera.id];
          resolve({ id: camera.id, name: camera.name, status: "offline", responseTime });
        }
      } catch (e) {
        delete streamUptimes[camera.id];
        resolve({ id: camera.id, name: camera.name, status: "offline", responseTime });
      }
    });

    ffprobeProcess.on('error', (err) => {
        delete streamUptimes[camera.id];
        const responseTime = Date.now() - startTime;
        resolve({ id: camera.id, name: camera.name, status: "offline", reason: `ffprobe not found: ${err.message}`, responseTime });
    });
  });
}

async function getAllCameraStatuses() {
  const configuredCameras = await cameraService.getCameras();
  if (!configuredCameras || configuredCameras.length === 0) return [];
  const statusPromises = configuredCameras.map((camera) => getCameraStatus(camera));
  return Promise.all(statusPromises);
}

// NOTE: We no longer need the 'primeCameraStream' function as this stateful approach is more robust.
// You can remove it from server.js as well.
module.exports = { getAllCameraStatuses };
