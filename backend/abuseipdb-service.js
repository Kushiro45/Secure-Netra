// backend/abuseipdb-service.js

const axios = require("axios");
require("dotenv").config();

const ABUSEIPDB_API_KEY = process.env.ABUSEIPDB_API_KEY;
let maliciousIpCache = [];

// This function fetches a list of malicious IPs from the AbuseIPDB blacklist.
async function fetchMaliciousIps() {
  if (!ABUSEIPDB_API_KEY) {
    console.warn("ABUSEIPDB_API_KEY not found in .env. Simulations will use fallback IPs.");
    maliciousIpCache = ["198.55.98.125", "103.176.79.139", "158.51.124.56"]; // Fallback list
    return;
  }

  console.log("Fetching malicious IP list from AbuseIPDB...");
  try {
    const response = await axios.get("https://api.abuseipdb.com/api/v2/blacklist", {
      headers: {
        Accept: "application/json",
        Key: ABUSEIPDB_API_KEY,
      },
      params: {
        limit: 1000, // Fetch up to 1000 IPs
      },
    });
    // We only need the IP address from each object in the response
    maliciousIpCache = response.data.data.map((item) => item.ipAddress);
    console.log(`✅ Successfully cached ${maliciousIpCache.length} malicious IPs from AbuseIPDB.`);
  } catch (error) {
    console.error("❌ Failed to fetch malicious IPs from AbuseIPDB:", error.response?.data?.errors[0]?.detail || error.message);
    maliciousIpCache = ["198.55.98.125", "103.176.79.139", "158.51.124.56"]; // Fallback on error
  }
}

const abuseIpDbService = {
  // This function returns the entire cached list.
  getMaliciousIpCache() {
    return maliciousIpCache;
  },
};

// Fetch the list once when the server starts.
fetchMaliciousIps();

module.exports = abuseIpDbService;