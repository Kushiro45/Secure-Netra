const axios = require("axios");
const alertsService = require("./alerts-service");
const logService = require("./log-service");
const cameraHealthService = require("./camera-health-service");
const blocklistService = require("./blocklist-service");
const enterpriseAttackData = require("./enterprise-attack.json");

const geoCache = new Map();
const techniqueToTacticMap = new Map();
// ... (omitted for brevity, the logic is the same as before) ...
enterpriseAttackData.objects.forEach((obj) => {
  if (obj.type === "attack-pattern" && obj.external_references) {
    const techniqueId = obj.external_references.find((ref) => ref.source_name === "mitre-attack")
      ?.external_id;
    if (techniqueId && obj.kill_chain_phases) {
      const tactic = obj.kill_chain_phases[0].phase_name.replace(/-/g, " ");
      techniqueToTacticMap.set(techniqueId, tactic);
    }
  }
});


const getDashboardData = async () => {
  const allAlerts = await alertsService.getAlerts();
  // ... (omitted for brevity, the logic is the same as before for stats, geoData, etc.) ...
  const { logs: allLogs } = await logService.getLogs({ limit: 100 });
  const allBlockedIps = await blocklistService.getBlockedIPs();
  const cameraStatuses = await cameraHealthService.getAllCameraStatuses();

  const now = new Date();
  const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const stats = {
    totalAlerts24h: allAlerts.filter((a) => new Date(a.timestamp) > twentyFourHoursAgo).length,
    criticalAlerts24h: allAlerts.filter((a) => a.threatLevel === "Critical").length,
    highAlerts24h: allAlerts.filter((a) => a.threatLevel === "High").length,
    ipsBlocked24h: allBlockedIps.filter((ip) => new Date(ip.timestamp) > twentyFourHoursAgo).length,
    camerasOffline: cameraStatuses.filter((c) => c.status !== "online").length,
  };
  
  const geoData = {};
  const localIPs = ["127.0.0.1", "::1"];
  for (const alert of allAlerts) {
    const ip = alert.sourceIp;
    if (!ip || ip === "Internal System" || ip === "N/A") continue;
    let countryCode = null;
    if (localIPs.includes(ip)) {
      countryCode = "IN";
    } else if (geoCache.has(ip)) {
      countryCode = geoCache.get(ip);
    } else {
      try {
        const response = await axios.get(`https://ipapi.co/${ip}/country_code/`);
        const fetchedCode = response.data;
        if (fetchedCode && !fetchedCode.includes("Reserved")) {
          countryCode = fetchedCode;
          geoCache.set(ip, countryCode);
        }
      } catch (error) {
        if (error.response?.status !== 404) {
          console.error(`Could not fetch geo data for IP ${ip}:`, error.message);
        }
        geoCache.set(ip, null);
      }
    }
    if (countryCode) {
      geoData[countryCode] = (geoData[countryCode] || 0) + 1;
    }
  }

  const mitreTactics = {};
  allAlerts.forEach((alert) => {
    if (alert.mitreTechniqueId) {
      const tactic = techniqueToTacticMap.get(alert.mitreTechniqueId);
      if (tactic) {
        mitreTactics[tactic] = (mitreTactics[tactic] || 0) + 1;
      }
    }
  });

  const alertsByDay = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  const dayLabels = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dayLabels.push(d.toLocaleString("en-US", { weekday: "short" }));
  }
  allAlerts.forEach((alert) => {
    const alertDate = new Date(alert.timestamp);
    if (alertDate > sevenDaysAgo) {
      const diffDays = Math.floor((now - alertDate) / (1000 * 60 * 60 * 24));
      if (diffDays >= 0 && diffDays < 7) {
        alertsByDay[diffDays]++;
      }
    }
  });
  const alertsOverTime = {
    labels: dayLabels,
    data: Object.values(alertsByDay).reverse(),
  };

  const cameraHealth = {
    online: cameraStatuses.filter((c) => c.status === "online").length,
    offline: stats.camerasOffline,
    offlineCameras: cameraStatuses.filter((c) => c.status !== "online"),
  };

  const userActivity = allLogs
    .filter((log) =>
      ["LOGIN_SUCCESS", "ADD_USER", "DELETE_USER", "Configuration Change"].includes(log.action)
    )
    .slice(0, 10);

  const alertsBySeverity = { critical: 0, high: 0, medium: 0, low: 0 };
  allAlerts.forEach((alert) => {
    const level = alert.threatLevel?.toLowerCase();
    if (level in alertsBySeverity) {
      alertsBySeverity[level]++;
    }
  });
  
  const alertTypeCounts = {};
  allAlerts.filter(alert => alert.type).forEach((alert) => {
    alertTypeCounts[alert.type] = (alertTypeCounts[alert.type] || 0) + 1;
  });
  const sortedAlertTypes = Object.entries(alertTypeCounts).sort((a, b) => b[1] - a[1]);
  const topTypes = sortedAlertTypes.slice(0, 4);
  const otherCount = sortedAlertTypes.slice(4).reduce((sum, current) => sum + current[1], 0);
  const topAlertTypes = Object.fromEntries(topTypes);
  if (otherCount > 0) {
    topAlertTypes.Other = otherCount;
  }
  
  // 9. NEW: Top Attackers (for Drill-Down Table)
  const attackerCounts = {};
  allAlerts.forEach(alert => {
    const ip = alert.sourceIp;
    if (!ip || ip === "Internal System" || ip === "N/A") return;
    if (!attackerCounts[ip]) {
      attackerCounts[ip] = { count: 0, lastSeen: alert.timestamp };
    }
    attackerCounts[ip].count++;
    if (new Date(alert.timestamp) > new Date(attackerCounts[ip].lastSeen)) {
      attackerCounts[ip].lastSeen = alert.timestamp;
    }
  });
  const topAttackers = Object.entries(attackerCounts)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 5) // Get the top 5
    .map(async ([ip, data]) => ({
      ip,
      ...data,
      country: await geoCache.get(ip), // Use our existing cache for country
    }));

  return {
    stats,
    geoData,
    mitreTactics,
    alertsOverTime,
    cameraHealth,
    userActivity,
    alertsBySeverity,
    topAlertTypes,
    topAttackers: await Promise.all(topAttackers), // Resolve all promises
  };
};

// NEW: Function to get all alerts for a single IP, sorted by time.
const getAttackChainForIp = async (ip) => {
  const allAlerts = await alertsService.getAlerts();
  return allAlerts
    .filter(alert => alert.sourceIp === ip)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)); // Sort oldest to newest
};

module.exports = { getDashboardData, getAttackChainForIp };
