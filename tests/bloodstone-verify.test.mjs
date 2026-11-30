import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { BloodstoneRoller } from "../module/dice/roller.mjs";
import { BLOODSTONE } from "../module/config.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");

function flattenKeys(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, full));
    } else {
      keys.push(full);
    }
  }
  return keys;
}

async function listFiles(dir, ext) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      out.push(...(await listFiles(full, ext)));
    } else if (!ext || full.endsWith(ext)) {
      out.push(full);
    }
  }
  return out;
}

test("BloodstoneRoller.evaluatePool handles all FitD outcomes and zeroMode", () => {
  assert.deepEqual(BloodstoneRoller.evaluatePool([1, 3, 2], false), {
    outcome: "fail",
    effectiveDie: 3,
    zeroMode: false,
  });
  assert.deepEqual(BloodstoneRoller.evaluatePool([2, 4, 5], false), {
    outcome: "partial_success",
    effectiveDie: 5,
    zeroMode: false,
  });
  assert.deepEqual(BloodstoneRoller.evaluatePool([1, 6, 4], false), {
    outcome: "success",
    effectiveDie: 6,
    zeroMode: false,
  });
  assert.deepEqual(BloodstoneRoller.evaluatePool([6, 2, 6], false), {
    outcome: "critical",
    effectiveDie: 6,
    zeroMode: false,
  });

  // Zero-dice mode: take lowest, never critical
  assert.deepEqual(BloodstoneRoller.evaluatePool([6, 2], true), {
    outcome: "fail",
    effectiveDie: 2,
    zeroMode: true,
  });
  assert.deepEqual(BloodstoneRoller.evaluatePool([5, 4], true), {
    outcome: "partial_success",
    effectiveDie: 4,
    zeroMode: true,
  });
  assert.deepEqual(BloodstoneRoller.evaluatePool([6, 6], true), {
    outcome: "success",
    effectiveDie: 6,
    zeroMode: true,
  });
});

test("BloodstoneRoller.evaluateResistance maps tiers accurately", () => {
  assert.equal(BloodstoneRoller.evaluateResistance([6, 6], false).resistanceTier, "perfecto");
  assert.equal(BloodstoneRoller.evaluateResistance([6, 3], false).resistanceTier, "bien");
  assert.equal(BloodstoneRoller.evaluateResistance([4, 1], false).resistanceTier, "casi");
  assert.equal(BloodstoneRoller.evaluateResistance([3, 2], false).resistanceTier, "mal");
  assert.equal(BloodstoneRoller.evaluateResistance([6, 2], true).resistanceTier, "mal");
});

test("BloodstoneRoller.evaluateFirearm evaluates thresholds correctly", () => {
  assert.equal(BloodstoneRoller.evaluateFirearm([3, 4], 4, false).success, true);
  assert.equal(BloodstoneRoller.evaluateFirearm([3, 3], 4, false).success, false);
  assert.equal(BloodstoneRoller.evaluateFirearm([5, 2], 6, false).success, false);
  assert.equal(BloodstoneRoller.evaluateFirearm([6, 1], 6, false).success, true);
  assert.equal(BloodstoneRoller.evaluateFirearm([6, 3], 4, true).success, false);
});

test("BloodstoneRoller.evaluateReload caps recovered bullets at highest die (1-6)", () => {
  assert.equal(BloodstoneRoller.evaluateReload([6, 6], false).bulletsRecovered, 6);
  assert.equal(BloodstoneRoller.evaluateReload([2, 5, 3], false).bulletsRecovered, 5);
  assert.equal(BloodstoneRoller.evaluateReload([6, 2], true).bulletsRecovered, 2);
});

test("system.json manifest, paths, assets, and templates are all valid", async () => {
  const manifest = JSON.parse(await fs.readFile(path.join(ROOT, "system.json"), "utf8"));
  assert.equal(manifest.id, "bloodstone");
  assert.equal(manifest.compatibility.verified, "14");

  for (const rel of [...manifest.esmodules, ...manifest.styles, ...manifest.languages.map((l) => l.path)]) {
    await fs.access(path.join(ROOT, rel));
  }

  for (const iconPath of Object.values(BLOODSTONE.DEFAULT_ICONS)) {
    const rel = iconPath.replace(/^systems\/bloodstone\//, "");
    await fs.access(path.join(ROOT, rel));
  }

  // Verify every template path referenced in code exists
  const jsFiles = await listFiles(path.join(ROOT, "module"), ".mjs");
  const templateRegex = /systems\/bloodstone\/(templates\/[^"'`\s]+\.hbs)/g;
  const checkedTemplates = new Set();
  for (const file of jsFiles) {
    const src = await fs.readFile(file, "utf8");
    for (const match of src.matchAll(templateRegex)) {
      const rel = match[1];
      checkedTemplates.add(rel);
      await fs.access(path.join(ROOT, rel));
    }
  }
  assert.ok(checkedTemplates.size >= 18, `Expected >= 18 templates, found ${checkedTemplates.size}`);
});

test("Spanish and English localization files match and cover all referenced keys", async () => {
  const es = JSON.parse(await fs.readFile(path.join(ROOT, "lang", "es.json"), "utf8"));
  const en = JSON.parse(await fs.readFile(path.join(ROOT, "lang", "en.json"), "utf8"));
  const esKeys = new Set(flattenKeys(es));
  const enKeys = new Set(flattenKeys(en));

  for (const k of esKeys) {
    assert.ok(enKeys.has(k), `Missing English key: ${k}`);
  }
  for (const k of enKeys) {
    assert.ok(esKeys.has(k), `Missing Spanish key: ${k}`);
  }

  const allFiles = [
    ...(await listFiles(path.join(ROOT, "templates"), ".hbs")),
    ...(await listFiles(path.join(ROOT, "module"), ".mjs")),
  ];
  const keyRegex = /["'](BLOODSTONE\.[A-Za-z0-9_.]+)["']/g;
  for (const file of allFiles) {
    const content = await fs.readFile(file, "utf8");
    for (const match of content.matchAll(keyRegex)) {
      const key = match[1];
      // Ignore dynamic prefixes ending in dot
      if (key.endsWith(".")) continue;
      assert.ok(esKeys.has(key), `Missing i18n key ${key} referenced in ${path.relative(ROOT, file)}`);
    }
  }
});

test("Handlebars templates have balanced block helpers", async () => {
  const hbsFiles = await listFiles(path.join(ROOT, "templates"), ".hbs");
  for (const file of hbsFiles) {
    const content = await fs.readFile(file, "utf8");
    for (const helper of ["if", "each", "unless"]) {
      const opens = (content.match(new RegExp(`\\{\\{#${helper}\\b`, "g")) ?? []).length;
      const closes = (content.match(new RegExp(`\\{\\{/${helper}\\}\\}`, "g")) ?? []).length;
      assert.equal(opens, closes, `Unbalanced {{#${helper}}} in ${path.relative(ROOT, file)}`);
    }
  }
});

test("All 6 compiled LevelDB compendiums open cleanly and match JSON sources", async () => {
  const FOUNDRY_CLASSIC_LEVEL =
    "C:/Program Files/Foundry Virtual Tabletop/resources/app/node_modules/classic-level/index.js";
  const { ClassicLevel } = await import(pathToFileURL(FOUNDRY_CLASSIC_LEVEL).href);

  const manifest = JSON.parse(await fs.readFile(path.join(ROOT, "system.json"), "utf8"));
  const validTypes = new Set(Object.keys(manifest.documentTypes.Item));

  for (const pack of manifest.packs) {
    const srcEntries = JSON.parse(
      await fs.readFile(path.join(ROOT, "src", "packs", `${pack.name}.json`), "utf8")
    );
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), `bs-pack-${pack.name}-`));
    try {
      const packFiles = await fs.readdir(path.join(ROOT, pack.path));
      for (const file of packFiles) {
        if (file === "LOCK" || file === "LOG" || file === "LOG.old") continue;
        const srcFile = path.join(ROOT, pack.path, file);
        const stat = await fs.stat(srcFile);
        if (stat.isFile()) {
          await fs.copyFile(srcFile, path.join(tmpDir, file));
        }
      }

      const db = new ClassicLevel(tmpDir, {
        keyEncoding: "utf8",
        valueEncoding: "json",
        readOnly: true,
      });
      const docs = [];
      try {
        for await (const [k, v] of db.iterator()) {
          assert.ok(k.startsWith("!items!"), `Invalid key ${k} in pack ${pack.name}`);
          assert.equal(v._id.length, 16, `Expected 16-char _id for ${v.name}`);
          assert.ok(validTypes.has(v.type), `Invalid item type ${v.type}`);
          const relIcon = v.img.replace(/^systems\/bloodstone\//, "");
          await fs.access(path.join(ROOT, relIcon));
          docs.push(v);
        }
      } finally {
        await db.close();
      }
      assert.equal(docs.length, srcEntries.length, `Pack ${pack.name} count mismatch`);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  }
});
