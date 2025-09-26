// backend/camera-service.js

const { Low } = require("lowdb");
const { JSONFile } = require("lowdb/node");
const path = require("path");
const fs = require("fs").promises; // ADDED: Required for reading the recordings directory

const file = path.join(__dirname, "cameras.json");
const adapter = new JSONFile(file);
const db = new Low(adapter, []);

// Initialize the database if it's empty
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
    // ADDED: Storing the 'path' which is used for recordings folder name
    path: cameraData.name.replace(/\s+/g, "_"), // Example: "Lobby Cam" -> "Lobby_Cam"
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

// --- NEW FUNCTION ADDED ---
/**
 * Finds a single camera by its ID.
 * @param {number} id The ID of the camera to find.
 * @returns {Promise<object|undefined>} The camera object or undefined if not found.
 */
async function getCameraById(id) {
  await db.read();
  return db.data.find((cam) => cam.id === id);
}

// --- NEW FUNCTION ADDED ---
/**
 * Reads the filesystem to find all .mp4 recording files for a given camera path/name.
 * @param {string} cameraPath The path/name of the camera (e.g., "cam1").
 * @returns {Promise<string[]>} A sorted array of recording filenames.
 */
async function getRecordingsForCamera(cameraPath) {
  // This path must match the 'recordPath' from your mediamtx.yml
  const cameraRecordingsPath = path.join(__dirname, "..", "mediamtx", "mediamtx", "recordings", cameraPath);
  try {
    const files = await fs.readdir(cameraRecordingsPath);

    const mp4Files = files
      .filter((file) => file.endsWith(".mp4"))
      .sort()
      .reverse(); // Newest recordings will be at the top of the list

    return mp4Files;
  } catch (error) {
    if (error.code === "ENOENT") {
      // This is not an error; it just means no recordings exist yet.
      return [];
    }
    // For any other filesystem error, we should report it.
    throw error;
  }
}

module.exports = {
  getCameras,
  addCamera,
  removeCamera,
  // --- NEW EXPORTS ADDED ---
  getCameraById,
  getRecordingsForCamera,
};
