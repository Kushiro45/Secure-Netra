// backend/camera-service.js

const { Low } = require("lowdb");
const { JSONFile } = require("lowdb/node");
const path = require("path");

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

  // =================================================================
  // THE FIX IS HERE:
  // 1. Find the highest existing ID in the database.
  const maxId = db.data.reduce((max, cam) => (cam.id > max ? cam.id : max), 0);
  
  // 2. Create a new camera object with a new, unique ID.
  const newCameraWithId = {
    id: maxId + 1, // The new ID is the highest existing ID + 1
    name: cameraData.name,
    rtspUrl: cameraData.rtspUrl,
  };

  // 3. Push the new object with the ID into the database.
  db.data.push(newCameraWithId);
  await db.write();

  // 4. Return the new object with the ID to the frontend.
  return newCameraWithId;
  // =================================================================
}

async function removeCamera(cameraId) {
  await db.read();
  const initialLength = db.data.length;
  // Make sure to compare numbers to numbers
  db.data = db.data.filter((cam) => cam.id !== Number(cameraId));
  
  if (db.data.length < initialLength) {
    await db.write();
    return true;
  }
  return false;
}

module.exports = {
  getCameras,
  addCamera,
  removeCamera,
};
