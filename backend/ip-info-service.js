// backend/ip-info-service.js

const axios = require("axios");

const ABUSEIPDB_API_KEY = process.env.ABUSEIPDB_API_KEY;

const ipInfoService = {
  async getIpInfo(ipAddress) {
    if (ipAddress === "::1" || ipAddress === "127.0.0.1") {
      return {
        isLocal: true,
        ipAddress,
        abuseConfidenceScore: 0,
        countryName: "Private Network",
        isp: "Localhost",
        domain: "N/A",
        totalReports: 0,
      };
    }

    if (!ABUSEIPDB_API_KEY) {
      throw new Error("IP reputation service is not configured.");
    }

    const options = {
      method: "GET",
      url: "https://api.abuseipdb.com/api/v2/check",
      headers: { Accept: "application/json", Key: ABUSEIPDB_API_KEY },
      params: { ipAddress: ipAddress, maxAgeInDays: "90", verbose: true },
    };

    try {
      const response = await axios(options);
      const { data } = response.data;
      return {
        isLocal: false,
        ipAddress: data.ipAddress,
        abuseConfidenceScore: data.abuseConfidenceScore,
        countryName: data.countryName,
        isp: data.isp,
        domain: data.domain,
        totalReports: data.totalReports,
        lastReportedAt: data.lastReportedAt,
      };
    } catch (error) {
      console.error("Error fetching data from AbuseIPDB:", error.response?.data || error.message);
      throw new Error("Failed to fetch IP reputation data.");
    }
  },

  /**
   * NEW: A highly optimized function to get only the country for a given IP.
   * This is used by the geofence during login to minimize delay.
   * @param {string} ipAddress - The IP to look up.
   * @returns {string|null} The country name or null if not found.
   */
  async getCountryForIp(ipAddress) {
    if (ipAddress === "::1" || ipAddress === "127.0.0.1") {
      return "Private Network";
    }

    if (!ABUSEIPDB_API_KEY) {
      return null; // Don't crash the login flow if the service isn't configured.
    }

    // AbuseIPDB's 'check' endpoint is overkill for just the country.
    // A free, no-key-required service is much faster and more efficient for this specific task.
    try {
      const response = await axios.get(`https://ipapi.co/${ipAddress}/country_name/`);
      return response.data;
    } catch (error) {
      console.error(`Could not fetch country for IP ${ipAddress}:`, error.message);
      // Return a default that will likely be blocked, ensuring security.
      return "Unknown";
    }
  },
};

module.exports = ipInfoService;
