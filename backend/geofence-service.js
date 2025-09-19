// backend/geofence-service.js

const fs = require("fs").promises;
const path = require("path");

const settingsFilePath = path.join(__dirname, "geofence-settings.json");

let countryList = new Set();
let isEnabled = false;
let mode = "deny"; // Default to the safer 'deny' (blacklist) mode

async function loadSettings() {
  try {
    const data = await fs.readFile(settingsFilePath, "utf8");
    const settings = JSON.parse(data);

    isEnabled = settings.enabled || false;
    mode = settings.mode === "allow" ? "allow" : "deny";
    countryList = new Set(settings.countries || []);

    console.log(`✅ Geofence settings loaded. Status: ${isEnabled ? `Enabled (${mode} mode)` : "Disabled"}. Countries in list: ${countryList.size}`);
  } catch (error) {
    if (error.code === "ENOENT") {
      console.log("geofence-settings.json not found. Creating with default (disabled) settings.");
      const defaultSettings = { enabled: false, mode: "deny", countries: [] };
      await writeSettings(defaultSettings);
      isEnabled = defaultSettings.enabled;
      mode = defaultSettings.mode;
      countryList = new Set(defaultSettings.countries);
    } else {
      console.error("❌ Error reading geofence settings:", error);
    }
  }
}

async function writeSettings(settings) {
  await fs.writeFile(settingsFilePath, JSON.stringify(settings, null, 2), "utf8");
}

const geofenceService = {
  isCountryAllowed(countryName) {
    // --- THIS IS THE CRITICAL SERVER-SIDE SAFETY RULE ---
    // Rule #1: If the user is on the local network, ALWAYS allow them.
    if (countryName === "Private Network") {
      return true;
    }

    // Rule #2: If the geofence feature is disabled, always allow.
    if (!isEnabled) {
      return true;
    }

    const countryIsInList = countryList.has(countryName);

    // Rule #3: Apply the user-defined policy.
    if (mode === "allow") {
      return countryIsInList; // Allow list: must be in the list.
    } else { // mode === "deny"
      return !countryIsInList; // Deny list: must NOT be in the list.
    }
  },

  async getSettings() {
    return {
      enabled: isEnabled,
      mode: mode,
      countries: [...countryList],
    };
  },

  async updateSettings(newSettings) {
    await writeSettings(newSettings);
    await loadSettings();
    return this.getSettings();
  },
};

loadSettings();

module.exports = geofenceService;
