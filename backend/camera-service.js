// backend/camera-service.js

const { Low } = require("lowdb");
const { JSONFile } = require("lowdb/node");
const path = require("path");

const file = path.join(__dirname, "cameras.json");
const adapter = new JSONFile(file);
const db = new Low(adapter, []);

async function getCameras() {
  await db.read();
  return db.data;
}

async function addCamera(camera) {
  await db.read();
  db.data.push(camera);
  await db.write();
  return camera;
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

(async () => {
  await db.read();
  db.data = db.data || [];
  await db.write();
})();

module.exports = {
  getCameras,
  addCamera,
  removeCamera,
};
