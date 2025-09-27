const { Low } = require("lowdb");
const { JSONFile } = require("lowdb/node");
const path = require("path");

const file = path.join(__dirname, "reports.json");
const adapter = new JSONFile(file);
const db = new Low(adapter, []);

async function initializeDatabase() {
  await db.read();
  db.data = db.data || [];
  await db.write();
}

async function createReport({ camera, reporter, evidenceFilenames, notes }) {
  await db.read();
  const reportId = `IR-${Math.floor(Date.now() / 1000)}`;
  const newReport = {
    id: reportId,
    timestamp: new Date().toISOString(),
    status: "Open",
    camera: { id: camera.id, name: camera.name },
    reporter: { id: reporter.id, username: reporter.username },
    associatedEvidence: evidenceFilenames,
    notes: notes || "",
  };
  db.data.unshift(newReport);
  await db.write();
  return newReport;
}

async function getReportsForCamera(cameraId) {
  await db.read();
  return db.data.filter((report) => String(report.camera.id) === String(cameraId));
}

async function updateReportStatus(reportId, newStatus) {
  await db.read();
  const reportIndex = db.data.findIndex((report) => report.id === reportId);
  if (reportIndex === -1) {
    throw new Error("Report not found.");
  }
  db.data[reportIndex].status = newStatus;
  await db.write();
  return db.data[reportIndex];
}

// --- NEW FUNCTION: Deletes a report by its ID ---
async function deleteReport(reportId) {
  await db.read();
  const initialLength = db.data.length;
  // Filter out the report with the matching ID
  db.data = db.data.filter((report) => report.id !== reportId);

  // If the length changed, it means we found and removed it
  if (db.data.length < initialLength) {
    await db.write();
    return true; // Deletion was successful
  }
  return false; // Report was not found
}

initializeDatabase();

module.exports = {
  createReport,
  getReportsForCamera,
  updateReportStatus,
  deleteReport, // --- EXPORT THE NEW FUNCTION ---
};
