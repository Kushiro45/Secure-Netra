// backend/alerts-service.js

const WebSocket = require("ws");
// --- THIS IS THE CORRECT IMPORT SYNTAX for lowdb v5+ ---
const { Low } = require("lowdb");
const { JSONFile } = require("lowdb/node");
const path = require("path");

// --- PERSISTENT DATABASE SETUP ---
const file = path.join(__dirname, "alerts.json");
const adapter = new JSONFile(file);
const db = new Low(adapter, { alerts: [], failedAttempts: {} });

// --- WEBSOCKET SETUP ---
const wssAlerts = new WebSocket.Server({ port: 9998 });
wssAlerts.on("listening", () => {
  console.log("Alerts WebSocket server started on port 9998");
});

function broadcastAlert(alert) {
  const message = JSON.stringify(alert);
  wssAlerts.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// --- ASYNCHRONOUS ALERT FUNCTIONS ---
async function generateFailedLoginAlert(req) {
  await db.read();
  const sourceIp = req.ip;
  const newAlert = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    type: "Failed Login",
    sourceIp: sourceIp,
    threatLevel: "Medium",
  };
  db.data.alerts.unshift(newAlert);
  if (db.data.alerts.length > 200) db.data.alerts.pop();
  await db.write();
  broadcastAlert(newAlert);
  console.log("ALERT: Failed login attempt from IP:", sourceIp);
  await checkForBruteForce(sourceIp);
}

async function generateSuccessfulLoginAlert(req, username) {
  await db.read();
  const newAlert = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    type: "Successful Login",
    sourceIp: req.ip,
    threatLevel: "Low",
    details: `User '${username}' logged in.`,
  };
  db.data.alerts.unshift(newAlert);
  await db.write();
  broadcastAlert(newAlert);
  console.log(`INFO: Successful login for user '${username}' from IP: ${req.ip}`);
}

async function generateStreamAccessedAlert(username, rtspUrl) {
  await db.read();
  const newAlert = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    type: "Stream Accessed",
    sourceIp: "N/A",
    threatLevel: "Low",
    details: `User '${username}' started viewing stream.`,
  };
  db.data.alerts.unshift(newAlert);
  await db.write();
  broadcastAlert(newAlert);
  console.log(`INFO: Stream accessed by user '${username}'`);
}

async function generateStreamFailedAlert(rtspUrl, exitCode) {
  await db.read();
  const newAlert = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    type: "Stream Connection Failed",
    sourceIp: "N/A",
    threatLevel: "High",
    details: `FFMPEG for ${rtspUrl} failed (code ${exitCode}). Camera may be offline.`,
  };
  db.data.alerts.unshift(newAlert);
  await db.write();
  broadcastAlert(newAlert);
  console.log(`CRITICAL: Stream failed for ${rtspUrl} with code ${exitCode}`);
}

async function checkForBruteForce(sourceIp) {
  await db.read();
  db.data.failedAttempts = db.data.failedAttempts || {};
  const now = Date.now();
  const attempts = db.data.failedAttempts[sourceIp] || { count: 0, firstAttempt: now };

  if (now - attempts.firstAttempt > 5 * 60 * 1000) {
    attempts.count = 1;
    attempts.firstAttempt = now;
  } else {
    attempts.count++;
  }

  db.data.failedAttempts[sourceIp] = attempts;
  await db.write();

  if (attempts.count >= 5) {
    const newAlert = {
      id: Date.now() + 1,
      timestamp: new Date().toISOString(),
      type: "Brute-Force Attempt",
      sourceIp: sourceIp,
      threatLevel: "High",
      details: `${attempts.count} failed login attempts in under 5 minutes.`,
    };
    db.data.alerts.unshift(newAlert);
    broadcastAlert(newAlert);
    console.log(`CRITICAL: Brute-force attempt detected from IP: ${sourceIp}`);
    delete db.data.failedAttempts[sourceIp];
    await db.write();
  }
}

async function getAlerts() {
  await db.read();
  return db.data.alerts;
}

// Initialize the database on startup
(async () => {
  await db.read();
  db.data = db.data || { alerts: [], failedAttempts: {} };
  await db.write();
})();

module.exports = {
  generateFailedLoginAlert,
  generateSuccessfulLoginAlert,
  generateStreamAccessedAlert,
  generateStreamFailedAlert,
  getAlerts,
};
