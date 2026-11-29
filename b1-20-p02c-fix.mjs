import { Client } from "pg";
import { randomBytes } from "crypto";
const PID="4d02d2398e5988364b8f5b25c0be2fb3", CID="50163065c6957a22f737ded0746ae65c";
const c=new Client({connectionString:"postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require"});
const cuid=()=>randomBytes(16).toString("hex");
await c.connect();

const OLD="DSEC-HURL-BIM-2026-001", NEW="DSEC-HURL-BIM-2026-001-R03";
const SRC="OWNER_PROVIDED_CHAT (not a file in source folder; unverified)";
const PAY=[["Advance on Award and Mobilisation",30,180000],["Initial Model Submission / ~50% Progress",40,240000],["Final Coordination and Digital Handover",30,180000]];
const payTxt=PAY.map(p=>`${p[0]} — ${p[1]}% — PKR ${p[2].toLocaleString()}`).join("\n");
const notes=`SOURCE: ${SRC}\nSTATUS: PROPOSED — NOT approved, NOT submitted, NOT accepted, NOT invoiced, NOT paid.\n\nFINAL QUOTATION: PKR 600,000 (owner-confirmed; supersedes PKR 1,500,000 Rev.02).\n\nLINE ITEMS: superseded — revised allocation PENDING owner evidence (amounts NULL).\n\nPAYMENT MILESTONES (30/40/30 confirmed by owner):\n${payTxt}\n\nTAX: excluded; treatment to be confirmed.\nVALIDITY: 30 calendar days from approved issue date.`;

// 1. Supersede old
await c.query(`UPDATE "Proposal" SET status='SUPERSEDED', "updatedAt"=NOW() WHERE "proposalNo"=$1`,[OLD]);
await c.query(`UPDATE "Quotation" SET status='SUPERSEDED', "updatedAt"=NOW() WHERE "quoteNo"=$1`,[OLD]);
console.log("old Rev.02 marked SUPERSEDED");

// 2. New Rev.03 proposal
let p=await c.query(`SELECT id FROM "Proposal" WHERE "proposalNo"=$1`,[NEW]);
if(!p.rowCount){
  await c.query(`INSERT INTO "Proposal" (id,"proposalNo",title,scope,value,currency,status,revision,notes,"clientId","projectId","createdAt","updatedAt")
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW(),NOW())`,
    [cuid(),NEW,"HURL — Infrastructure BIM Modelling & Coordination Services","Infrastructure BIM — 0.45 km² (PENDING survey verification); Zones A/B/C; 5 utilities + stormwater(confirm)",600000,"PKR","DRAFT",3,notes,CID,PID]);
  console.log("Rev.03 Proposal created (PKR 600,000)");
} else console.log("Rev.03 exists");

// 3. New quotation
let q=await c.query(`SELECT id FROM "Quotation" WHERE "quoteNo"=$1`,[NEW]);
if(!q.rowCount){
  await c.query(`INSERT INTO "Quotation" (id,"quoteNo",title,description,total,currency,status,"notes","clientId","projectId","createdAt","updatedAt")
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW(),NOW())`,
    [cuid(),NEW,"HURL Infrastructure BIM — Rev.03 (PKR 600,000)",notes,600000,"PKR","DRAFT",notes,CID,PID]);
  console.log("Rev.03 Quotation created (PKR 600,000)");
} else console.log("Rev.03 quotation exists");

console.log("\n=== FINAL STATE ===");
for (const r of (await c.query(`SELECT "proposalNo",value,currency,status,revision FROM "Proposal" WHERE "proposalNo" LIKE 'DSEC-HURL%' ORDER BY revision`)).rows) console.log("Proposal", JSON.stringify(r));
for (const r of (await c.query(`SELECT "quoteNo",total,currency,status FROM "Quotation" WHERE "quoteNo" LIKE 'DSEC-HURL%' ORDER BY "quoteNo"`)).rows) console.log("Quotation", JSON.stringify(r));
const inv=await c.query(`SELECT COUNT(*) n FROM "Invoice" WHERE "projectId"=$1`,[PID]);
console.log("Invoices:", inv.rows[0].n);
await c.end();