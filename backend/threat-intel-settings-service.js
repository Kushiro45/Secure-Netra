// backend/threat-intel-settings-service.js

const fs = require("fs").promises;
const path = require("path");

const settingsFilePath = path.join(__dirname, "threat-intel-settings.json");

// Default settings if the file doesn't exist
const DEFAULT_SETTINGS = {
  updateIntervalHours: 4, // Default to 4 hours
};

const readSettings = async () => {
  try {
    const data = await fs.readFile(settingsFilePath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    if (error.code === "ENOENT") {
      // File doesn't exist, so create it with default settings
      await writeSettings(DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    }
    throw error;
  }
};

const writeSettings = async (settings) => {
  await fs.writeFile(settingsFilePath, JSON.stringify(settings, null, 2), "utf8");
};

const threatIntelSettingsService = {
  /**
   * Retrieves the current threat intelligence settings.
   * @returns {Promise<object>} The settings object.
   */
  async getSettings() {
    return await readSettings();
  },

  /**
   * Updates the threat intelligence settings.
   * @param {object} newSettings - The new settings to save.
   * @returns {Promise<object>} The updated settings object.
   */
  async updateSettings(newSettings) {
    const currentSettings = await readSettings();
    const updatedSettings = { ...currentSettings, ...newSettings };
    await writeSettings(updatedSettings);
    return updatedSettings;
  },
};

// This is the crucial line that makes the functions available to other files.
module.exports = threatIntelSettingsService;
