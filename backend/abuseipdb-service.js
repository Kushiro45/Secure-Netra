// backend/abuseipdb-service.js

const axios = require("axios");
const fs = require("fs").promises;
const path = require("path");
require("dotenv").config();

const ABUSEIPDB_API_KEY = process.env.ABUSEIPDB_API_KEY;
const CACHE_FILE_PATH = path.join(__dirname, "abuseipdb-cache.json");
const FALLBACK_IPS = ["198.55.98.125", "103.176.79.139", "158.51.124.56"];

let maliciousIpCache = [];

/**
 * Loads the malicious IP list from the local JSON cache file.
 * @returns {boolean} - True if cache was loaded successfully, false otherwise.
 */
async function loadCacheFromFile() {
  try {
    const cachedData = await fs.readFile(CACHE_FILE_PATH, "utf8");
    const parsedData = JSON.parse(cachedData);
    if (Array.isArray(parsedData) && parsedData.length > 0) {
      maliciousIpCache = parsedData;
      console.log(`✅ Loaded ${maliciousIpCache.length} IPs from local cache file.`);
      return true;
    }
  } catch (error) {
    // A "file not found" error is normal on the first run, so we don't log it as an error.
    if (error.code !== "ENOENT") {
      console.error("❌ Error reading IP cache file:", error.message);
    }
  }
  return false;
}

/**
 * Saves the given list of IPs to the local JSON cache file.
 * @param {string[]} ips - The array of IP addresses to save.
 */
async function saveCacheToFile(ips) {
  try {
    await fs.writeFile(CACHE_FILE_PATH, JSON.stringify(ips, null, 2), "utf8");
  } catch (error) {
    console.error("❌ Error saving IP cache to file:", error.message);
  }
}

/**
 * Initializes the malicious IP cache. It first tries to load from a local file,
 * then attempts to fetch a fresh list from the AbuseIPDB API.
 */
async function initializeIpCache() {
  // 1. Attempt to load from the local file cache first for immediate availability.
  await loadCacheFromFile();

  // 2. Check for the API key. If it's missing, we can't proceed with an API call.
  if (!ABUSEIPDB_API_KEY) {
    console.warn("ABUSEIPDB_API_KEY not found. Service will rely on local cache or fallback IPs.");
    if (maliciousIpCache.length === 0) {
      maliciousIpCache = FALLBACK_IPS;
      console.log("Using hardcoded fallback IP list for simulations.");
    }
    return;
  }

  // 3. Try to fetch a fresh list from the API.
  console.log("Attempting to fetch fresh malicious IP list from AbuseIPDB...");
  try {
    const response = await axios.get("https://api.abuseipdb.com/api/v2/blacklist", {
      headers: {
        Accept: "application/json",
        Key: ABUSEIPDB_API_KEY,
      },
      params: {
        limit: 1000,
      },
    });

    const freshIps = response.data.data.map((item) => item.ipAddress);
    maliciousIpCache = freshIps; // Update the in-memory cache
    await saveCacheToFile(freshIps); // Overwrite the local file cache with fresh data
    console.log(`Successfully updated cache with ${maliciousIpCache.length} malicious IPs from AbuseIPDB.`);

  } catch (error) {
    const errorMessage = error.response?.data?.errors[0]?.detail || error.message;
    console.error("Failed to fetch from AbuseIPDB:", errorMessage);

    // 4. If the API fails, decide what to do.
    if (maliciousIpCache.length > 0) {
      console.warn("API fetch failed. Continuing to use the potentially stale local cache.");
    } else {
      console.error("API fetch failed and no local cache available. Using hardcoded fallback IPs.");
      maliciousIpCache = FALLBACK_IPS;
    }
  }
}

const abuseIpDbService = {
  getMaliciousIpCache() {
    return maliciousIpCache;
  },
};

// Initialize the cache when the server starts.
initializeIpCache();

module.exports = abuseIpDbService;