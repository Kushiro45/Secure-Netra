// backend/blocklist-service.js

const fs = require("fs").promises;
const path = require("path");
const logService = require("./log-service");
const blocklistFilePath = path.join(__dirname, "ip-blocklist.json");

// =================================================================
// START: UPGRADED IN-MEMORY CACHE
// We now store the entire blocklist object in memory to check expirations
// without reading the file.
// =================================================================
let inMemoryBlocklist = [];

// Helper function to parse a duration string (e.g., "5m", "1h") into an ISO string.
const calculateExpiry = (duration) => {
  if (!duration || duration === "permanent") {
    return null; // Permanent block
  }
  const now = new Date();
  const unit = duration.slice(-1);
  const value = parseInt(duration.slice(0, -1), 10);

  if (isNaN(value)) return null;

  switch (unit) {
    case "m":
      now.setMinutes(now.getMinutes() + value);
      break;
    case "h":
      now.setHours(now.getHours() + value);
      break;
    default:
      return null; // Invalid format
  }
  return now.toISOString();
};

const readBlocklist = async () => {
  try {
    const data = await fs.readFile(blocklistFilePath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    if (error.code === "ENOENT") {
      await fs.writeFile(blocklistFilePath, JSON.stringify([], null, 2), "utf8");
      return [];
    }
    throw error;
  }
};

// Writes the blocklist to file and updates the in-memory cache.
// It AUTOMATICALLY filters out expired IPs.
const writeBlocklist = async (blocklist) => {
  const now = new Date();

  // 1. Identify which IPs are expired BEFORE filtering them out.
  const expiredEntries = blocklist.filter(
    (entry) => entry.expiresAt && new Date(entry.expiresAt) <= now
  );

  // 2. For each expired entry, create a log.
  // We use Promise.all to handle multiple logs concurrently.
  await Promise.all(
    expiredEntries.map((entry) => {
      console.log(`IP ${entry.ip} has expired and is being logged for removal.`);
      // The user is 'null' because this is an automated system action.
      return logService.addLog(null, "IP_TIMEOUT_EXPIRED", { ip: entry.ip });
    })
  );

  // 3. Now, create the new active list by filtering out the expired entries.
  const activeBlocklist = blocklist.filter(
    (entry) => !entry.expiresAt || new Date(entry.expiresAt) > now
  );

  await fs.writeFile(
    blocklistFilePath,
    JSON.stringify(activeBlocklist, null, 2),
    "utf8"
  );

  inMemoryBlocklist = activeBlocklist;
  console.log(
    `In-memory blocklist updated. Contains ${inMemoryBlocklist.length} active IPs.`
  );
};

// --- Initial Load ---
(async () => {
  const blocklist = await readBlocklist();
  // On initial load, we also clean up any expired IPs that might be in the file.
  await writeBlocklist(blocklist);
  console.log(
    `Initial blocklist loaded. Contains ${inMemoryBlocklist.length} active IPs.`
  );
})();

// --- NEW: Periodic Cleanup Routine ---
// This runs every 5 minutes to automatically purge expired IPs.
setInterval(async () => {
  console.log("Running periodic cleanup of expired IPs...");
  const currentList = await readBlocklist();
  await writeBlocklist(currentList); // writeBlocklist contains the cleanup logic
}, 5 * 60 * 1000); // 5 minutes
// =================================================================
// END: UPGRADED IN-MEMORY CACHE
// =================================================================

const blocklistService = {
  /**
   * (UPGRADED) Checks if an IP is currently blocked, considering expirations.
   * This is optimized for speed by using the in-memory array.
   *
   * @param {string} ip - The IP to check.
   * @returns {boolean} True if the IP is actively blocked.
   */
  isIpBlocked(ip) {
    const entry = inMemoryBlocklist.find((e) => e.ip === ip);
    if (!entry) {
      return false; // Not found
    }
    // If it has an expiry date, check if it's in the past.
    if (entry.expiresAt && new Date(entry.expiresAt) < new Date()) {
      return false; // Expired
    }
    return true; // Found and is active
  },

  /**
   * Retrieves all active blocked IPs.
   */
  async getBlockedIPs() {
    // We can now return the in-memory list directly as it's kept up-to-date.
    return inMemoryBlocklist.sort(
      (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    );
  },

  /**
   * (UPGRADED) Adds a new IP to the blocklist with an optional duration.
   *
   * @param {object} data - IP, reason, and optional duration.
   * @param {string} data.ip - The IP to block.
   * @param {string} data.reason - The reason for blocking.
   * @param {string} [data.duration] - e.g., "5m", "1h", "24h", or "permanent".
   * @returns {object|null} The new block record or null if it already existed.
   */
  async blockIP({ ip, reason, duration = "permanent" }) {
    // Read the current state from the file to avoid race conditions.
    const blocklist = await readBlocklist();
    const existingEntry = blocklist.find((e) => e.ip === ip);

    if (existingEntry) {
      console.log(
        `IP ${ip} is already on the blocklist. Use setIpTimeout to update it.`
      );
      return null;
    }

    const newEntry = {
      ip,
      reason,
      timestamp: new Date().toISOString(),
      expiresAt: calculateExpiry(duration),
    };

    blocklist.push(newEntry);
    await writeBlocklist(blocklist);
    console.log(
      `IP ${ip} added to blocklist. Expires: ${newEntry.expiresAt || "Never"}`
    );
    return newEntry;
  },

  /**
   * (NEW) Sets or updates the expiration for a blocked IP.
   *
   * @param {string} ip - The IP to update.
   * @param {string} duration - The new duration (e.g., "5m", "permanent").
   * @returns {object|null} The updated entry or null if the IP was not found.
   */
  async setIpTimeout(ip, duration) {
    const blocklist = await readBlocklist();
    const entryIndex = blocklist.findIndex((e) => e.ip === ip);

    if (entryIndex === -1) {
      console.log(`Cannot set timeout. IP ${ip} is not on the blocklist.`);
      return null;
    }

    const newExpiry = calculateExpiry(duration);
    blocklist[entryIndex].expiresAt = newExpiry;

    await writeBlocklist(blocklist);
    console.log(
      `Updated timeout for ${ip}. New expiry: ${newExpiry || "Permanent"}`
    );
    return blocklist[entryIndex];
  },

  /**
   * Removes an IP from the blocklist (unchanged).
   */
  async unblockIP(ip) {
    const blocklist = await readBlocklist();
    const initialLength = blocklist.length;
    const updatedBlocklist = blocklist.filter((entry) => entry.ip !== ip);

    if (updatedBlocklist.length < initialLength) {
      await writeBlocklist(updatedBlocklist);
      console.log(`IP ${ip} removed from the blocklist.`);
      return true;
    }

    console.log(`IP ${ip} was not found on the blocklist.`);
    return false;

    
  },
  
  async clearBlocklist() {
    // This function will overwrite the existing file with an empty array.
    await writeBlocklist([]);
    console.log("Blocklist has been cleared.");
  },
};

module.exports = blocklistService;
