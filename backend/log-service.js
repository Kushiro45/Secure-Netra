// backend/log-service.js

const fs = require("fs").promises;
const path = require("path");
const userService = require("./user-service"); // We need this to get usernames

const logsFilePath = path.join(__dirname, "logs.json");

// --- Helper Functions ---

/**
 * Reads logs from the JSON file with improved error handling.
 * If the file is missing or corrupt, it returns an empty array,
 * allowing the service to self-heal by creating a new file on the next write.
 */
const readLogs = async () => {
  try {
    const data = await fs.readFile(logsFilePath, "utf8");
    // If the file is empty, return an empty array to avoid parsing errors.
    if (!data) {
      return [];
    }
    return JSON.parse(data);
  } catch (error) {
    // If the file doesn't exist, it's not an error. Return an empty array.
    if (error.code === "ENOENT") {
      return [];
    }
    // If the file is corrupt (JSON SyntaxError), log a warning and return an empty array.
    // The next write operation will overwrite the corrupt file.
    if (error instanceof SyntaxError) {
      console.error(
        "Warning: logs.json is corrupt and could not be parsed. A new log file will be created.",
        error
      );
      return [];
    }
    // For other unexpected errors (e.g., permissions), re-throw the error.
    throw error;
  }
};

/**
 * Atomically writes logs to the JSON file to prevent corruption.
 * It writes to a temporary file first, then renames it to the final destination.
 */
const writeLogs = async (logs) => {
  const tempFilePath = path.join(__dirname, "logs.json.tmp");
  try {
    const data = JSON.stringify(logs, null, 2);
    await fs.writeFile(tempFilePath, data, "utf8");
    await fs.rename(tempFilePath, logsFilePath);
  } catch (error) {
    console.error("Fatal: Failed to write to log file.", error);
    // Attempt to clean up the temporary file if it exists
    try {
      await fs.unlink(tempFilePath);
    } catch (cleanupError) {
      // Suppress cleanup errors
    }
    throw error;
  }
};

// --- Service Functions (Exported) ---

const logService = {
  /**
   * --- START: MODIFIED getLogs FUNCTION ---
   * Now accepts options for filtering, searching, and pagination.
   */
  async getLogs(options = {}) {
    const { page = 0, limit = 10, query = "", level = "All", type = "All" } = options;

    const logs = await readLogs();
    // For displaying in the admin panel, it's useful to see usernames.
    // We'll fetch all users once and map their usernames to the logs.
    const users = await userService.getUsers();
    const userMap = users.reduce((acc, user) => {
      acc[user.id] = user.username;
      return acc;
    }, {});

    const enrichedLogs = logs.map((log) => ({
      ...log,
      // Add a username to the log, or 'System'/'Unknown' if no user is associated.
      username: log.userId ? userMap[log.userId] || "User Not Found" : "System/Anonymous",
    }));

    // 1. Apply Filtering
    const lowerCaseQuery = query.toLowerCase();
    const filteredLogs = enrichedLogs.filter((log) => {
      // Ensure properties exist before calling toLowerCase on them
      const threatLevel = log.threatLevel || "";
      const logType = log.type || log.action || ""; // Fallback to action for older logs
      const logDetails = (typeof log.details === 'string' ? log.details : JSON.stringify(log.details)) || "";
      const sourceIp = log.sourceIp || "";
      
      const levelMatch = level === "All" || threatLevel.toLowerCase() === level.toLowerCase();
      const typeMatch = type === "All" || logType.toLowerCase() === type.toLowerCase();
      const queryMatch =
        !query ||
        logType.toLowerCase().includes(lowerCaseQuery) ||
        logDetails.toLowerCase().includes(lowerCaseQuery) ||
        sourceIp.toLowerCase().includes(lowerCaseQuery);

      return levelMatch && typeMatch && queryMatch;
    });

    // 2. Sort by newest first
    const sortedLogs = filteredLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // 3. Apply Pagination
    const paginatedLogs = sortedLogs.slice(page * limit, (page + 1) * limit);

    return {
      logs: paginatedLogs,
      totalCount: sortedLogs.length, // Total count of FILTERED items for pagination
    };
  },
  // --- END: MODIFIED getLogs FUNCTION ---

  // Get logs for a specific user ID
  async getLogsByUserId(userId) {
    // Call getLogs without pagination limits to get all logs, then filter.
    const { logs: allLogs } = await this.getLogs({ limit: Number.MAX_SAFE_INTEGER });
    return allLogs.filter((log) => log.userId === userId);
  },

  // Add a new log entry, now with threatLevel support for consistency
  async addLog(userId, action, details = {}, threatLevel = "Low") {
    const logs = await readLogs();

    // Find the highest current ID to generate a new one
    const maxId = logs.reduce((max, log) => (log.id > max ? log.id : max), 0);

    const newLog = {
      id: maxId + 1,
      userId: userId, // Can be null for system actions or failed logins
      action: action, // e.g., 'LOGIN_SUCCESS', 'ADD_USER'
      type: action, // We add 'type' to align with alert objects for easier filtering
      details: details, // e.g., { ip: '127.0.0.1', cameraName: 'Front Door' }
      threatLevel: threatLevel, // Add threatLevel to all logs
      timestamp: new Date().toISOString(),
      // sourceIp should ideally be passed in details if applicable
      sourceIp: details.ip || null,
    };

    logs.push(newLog);
    await writeLogs(logs);
    try {
      // We only want to create security alerts for a subset of system events.
      if (action === "IP_TIMEOUT_EXPIRED") {
        // Use a late require() here to prevent a circular dependency with alerts-service
        const alertsService = require("./alerts-service");
        
        await alertsService.generateSystemEventAlert(
          "IP Block Expired",
          `IP address ${details.ip} was automatically unblocked after timeout.`,
          "Low" // This is an informational event, so its threat is low.
        );
      }
    } catch (alertError) {
      // If the alert fails, we don't want to crash the logging process.
      console.error("Error generating security alert from log entry:", alertError);
    }
    return newLog;
  },
};

module.exports = logService;
