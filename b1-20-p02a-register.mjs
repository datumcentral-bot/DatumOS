import { Client } from "pg";
import { readFileSync } from "fs";
import { randomBytes } from "crypto";

const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";
const MANIFEST = "E:\\0001-SUPRE-DATUMBIMOS-UPDATED-26NOVE2026\\21_PROJECTS\\PROJECT HURL\\DATUM_INTEGRATION_AUDIT\\HURL_FILE_HASH_MANIFEST.csv";
const c = new Client({ connectionString: "postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require" });

function cuid(){ return randomBytes(16).toString("hex"); }

function disciplineOf(p){
  const u = p.toUpperCase();
  if (u.includes("08_ELECTRICITY")) return "ELECTRICITY";
  if (u.includes("09_GAS")) return "GAS";
  if (u.includes("10_TELECOM")) return "TELECOM";
  if (u.includes("11_WATER")) return "WATER";
  if (u.includes("12_SEWAGE")) return "SEWAGE";
  if (u.includes("07_TOPOGRAPHY")) return "TOPOGRAPHY";
  if (u.includes("ROAD")) return "ROADS";
  if (u.includes("27_HERITAGE")) return "MSE_WALLS";
  if (u.includes("16_DRAWINGS")) return "DRAWINGS";
  if (u.includes("18_QA_QC")) return "QA_QC";
  if (u.includes("21_FINAL_HANDOVER")) return "HANDOVER";
  if (u.includes("00_PROJECT_ADMIN")) return "PROJECT_MANAGEMENT";
  if (u.includes("05_BIM_EXECUTION")) return "BIM";
  if (u.includes("INCOMMING")) return "SOURCE_DATA";
  return "GENERAL";
}
function docTypeOf(ext){
  const e = ext.toLowerCase();
  if (e === ".dwg") return "DRAWING";
  if (e === ".xlsx" || e === ".csv") return "SCHEDULE";
  if (e === ".md") return "DOCUMENT";
  if (e === ".py") return "SCRIPT";
  if (e === ".json") return "DATA";
  if (e === ".rar") return "ARCHIVE";
  return "OTHER";
}

function parseLine(line){
  const out=[]; let cur="", q=false;
  for (let i=0;i<line.length;i++){
    const ch=line[i];
    if (q) { if (ch === '"') { if (line[i+1] === '"') { cur+='"'; i++; } else q=false; } else cur+=ch; }
    else { if (ch === '"') q=true; else if (ch === ',') { out.push(cur); cur=""; } else cur+=ch; }
  }
  out.push(cur);
  return out;
}

await c.connect();
const csv = readFileSync(MANIFEST, "utf8").split(/\r?\n/).filter(Boolean);
const header = parseLine(csv[0]);
const idx = Object.fromEntries(header.map((h,i)=>[h.replace(/^"|"$/g,""), i]));
console.log("manifest rows:", csv.length - 1);

const existing = await c.query(`SELECT "fileName", folder FROM "Document" WHERE "projectId"=$1`, [HURL_PID]);
const seen = new Set(existing.rows.map(r => `${r.fileName}|${r.folder||""}`));
console.log("already registered:", seen.size);

let inserted = 0, skipped = 0;
for (let i = 1; i < csv.length; i++) {
  const cols = parseLine(csv[i]);
  const rel = cols[idx.RelPath]||"";
  const size = parseInt(cols[idx.SizeBytes]||"0",10) || 0;
  const ext = cols[idx.Ext]||"";
  const parts = rel.split("\\");
  const fileName = parts.pop();
  const folder = parts.join("/");
  const key = `${fileName}|${folder}`;
  if (seen.has(key)) { skipped++; continue; }
  await c.query(
    `INSERT INTO "Document" (id,"projectId","fileName","projectCode",discipline,zone,"docType",revision,status,"cdeState",suitability,folder,"clientVisible","fileSizeKb","uploadedBy")
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
    [cuid(), HURL_PID, fileName, "HURL-001", disciplineOf(rel), "UNVERIFIED",
     docTypeOf(ext), "P01", "WIP", "S0", "S0", folder, false,
     Math.max(1, Math.round(size/1024)), "SYSTEM"]
  );
  inserted++;
}
console.log(`inserted=${inserted} skipped=${skipped}`);
const total = await c.query(`SELECT COUNT(*) n FROM "Document" WHERE "projectId"=$1`, [HURL_PID]);
console.log("HURL documents now:", total.rows[0].n);
await c.end();