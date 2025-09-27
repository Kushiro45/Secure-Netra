// backend/camera-service.js

const { Low } = require("lowdb");
const { JSONFile } = require("lowdb/node");
const path = require("path");
const fs = require("fs").promises;
const { spawn } = require("child_process");
const evidenceService = require("./evidence-service");

const ffmpegExecutable = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";
const ffmpegPath = path.join(__dirname, ffmpegExecutable);

const file = path.join(__dirname, "cameras.json");
const adapter = new JSONFile(file);
const db = new Low(adapter, []);

(async () => {
  await db.read();
  db.data = db.data || [];
  await db.write();
})();

async function getCameras() {
  await db.read();
  return db.data;
}

async function addCamera(cameraData) {
  await db.read();
  const maxId = db.data.reduce((max, cam) => (cam.id > max ? cam.id : max), 0);
  const newCameraWithId = {
    id: maxId + 1,
    name: cameraData.name,
    rtspUrl: cameraData.rtspUrl,
    path: cameraData.name.replace(/\s+/g, "_"),
  };
  db.data.push(newCameraWithId);
  await db.write();
  return newCameraWithId;
}

async function removeCamera(cameraId) {
  await db.read();
  const initialLength = db.data.length;
  db.data = db.data.filter((cam) => cam.id !== Number(cameraId));
  if (db.data.length < initialLength) {
    await db.write();
    return true;
  }
  return false;
}

async function getCameraById(id) {
  await db.read();
  return db.data.find((cam) => cam.id === id);
}

async function getRecordingsForCamera(cameraPath) {
  const cameraRecordingsPath = path.join(
    __dirname,
    "..",
    "mediamtx",
    "mediamtx",
    "recordings",
    cameraPath
  );
  try {
    const files = await fs.readdir(cameraRecordingsPath);
    return files
      .filter((file) => file.endsWith(".mp4"))
      .sort()
      .reverse();
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function captureSnapshot(camera) {
  const evidenceDir = path.join(__dirname, "..", "evidence");
  const timestamp = new Date().toISOString().replace(/[-:.]/g, "").slice(0, -4);
  const safeName = (camera.path || camera.name).replace(/\s+/g, "_");
  const filename = `SNAP-${safeName}-${timestamp}.jpg`;
  const outputPath = path.join(evidenceDir, filename);
  const args = ["-i", camera.rtspUrl, "-vframes", "1", "-q:v", "2", outputPath];

  await new Promise((resolve, reject) => {
    const ffmpegProcess = spawn(ffmpegPath, args);
    ffmpegProcess.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`FFMPEG exited with code ${code}`));
      }
    });
    ffmpegProcess.on("error", (err) => reject(err));
  });

  const newEvidence = { filename, type: "image", cameraId: camera.id };
  await evidenceService.addEvidence(newEvidence);
  return newEvidence;
}

async function captureClip(camera) {
  const evidenceDir = path.join(__dirname, "..", "evidence");
  const timestamp = new Date().toISOString().replace(/[-:.]/g, "").slice(0, -4);
  const safeName = (camera.path || camera.name).replace(/\s+/g, "_");
  const filename = `CLIP-${safeName}-${timestamp}.mp4`;
  const outputPath = path.join(evidenceDir, filename);
  const args = ["-i", camera.rtspUrl, "-t", "10", "-c", "copy", outputPath];

  await new Promise((resolve, reject) => {
    const ffmpegProcess = spawn(ffmpegPath, args);
    ffmpegProcess.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`FFMPEG exited with code ${code}`));
      }
    });
    ffmpegProcess.on("error", (err) => reject(err));
  });

  const newEvidence = { filename, type: "video", cameraId: camera.id };
  await evidenceService.addEvidence(newEvidence);
  return newEvidence;
}

module.exports = {
  getCameras,
  addCamera,
  removeCamera,
  getCameraById,
  getRecordingsForCamera,
  captureSnapshot,
  captureClip,
};
