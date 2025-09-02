// backend/log-service.js

const fs = require('fs').promises;
const path = require('path');
const userService = require('./user-service'); // We need this to get usernames

const logsFilePath = path.join(__dirname, 'logs.json');

// --- Helper Functions ---

// Function to read logs from the JSON file
const readLogs = async () => {
    try {
        const data = await fs.readFile(logsFilePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // If the file doesn't exist, create it with an empty array
        if (error.code === 'ENOENT') {
            await writeLogs([]);
            return [];
        }
        throw error;
    }
};

// Function to write logs to the JSON file
const writeLogs = async (logs) => {
    await fs.writeFile(logsFilePath, JSON.stringify(logs, null, 2), 'utf8');
};


// --- Service Functions (Exported) ---

const logService = {
    // Get all logs, enriched with username information
    async getLogs() {
        const logs = await readLogs();
        // For displaying in the admin panel, it's useful to see usernames.
        // We'll fetch all users once and map their usernames to the logs.
        const users = await userService.getUsers();
        const userMap = users.reduce((acc, user) => {
            acc[user.id] = user.username;
            return acc;
        }, {});

        const enrichedLogs = logs.map(log => ({
            ...log,
            // Add a username to the log, or 'System'/'Unknown' if no user is associated.
            username: log.userId ? (userMap[log.userId] || 'User Not Found') : 'System/Anonymous'
        }));
        
        // Return logs in reverse chronological order (newest first)
        return enrichedLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    },

    // Get logs for a specific user ID
    async getLogsByUserId(userId) {
        const allLogs = await this.getLogs(); // Reuse the enriched getLogs function
        return allLogs.filter(log => log.userId === userId);
    },

    // Add a new log entry
    async addLog(userId, action, details = {}) {
        const logs = await readLogs();
        
        // Find the highest current ID to generate a new one
        const maxId = logs.reduce((max, log) => (log.id > max ? log.id : max), 0);

        const newLog = {
            id: maxId + 1,
            userId: userId, // Can be null for system actions or failed logins
            action: action, // e.g., 'LOGIN_SUCCESS', 'ADD_USER', 'VIEW_STREAM'
            details: details, // e.g., { ip: '127.0.0.1', cameraName: 'Front Door' }
            timestamp: new Date().toISOString()
        };

        logs.push(newLog);
        await writeLogs(logs);
        return newLog;
    }
};

module.exports = logService;
