// backend/threat-intel-service.js

const fs = require("fs");
const path = require("path");
const axios = require("axios");
const blocklistService = require("./blocklist-service");

const threatFeeds = [
  { name: "Firehol Level 1", url: "https://raw.githubusercontent.com/firehol/blocklist-ipsets/master/firehol_level1.netset", docs: "https://github.com/firehol/blocklist-ipsets" },
  { name: "Spamhaus EDROP", url: "https://www.spamhaus.org/drop/edrop.txt", docs: "https://www.spamhaus.org/drop/" },
  { name: "Feodo Tracker Botnet C2", url: "https://feodotracker.abuse.ch/downloads/ipblocklist.txt", docs: "https://feodotracker.abuse.ch/" },
];

const mitreDataPath = path.join(__dirname, "enterprise-attack.json");
let mitreDataCache = null;

function loadMitreData() {
  try {
    console.log("Attempting to load MITRE ATT&CK data from disk...");
    if (!fs.existsSync(mitreDataPath)) throw new Error(`File not found at ${mitreDataPath}`);
    const rawData = fs.readFileSync(mitreDataPath, "utf8");
    console.log("File read successfully. Parsing JSON data...");
    const allObjects = JSON.parse(rawData).objects;
    console.log("JSON parsed. Processing and caching objects...");

    const relationships = allObjects.filter((obj) => obj.type === "relationship");
    const tactics = allObjects.filter((obj) => obj.type === "x-mitre-tactic" && !obj.x_mitre_deprecated);
    const techniques = allObjects.filter((obj) => obj.type === "attack-pattern" && !obj.x_mitre_deprecated);
    const mitigations = allObjects.filter((obj) => obj.type === "course-of-action" && !obj.x_mitre_deprecated);
    const groups = allObjects.filter((obj) => obj.type === "intrusion-set" && !obj.x_mitre_deprecated);
    const software = allObjects.filter((obj) => (obj.type === "malware" || obj.type === "tool") && !obj.x_mitre_deprecated);

    const mitigationMap = mitigations.reduce((map, m) => ({ ...map, [m.id]: { name: m.name, description: m.description } }), {});
    const groupMap = groups.reduce((map, g) => ({ ...map, [g.id]: { name: g.name, description: g.description } }), {});
    const softwareMap = software.reduce((map, s) => ({ ...map, [s.id]: { name: s.name, description: s.description } }), {});

    const processedTechniques = techniques.map((technique) => {
      const relatedToTechnique = relationships.filter((r) => r.target_ref === technique.id);
      const techniqueMitigations = relatedToTechnique.filter((r) => r.relationship_type === "mitigates").map((r) => mitigationMap[r.source_ref]).filter(Boolean);
      const techniqueGroups = relatedToTechnique.filter((r) => r.relationship_type === "uses").map((r) => groupMap[r.source_ref]).filter(Boolean);
      const techniqueSoftware = relatedToTechnique.filter((r) => r.relationship_type === "uses").map((r) => softwareMap[r.source_ref]).filter(Boolean);
      const techniqueTactics = technique.kill_chain_phases ? technique.kill_chain_phases.map((phase) => phase.phase_name) : [];

      // --- START: THIS IS THE ONLY LOGICAL CHANGE ---
      // We extract the human-readable ID (e.g., "T1041") from the external_references array.
      // This is the key that matches what's in our alerts.
      const externalIdObject = technique.external_references.find(ref => ref.source_name === 'mitre-attack');
      
      return {
        // We now use the correct externalId as the primary ID for lookups.
        id: externalIdObject ? externalIdObject.external_id : technique.id,
        name: technique.name,
        description: technique.description,
        tactics: techniqueTactics,
        url: externalIdObject ? externalIdObject.url : technique.external_references[0].url,
        mitigations: techniqueMitigations,
        groups: techniqueGroups,
        software: techniqueSoftware,
      };
      // --- END: THIS IS THE ONLY LOGICAL CHANGE ---
    });

    const sortedTactics = tactics.sort((a, b) => a.x_mitre_shortname.localeCompare(b.x_mitre_shortname));
    mitreDataCache = {
      tactics: sortedTactics.map((t) => ({ name: t.name, shortname: t.x_mitre_shortname })),
      techniques: processedTechniques,
    };
    console.log(`✅ MITRE ATT&CK data loaded successfully.`);
  } catch (error) {
    console.error("❌ FATAL: Could not load or parse MITRE ATT&CK data.", error);
    mitreDataCache = { tactics: [], techniques: [] };
  }
}

async function updateBlocklistFromFeeds() {
  console.log("Starting threat intelligence feed update...");
  let totalNewIps = 0;
  for (const feed of threatFeeds) {
    try {
      console.log(`Fetching IPs from ${feed.name}...`);
      const response = await axios.get(feed.url, { timeout: 10000 });
      const rawData = response.data;
      const ips = rawData.split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("#") && !line.startsWith(";"));
      let newIpsAdded = 0;
      for (const ip of ips) {
        const ipRegex = /^(?:\d{1,3}\.){3}\d{1,3}$/;
        if (ipRegex.test(ip)) {
          const result = await blocklistService.blockIP({ ip, reason: `Threat Intelligence Feed: ${feed.name}` });
          if (result) newIpsAdded++;
        }
      }
      if (newIpsAdded > 0) {
        console.log(`Added ${newIpsAdded} new IPs to blocklist from ${feed.name}.`);
        totalNewIps += newIpsAdded;
      } else {
        console.log(`No new IPs to add from ${feed.name}; list is up to date.`);
      }
    } catch (error) {
      console.error(`❌ Failed to fetch or process threat feed ${feed.name}. Error: ${error.message}`);
    }
  }
  if (totalNewIps > 0) {
    console.log(`✅ Threat intelligence update complete. Added a total of ${totalNewIps} new IPs.`);
  } else {
    console.log("Threat intelligence update complete. All feeds are synchronized.");
  }
}

const threatIntelService = {
  getAllTactics() {
    if (!mitreDataCache) loadMitreData();
    return mitreDataCache.tactics;
  },
  getTechniquesByTactic(tacticShortname) {
    if (!mitreDataCache) loadMitreData();
    return mitreDataCache.techniques.filter((t) => t.tactics.includes(tacticShortname));
  },
  getTechniqueById(techniqueId) {
    if (!mitreDataCache) loadMitreData();
    // This lookup now works because the `id` field is the correct human-readable one.
    return mitreDataCache.techniques.find((t) => t.id === techniqueId);
  },
  updateBlocklistFromFeeds,
};

loadMitreData();

module.exports = threatIntelService;
