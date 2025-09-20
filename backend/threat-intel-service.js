// backend/threat-intel-service.js

const fs = require("fs");
const path = require("path");

const mitreDataPath = path.join(__dirname, "enterprise-attack.json");
let mitreDataCache = null;

function loadMitreData() {
  try {
    console.log("Attempting to load MITRE ATT&CK data from disk...");
    if (!fs.existsSync(mitreDataPath)) {
      throw new Error(`File not found at ${mitreDataPath}`);
    }
    const rawData = fs.readFileSync(mitreDataPath, "utf8");
    console.log("File read successfully. Parsing JSON data (this may take a moment)...");
    const allObjects = JSON.parse(rawData).objects;
    console.log("JSON parsed. Processing and caching objects...");

    const relationships = allObjects.filter((obj) => obj.type === "relationship");
    const tactics = allObjects.filter(
      (obj) => obj.type === "x-mitre-tactic" && !obj.x_mitre_deprecated
    );
    const techniques = allObjects.filter(
      (obj) => obj.type === "attack-pattern" && !obj.x_mitre_deprecated
    );
    const mitigations = allObjects.filter(
      (obj) => obj.type === "course-of-action" && !obj.x_mitre_deprecated
    );
    const groups = allObjects.filter(
      (obj) => obj.type === "intrusion-set" && !obj.x_mitre_deprecated
    );
    const software = allObjects.filter(
      (obj) => (obj.type === "malware" || obj.type === "tool") && !obj.x_mitre_deprecated
    );

    const mitigationMap = mitigations.reduce((map, m) => {
      map[m.id] = { name: m.name, description: m.description };
      return map;
    }, {});
    const groupMap = groups.reduce((map, g) => {
      map[g.id] = { name: g.name, description: g.description };
      return map;
    }, {});
    const softwareMap = software.reduce((map, s) => {
      map[s.id] = { name: s.name, description: s.description };
      return map;
    }, {});

    const processedTechniques = techniques.map((technique) => {
      const techniqueTactics = technique.kill_chain_phases
        ? technique.kill_chain_phases.map((phase) => phase.phase_name)
        : [];

      const relatedToTechnique = relationships.filter((r) => r.target_ref === technique.id);

      const techniqueMitigations = relatedToTechnique
        .filter((r) => r.relationship_type === "mitigates")
        .map((r) => mitigationMap[r.source_ref])
        .filter(Boolean);

      const techniqueGroups = relatedToTechnique
        .filter((r) => r.relationship_type === "uses")
        .map((r) => groupMap[r.source_ref])
        .filter(Boolean);

      const techniqueSoftware = relatedToTechnique
        .filter((r) => r.relationship_type === "uses")
        .map((r) => softwareMap[r.source_ref])
        .filter(Boolean);

      return {
        id: technique.id,
        name: technique.name,
        description: technique.description,
        tactics: techniqueTactics,
        url: technique.external_references[0].url,
        mitigations: techniqueMitigations,
        groups: techniqueGroups,
        software: techniqueSoftware,
      };
    });

    const sortedTactics = tactics.sort((a, b) =>
      a.x_mitre_shortname.localeCompare(b.x_mitre_shortname)
    );

    mitreDataCache = {
      tactics: sortedTactics.map((t) => ({ name: t.name, shortname: t.x_mitre_shortname })),
      techniques: processedTechniques,
    };

    console.log(
      `✅ MITRE ATT&CK data loaded successfully. Cached: ${mitreDataCache.tactics.length} tactics, ${processedTechniques.length} techniques, ${groups.length} groups, and ${software.length} software entries.`
    );
  } catch (error) {
    console.error("❌❌❌ FATAL: Could not load or parse MITRE ATT&CK data. The Threat Library feature will NOT work. ❌❌❌");
    console.error(error);
    mitreDataCache = { tactics: [], techniques: [] };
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
    return mitreDataCache.techniques.find((t) => t.id === techniqueId);
  },
};

loadMitreData();

module.exports = threatIntelService;
