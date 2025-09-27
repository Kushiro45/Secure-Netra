// backend/evidence-service.js

const { Low } = require("lowdb");
const { JSONFile } = require("lowdb/node");
const path = require("path");
const fs = require("fs").promises;

const file = path.join(__dirname, "evidence.json");
const adapter = new JSONFile(file);
const db = new Low(adapter, []);

// Initialize the database file if it's empty
(async () => {
  await db.read();
  db.data = db.data || [];
  await db.write();
})();

/**
 * Adds a new evidence record to the database.
 * @param {object} evidenceData - Object containing filename, type, and cameraId.
 */
async function addEvidence(evidenceData) {
  await db.read();
  db.data.unshift(evidenceData); // Add to the top of the list
  await db.write();
}

/**
 * Retrieves all evidence for a specific camera.
 * @param {string|number} cameraId - The ID of the camera.
 * @returns {Promise<Array>} An array of evidence objects.
 */
async function getEvidenceForCamera(cameraId) {
  await db.read();
  // Ensure we compare strings to strings or numbers to numbers
  return db.data.filter((e) => String(e.cameraId) === String(cameraId));
}

/**
 * Deletes an evidence record from the database and the filesystem.
 * @param {string} filename - The filename of the evidence to delete.
 */
async function deleteEvidence(filename) {
  await db.read();
  // --- START: DIAGNOSTIC LOGGING ---
  console.log(`[evidence-service] Attempting to delete filename: "${filename}"`);
  console.log(
    `[evidence-service] Current evidence filenames in DB:`,
    db.data.map((e) => e.filename)
  );
  // --- END: DIAGNOSTIC LOGGING ---

  const initialLength = db.data.length;
  // Remove the record from the database
  db.data = db.data.filter((e) => e.filename !== filename);

  if (db.data.length < initialLength) {
    await db.write();
    // If the record was removed, also delete the file from the evidence folder
    const filePath = path.join(__dirname, "..", "evidence", filename);
    try {
      await fs.unlink(filePath);
      console.log(`[evidence-service] Successfully deleted file from disk: ${filename}`);
      return true;
    } catch (error) {
      console.error(`[evidence-service] Error deleting file ${filename} from disk:`, error);
      // Even if file deletion fails, we removed the DB record, so it's a partial success.
      return true;
    }
  }

  // --- START: DIAGNOSTIC LOGGING ---
  console.error(`[evidence-service] Filename "${filename}" not found in the database. No action taken.`);
  // --- END: DIAGNOSTIC LOGGING ---
  return false; // Record was not found
}

module.exports = {
  addEvidence,
  getEvidenceForCamera,
  deleteEvidence,
};
