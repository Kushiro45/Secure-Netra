// backend/alerts-service.js

const WebSocket = require("ws");
const { Low } = require("lowdb");
const { JSONFile } = require("lowdb/node");
const path = require("path");
const blocklistService = require("./blocklist-service");

const file = path.join(__dirname, "alerts.json");
const adapter = new JSONFile(file);
const db = new Low(adapter, { alerts: [], failedAttempts: {} });

// Initialize DB on startup
(async () => {
  await db.read();
  db.data = db.data || { alerts: [], failedAttempts: {} };
  await db.write();
})();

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

// Helper to add an alert to the DB and broadcast it
async function createAndBroadcastAlert(alertData) {
  await db.read();
  const newAlert = {
    id: Date.now(),
    isRead: false,
    ...alertData,
  };
  db.data.alerts.unshift(newAlert);
  if (db.data.alerts.length > 200) {
    db.data.alerts.pop(); // Keep alerts capped at 200
  }
  await db.write();
  broadcastAlert(newAlert);
  console.log(
    `ALERT (${newAlert.threatLevel}): ${newAlert.type} from ${newAlert.sourceIp || "Internal"}`
  );
}

// --- CORE ALERT FUNCTIONS ---

async function generateFailedLoginAlert(sourceIp, username) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Failed Login",
    sourceIp,
    threatLevel: "Medium",
    details: `Attempted username: ${username || "Not provided"}`,
    mitreTechniqueId: "T1110", // Brute Force
  });
  await checkForBruteForce(sourceIp);
}

async function checkForBruteForce(sourceIp) {
  await db.read();
  const now = Date.now();
  const attempts = db.data.failedAttempts[sourceIp] || { count: 0, firstAttempt: now };

  if (now - attempts.firstAttempt > 5 * 60 * 1000) {
    // Reset after 5 mins
    attempts.count = 1;
    attempts.firstAttempt = now;
  } else {
    attempts.count++;
  }
  db.data.failedAttempts[sourceIp] = attempts;
  await db.write();

  if (attempts.count >= 5) {
    await createAndBroadcastAlert({
      timestamp: new Date().toISOString(),
      type: "Brute-Force Detected",
      sourceIp,
      threatLevel: "High",
      details: `${attempts.count} failed logins in under 5 minutes. IP blocked.`,
      mitreTechniqueId: "T1110", // Brute Force
    });
    await blocklistService.blockIP({
      ip: sourceIp,
      reason: "Automatic block: Brute-force attempt detected.",
    });
    delete db.data.failedAttempts[sourceIp];
    await db.write();
  }
}

async function generateGeofenceAlert(ip, username, country) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Geofence Violation",
    sourceIp: ip,
    threatLevel: "High",
    details: `Blocked login for '${username}' from unauthorized country: ${country}.`,
    mitreTechniqueId: "T1133", // External Remote Services
  });
}

// =================================================================
// NEW ALERT FUNCTIONS FOR ATTACK SIMULATOR (WITH MITRE MAPPING)
// =================================================================

async function generateSqlInjectionAlert(sourceIp, payload) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "SQL Injection Attempt",
    sourceIp,
    threatLevel: "High",
    details: `Potential SQLi attack detected. Payload: "${payload}"`,
    mitreTechniqueId: "T1190", // Exploit Public-Facing Application
  });
}

async function generatePrivilegeEscalationAlert(username, sourceIp, endpoint) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Privilege Escalation",
    sourceIp,
    threatLevel: "Critical",
    details: `User '${username}' attempted to access admin-only endpoint: ${endpoint}`,
    mitreTechniqueId: "T1068", // Exploitation for Privilege Escalation
  });
}

async function generatePortScanAlert(sourceIp, ports) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Port Scan Detected",
    sourceIp,
    threatLevel: "High",
    details: `Suspicious network scan. Ports targeted: ${ports.slice(0, 5).join(", ")}...`,
    mitreTechniqueId: "T1046", // Network Service Discovery
  });
}

async function generateKnownThreatAlert(sourceIp, resource) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Known Threat Blocked",
    sourceIp,
    threatLevel: "High",
    details: `Connection from known malicious IP blocked while accessing ${resource}.`,
    mitreTechniqueId: "T1133", // External Remote Services
  });
}

async function generateLogTamperAlert(sourceIp, endpoint) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Log Tampering Attempt",
    sourceIp,
    threatLevel: "Critical",
    details: `Suspicious attempt to access log endpoint: ${endpoint}`,
    mitreTechniqueId: "T1562.003", // Impair Auditing & Logging
  });
}

async function generateDataExfiltrationAlert(destinationIp, dataAmount) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Data Exfiltration Anomaly",
    sourceIp: "Internal System",
    threatLevel: "Critical",
    details: `Unusual data transfer: ${dataAmount} sent to untrusted IP ${destinationIp}.`,
    mitreTechniqueId: "T1041", // Exfiltration Over C2 Channel
  });
}

async function generateSystemEventAlert(type, details, threatLevel) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: type, // e.g., "IP Block Expired"
    sourceIp: "System", // The source is the system itself
    threatLevel: threatLevel, // e.g., "Low", "Medium"
    details: details, // e.g., "IP address x.x.x.x was automatically unblocked..."
  });
}

// --- SYSTEM & CAMERA HEALTH ALERTS ---

async function generateCameraTamperAlert(cameraName, sourceIp) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Camera Tampering",
    sourceIp,
    threatLevel: "High",
    details: `Camera '${cameraName}' is reporting an anomalous stream.`,
    mitreTechniqueId: "T1562", // Impair Defenses
  });
}

async function generateDataExfiltrationAlert(destinationIp, dataAmount) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Data Exfiltration Anomaly",
    sourceIp: "Internal System", // The source is internal
    threatLevel: "Critical",
    details: `Unusual data transfer: ${dataAmount} sent to untrusted IP ${destinationIp}.`,
    mitreTechniqueId: "T1041", // Exfiltration Over C2 Channel
  });
}

// --- OTHER EXISTING FUNCTIONS ---
// =================================================================
// NEWLY ADDED FUNCTIONS FOR CAMERA HEALTH
// =================================================================
async function generateCameraOnlineAlert(cameraName) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Camera Online",
    sourceIp: "Internal System",
    threatLevel: "Low",
    details: `Camera '${cameraName}' has come back online.`,
  });
}
// =================================================================


async function generateCameraOfflineAlert(cameraName) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Camera Offline",
    sourceIp: "Internal System",
    threatLevel: "High",
    details: `Camera '${cameraName}' has gone offline or is unreachable.`,
  });
}

async function generateCameraAddedAlert(cameraName, username) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Configuration Change",
    sourceIp: "Internal System",
    threatLevel: "Low",
    details: `Camera '${cameraName}' was ADDED by user '${username}'.`,
  });
}

async function generateCameraRemovedAlert(cameraName, username) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Configuration Change",
    sourceIp: "Internal System",
    threatLevel: "Medium",
    details: `Camera '${cameraName}' was REMOVED by user '${username}'.`,
  });
}


async function generateSuccessfulLoginAlert(req, username) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Successful Login",
    sourceIp: req.ip,
    threatLevel: "Low",
    details: `User '${username}' logged in.`,
  });
}

async function generateStreamAccessedAlert(username, rtspUrl) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Stream Accessed",
    sourceIp: "N/A",
    threatLevel: "Low",
    details: `User '${username}' started viewing stream: ${rtspUrl}`,
  });
}

async function generateStreamFailedAlert(rtspUrl, exitCode) {
  await createAndBroadcastAlert({
    timestamp: new Date().toISOString(),
    type: "Stream Connection Failed",
    sourceIp: "N/A",
    threatLevel: "High",
    details: `FFMPEG for ${rtspUrl} failed (code ${exitCode}).`,
  });
}

// --- HONEYPOT FUNCTION ---
async function generateHoneypotAlert(req) {
  // 1. Read the latest database state
  await db.read();

  // --- FIX: Convert the details object into a single, readable string ---
  const detailsString = `Endpoint: ${req.method} ${req.originalUrl} | User-Agent: ${req.headers["user-agent"]}`;

  // 2. Create the alert object using the new string
  const newAlert = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    type: "Honeypot Triggered",
    sourceIp: req.ip,
    threatLevel: "Critical",
    isRead: false,
    // --- Use the formatted string here instead of the object ---
    details: detailsString,
  };

  // 3. Add the new alert to the beginning of the alerts array
  db.data.alerts.unshift(newAlert);
  
  // 4. Write the changes back to the alerts.json file
  await db.write();

  // 5. Broadcast it over the WebSocket
  broadcastAlert(newAlert);
  
  // 6. Log it to the console
  console.log(`CRITICAL: Honeypot triggered by IP: ${req.ip} at endpoint ${req.originalUrl}`);

  return newAlert;
}


// --- DB & MANAGEMENT ---

async function getAlerts() {
  await db.read();
  return db.data.alerts;
}

async function getSecurityAlerts() {
  await db.read();
  return db.data.alerts.filter((a) => a.threatLevel === "High" || a.threatLevel === "Critical");
}

async function clearSecurityAlerts() {
  await db.read();
  db.data.alerts.forEach((alert) => {
    alert.isRead = true;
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
  // Core Security Alerts
  generateFailedLoginAlert,
  generateGeofenceAlert,
  // New Attack Simulation Alerts
  generateSqlInjectionAlert,
  generatePrivilegeEscalationAlert,
  generatePortScanAlert,
  generateKnownThreatAlert,
  generateLogTamperAlert,
  generateCameraTamperAlert,
  generateDataExfiltrationAlert,
  // Honeypot Alert
  generateHoneypotAlert,
  // General System Alerts
  generateSuccessfulLoginAlert,
  generateStreamAccessedAlert,
  generateStreamFailedAlert,
  // Honeypot Alert
  generateHoneypotAlert,
  // Management
  getAlerts,
  getSecurityAlerts,
  clearSecurityAlerts,
  dismissSecurityAlert,
  generateCameraOnlineAlert,
  generateCameraOfflineAlert,
  generateCameraRemovedAlert,
  generateCameraAddedAlert,
  generateSystemEventAlert
};