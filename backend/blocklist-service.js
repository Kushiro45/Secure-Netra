// backend/blocklist-service.js

const fs = require("fs").promises;
const path = require("path");

const blocklistFilePath = path.join(__dirname, "ip-blocklist.json");

// =================================================================
// START: OPTIMIZATION FOR PEP
// For fast lookups, we'll maintain an in-memory Set of blocked IPs.
// =================================================================
let blockedIpSet = new Set();

// Reads the blocklist from the JSON file.
const readBlocklist = async () => {
  try {
    const data = await fs.readFile(blocklistFilePath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    // If the file doesn't exist, create it with an empty array.
    if (error.code === "ENOENT") {
      await writeBlocklist([]);
      return [];
    }
    throw error;
  }
};

// Writes the entire blocklist to the JSON file AND updates the in-memory Set.
const writeBlocklist = async (blocklist) => {
  await fs.writeFile(blocklistFilePath, JSON.stringify(blocklist, null, 2), "utf8");
  // Update the in-memory Set for fast lookups.
  blockedIpSet = new Set(blocklist.map(entry => entry.ip));
  console.log(`In-memory blocklist updated. Contains ${blockedIpSet.size} IPs.`);
};

// --- Initial Load ---
// Load the blocklist into memory when the application starts.
(async () => {
    const blocklist = await readBlocklist();
    blockedIpSet = new Set(blocklist.map(entry => entry.ip));
    console.log(`Initial blocklist loaded into memory. Contains ${blockedIpSet.size} IPs.`);
})();
// =================================================================
// END: OPTIMIZATION FOR PEP
// =================================================================

const blocklistService = {
  /**
   * (NEW & OPTIMIZED) Checks if a given IP address is on the blocklist.
   * This function is designed to be extremely fast by using the in-memory Set.
   * @param {string} ip - The IP address to check.
   * @returns {boolean} True if the IP is blocked, false otherwise.
   */
  isIpBlocked(ip) {
    return blockedIpSet.has(ip);
  },

  /**
   * Retrieves all blocked IPs, sorted with the most recent first.
   */
  async getBlockedIPs() {
    const blocklist = await readBlocklist();
    return blocklist.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },

  /**
   * Adds a new IP to the blocklist if it doesn't already exist.
   * @param {object} data - Contains the IP and the reason for blocking.
   * @param {string} data.ip - The IP address to block.
   * @param {string} data.reason - The reason for the block.
   * @returns {object|null} The newly created block record or null if it already existed.
   */
  async blockIP({ ip, reason }) {
    const blocklist = await readBlocklist();
    // Use the Set for a faster check of existing entries
    if (this.isIpBlocked(ip)) {
      console.log(`IP ${ip} is already on the blocklist.`);
      return null;
    }

    const newEntry = {
      ip,
      reason,
      timestamp: new Date().toISOString(),
    };

    blocklist.push(newEntry);
    await writeBlocklist(blocklist); // This will also update our Set
    console.log(`IP ${ip} has been added to the blocklist. Reason: ${reason}`);
    return newEntry;
  },

  /**
   * Removes an IP address from the blocklist.
   * @param {string} ip - The IP address to unblock.
   * @returns {boolean} True if the IP was found and removed, false otherwise.
   */
  async unblockIP(ip) {
    const blocklist = await readBlocklist();
    const initialLength = blocklist.length;
    const updatedBlocklist = blocklist.filter((entry) => entry.ip !== ip);

    if (updatedBlocklist.length < initialLength) {
      await writeBlocklist(updatedBlocklist); // This will also update our Set
      console.log(`IP ${ip} has been removed from the blocklist.`);
      return true;
    }

    console.log(`IP ${ip} was not found on the blocklist.`);
    return false;
  },
};

module.exports = blocklistService;