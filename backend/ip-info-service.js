// backend/ip-info-service.js

const axios = require("axios");

// Load the API key from the .env file
const ABUSEIPDB_API_KEY = process.env.ABUSEIPDB_API_KEY;

const ipInfoService = {
  /**
   * Fetches reputation and geolocation data for a given IP address.
   * @param {string} ipAddress - The IP to look up.
   * @returns {object} A structured object with the IP's information.
   */
  async getIpInfo(ipAddress) {
    // Prevent lookups for local/private IPs, which have no public data.
    if (ipAddress === "::1" || ipAddress === "127.0.0.1" || ipAddress.startsWith("192.168.")) {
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
      console.error("AbuseIPDB API key is missing. Please add it to your .env file.");
      throw new Error("IP reputation service is not configured.");
    }

    const options = {
      method: "GET",
      url: "https://api.abuseipdb.com/api/v2/check",
      headers: {
        Accept: "application/json",
        Key: ABUSEIPDB_API_KEY,
      },
      params: {
        ipAddress: ipAddress,
        maxAgeInDays: "90",
        verbose: true, // Use 'verbose' to get more details like ISP and domain
      },
    };

    try {
      const response = await axios(options);
      const { data } = response.data; // The API nests the result in a 'data' object

      // Structure the response into a clean object for our frontend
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
};

module.exports = ipInfoService;