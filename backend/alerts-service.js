// backend/alerts-service.js

const WebSocket = require("ws");
const { Low } = require("lowdb");
const { JSONFile } = require("lowdb/node");
const path = require("path");
const blocklistService = require("./blocklist-service");

const file = path.join(__dirname, "alerts.json");
const adapter = new JSONFile(file);
const db = new Low(adapter, { alerts: [], failedAttempts: {} });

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
    details: `Attempted username: ${username || "Not provided"}`,
  };
  db.data.alerts.unshift(newAlert);
  if (db.data.alerts.length > 200) db.data.alerts.pop();
  await db.write();
  console.log(`ALERT: Failed login attempt for user '${username}' from IP:`, sourceIp);
  broadcastAlert(newAlert);
  await checkForBruteForce(sourceIp);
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
      details: `${attempts.count} failed login attempts in under 5 minutes. IP has been blocked.`,
      isRead: false,
      // NEW: Add the MITRE ATT&CK mapping for this specific alert type.
      mitreTechniqueId: "attack-pattern--09c4c11e-4365-45c9-9f20-a1c1d6ef259e", // T1110.003 - Brute Force: Password Spraying
    };
    db.data.alerts.unshift(newAlert);
    broadcastAlert(newAlert);
    console.log(`CRITICAL: Brute-force attempt detected from IP: ${sourceIp}`);
    await blocklistService.blockIP({
      ip: sourceIp,
      reason: "Automatic block: Brute-force attempt detected.",
    });
    delete db.data.failedAttempts[sourceIp];
    await db.write();
  }
}

// NEW: Function to generate a Geofence Violation alert.
async function generateGeofenceAlert(ip, username, country) {
  await db.read();
  const newAlert = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    type: "Geofence Violation",
    sourceIp: ip,
    threatLevel: "High",
    isRead: false,
    details: `Blocked login for user '${username}' from unauthorized country: ${country}.`,
    // NEW: Add the MITRE ATT&CK mapping for this specific alert type.
    mitreTechniqueId: "attack-pattern--42e8de7b-37b2-4258-905a-6897815e58e0", // T1071.001 - Exploit Public-Facing Application
  };
  db.data.alerts.unshift(newAlert);
  await db.write();
  broadcastAlert(newAlert);
  console.log(`CRITICAL: Geofence violation for user '${username}' from ${country} (IP: ${ip})`);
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

(async () => {
  await db.read();
  db.data = db.data || { alerts: [], failedAttempts: {} };
  await db.write();
})();

async function generateHoneypotAlert(req) {
  // 1. Read the latest database state
  await db.read();

  // 2. Create the alert object with your desired format
  const newAlert = {
    // Let's use your existing format for consistency
    id: Date.now(), // Use a simple timestamp for the ID like your other alerts
    timestamp: new Date().toISOString(),
    type: "Honeypot Triggered", // A clear, consistent type name
    sourceIp: req.ip,
    threatLevel: "Critical", // Your highest threat level
    isRead: false,
    details: {
      message: `Honeypot triggered by IP: ${req.ip}.`,
      endpoint: req.originalUrl,
      method: req.method,
      userAgent: req.headers["user-agent"],
    },
  };

  // 3. Add the new alert to the beginning of the alerts array
  db.data.alerts.unshift(newAlert);
  
  // 4. Write the changes back to the alerts.json file
  await db.write();

  // 5. (Optional but recommended) Broadcast it over the WebSocket
  broadcastAlert(newAlert);
  
  // 6. (Optional but recommended) Log it to the console
  console.log(`CRITICAL: Honeypot triggered by IP: ${req.ip} at endpoint ${req.originalUrl}`);

  return newAlert;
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
  generateGeofenceAlert,
  generateHoneypotAlert,
};