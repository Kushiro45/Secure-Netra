// backend/alerts-service.js

const WebSocket = require("ws");
const path = require("path");

// --- MODIFIED SECTION START ---
// We declare `db` here but initialize it inside an async function
// to handle the modern ES Module import of lowdb.
let db;

// This is an async Immediately Invoked Function Expression (IIFE)
// It allows us to use `await` at the top level of the file.
(async () => {
  try {
    // Dynamically import the ES Modules
    const { Low } = await import('lowdb');
    const { JSONFile } = await import('lowdb/node');

    const file = path.join(__dirname, "alerts.json");
    const adapter = new JSONFile(file);
    
    // Initialize the database
    db = new Low(adapter, { alerts: [], failedAttempts: {} });

    // Read the database and set defaults if it's empty
    await db.read();
    db.data = db.data || { alerts: [], failedAttempts: {} };
    await db.write();
    console.log("Alerts database initialized successfully.");

  } catch (error) {
    console.error("Failed to initialize the alerts database:", error);
  }
})();
// --- MODIFIED SECTION END ---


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

async function generateFailedLoginAlert(sourceIp, username) {
  await db.read();
  const newAlert = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    type: "Failed Login",
    sourceIp: sourceIp,
    threatLevel: "Medium",
    isRead: false,
    details: {
      attemptedUsername: username || "Not provided",
    },
  };
  db.data.alerts.unshift(newAlert);
  if (db.data.alerts.length > 200) db.data.alerts.pop();
  await db.write();
  console.log(`ALERT: Failed login attempt for user '${username}' from IP:`, sourceIp);
  broadcastAlert(newAlert); // Broadcast this alert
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
      isRead: false,
    };
    db.data.alerts.unshift(newAlert);
    broadcastAlert(newAlert);
    console.log(`CRITICAL: Brute-force attempt detected from IP: ${sourceIp}`);
    delete db.data.failedAttempts[sourceIp];
    await db.write();
  }
}

async function generateCameraAddedAlert(cameraName, username) {
  await db.read();
  const newAlert = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    type: "Configuration Change",
    threatLevel: "Low",
    details: `Camera '${cameraName}' was ADDED by user '${username}'.`,
  };
  db.data.alerts.unshift(newAlert);
  await db.write();
  broadcastAlert(newAlert);
}

async function generateCameraRemovedAlert(cameraName, username) {
  await db.read();
  const newAlert = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    type: "Configuration Change",
    threatLevel: "Medium",
    details: `Camera '${cameraName}' was REMOVED by user '${username}'.`,
  };
  db.data.alerts.unshift(newAlert);
  await db.write();
  broadcastAlert(newAlert);
}

async function generateCameraOfflineAlert(cameraName) {
  await db.read();
  const newAlert = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    type: "Camera Status",
    threatLevel: "High",
    details: `Camera '${cameraName}' has gone OFFLINE.`,
  };
  db.data.alerts.unshift(newAlert);
  await db.write();
  broadcastAlert(newAlert);
}

async function generateCameraOnlineAlert(cameraName) {
  await db.read();
  const newAlert = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    type: "Camera Status",
    threatLevel: "Low",
    details: `Camera '${cameraName}' is now ONLINE.`,
  };
  db.data.alerts.unshift(newAlert);
  await db.write();
  broadcastAlert(newAlert);
}

async function getAlerts() {
  await db.read();
  return db.data.alerts;
}

async function getSecurityAlerts() {
  await db.read();
  return db.data.alerts.filter(
    (alert) => (alert.type === "Failed Login" || alert.type === "Brute-Force Attempt") && !alert.isRead
  );
}

async function clearSecurityAlerts() {
  await db.read();
  db.data.alerts.forEach((alert) => {
    if ((alert.type === "Failed Login" || alert.type === "Brute-Force Attempt") && !alert.isRead) {
      alert.isRead = true;
    }
  });
  await db.write();
}

async function dismissSecurityAlert(alertId) {
  await db.read();
  const alert = db.data.alerts.find((a) => a.id === Number(alertId));
  if (alert) {
    alert.isRead = true;
    await db.write();
    return true;
  }
  return false;
}

module.exports = {
  generateFailedLoginAlert,
  generateSuccessfulLoginAlert,
  generateStreamAccessedAlert,
  generateStreamFailedAlert,
  getAlerts,
  getSecurityAlerts,
  clearSecurityAlerts,
  dismissSecurityAlert,
  generateCameraAddedAlert,
  generateCameraRemovedAlert,
  generateCameraOfflineAlert,
  generateCameraOnlineAlert,
};