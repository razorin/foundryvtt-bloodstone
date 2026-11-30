import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const FOUNDRY_CLASSIC_LEVEL =
  "C:/Program Files/Foundry Virtual Tabletop/resources/app/node_modules/classic-level/index.js";

const { ClassicLevel } = await import(pathToFileURL(FOUNDRY_CLASSIC_LEVEL).href);

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC_DIR = path.join(ROOT, "src", "packs");
const OUT_DIR = path.join(ROOT, "packs");

const PACKS = [
  "origenes",
  "recuerdos",
  "atuendos",
  "armas-con-truco",
  "armas-de-fuego",
  "bandolera",
];

function buildFoundryDocument(entry, index) {
  return {
    _id: entry._id,
    name: entry.name,
    type: entry.type,
    img: entry.img,
    system: entry.system,
    effects: [],
    folder: null,
    sort: (index + 1) * 100000,
    ownership: { default: 0 },
    flags: {},
    _stats: {
      systemId: "bloodstone",
      systemVersion: "1.0.0",
      coreVersion: "14.350",
      createdTime: Date.now(),
      modifiedTime: Date.now(),
      lastModifiedBy: "bloodstoneBuild0",
    },
  };
}

for (const packName of PACKS) {
  const jsonPath = path.join(SRC_DIR, `${packName}.json`);
  const packOutDir = path.join(OUT_DIR, packName);

  const raw = await fs.readFile(jsonPath, "utf8");
  const entries = JSON.parse(raw);

  await fs.rm(packOutDir, { recursive: true, force: true });
  await fs.mkdir(packOutDir, { recursive: true });

  const db = new ClassicLevel(packOutDir, {
    keyEncoding: "utf8",
    valueEncoding: "json",
  });

  try {
    const batch = db.batch();
    entries.forEach((entry, idx) => {
      const doc = buildFoundryDocument(entry, idx);
      batch.put(`!items!${doc._id}`, doc);
    });
    await batch.write();
    console.log(`Compilado pack "${packName}": ${entries.length} items`);
  } finally {
    await db.close();
  }
}
