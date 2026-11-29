import { Client } from "pg";
import { randomBytes } from "crypto";
const PID="4d02d2398e5988364b8f5b25c0be2fb3", CID="50163065c6957a22f737ded0746ae65c";
const c=new Client({connectionString:"postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require"});
const cuid=()=>randomBytes(16).toString("hex");
await c.connect();

const QUOTE_NO="DSEC-HURL-BIM-2026-001";
const LINES=[
 ["01","Project Review, BIM Setup and BEP",120000],
 ["02","Topographical / Terrain BIM Model",160000],
 ["03","Existing and Proposed Utility BIM Modelling",500000],
 ["04","Revit Model Integration and Zone Organisation",140000],
 ["05","BIM Coordination and Clash Detection",190000],
 ["06","BIM Documentation Package",150000],
 ["07","Model Updates and Two Review Cycles",100000],
 ["08","QA/QC, Final Validation and Handover",90000],
 ["09","Project Management and Reporting",50000],
];
const PAY=[["Advance on Award and Mobilisation",30,450000],["Initial Model Submission / ~50% Progress",40,600000],["Final Coordination and Digital Handover",30,450000]];
const SRC="OWNER_PROVIDED_CHAT (not a file in source folder; unverified)";

const lineTxt = LINES.map(l=>`${l[0]}. ${l[1]} — PKR ${l[2].toLocaleString()}`).join("\n");
const payTxt = PAY.map(p=>`${p[0]} — ${p[1]}% — PKR ${p[2].toLocaleString()}`).join("\n");
const notes = `SOURCE: ${SRC}\nSTATUS: PROPOSED — NOT approved, NOT submitted, NOT accepted, NOT invoiced, NOT paid.\n\nLINE ITEMS:\n${lineTxt}\n\nPAYMENT MILESTONES:\n${payTxt}\n\nTAX: excluded from base fee; applicable tax treatment to be confirmed.\nVALIDITY: 30 calendar days from approved issue date.\nISSUE DATE: 2026-11-27 (proposed, pending approval).`;

// Proposal (Rev 2)
let prop = await c.query(`SELECT id FROM "Proposal" WHERE "proposalNo"=$1`,[QUOTE_NO]);
if (!prop.rowCount) {
  const id=cuid();
  await c.query(`INSERT INTO "Proposal" (id,"proposalNo",title,scope,value,currency,status,revision,notes,"clientId","projectId","createdAt","updatedAt")
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW(),NOW())`,
    [id,QUOTE_NO,"HURL — Infrastructure BIM Modelling & Coordination Services","Infrastructure BIM — 0.45 km² (PENDING survey verification); Zones A/B/C; 5 utilities + stormwater(confirm)",1500000,"PKR","DRAFT",2,notes,CID,PID]);
  console.log("Proposal created:", id);
} else console.log("Proposal exists");

// Quotation
let q = await c.query(`SELECT id FROM "Quotation" WHERE "quoteNo"=$1`,[QUOTE_NO]);
if (!q.rowCount) {
  const id=cuid();
  await c.query(`INSERT INTO "Quotation" (id,"quoteNo",title,description,total,currency,status,"validUntil","issuedAt","notes","clientId","projectId","createdAt","updatedAt")
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW(),NOW())`,
    [id,QUOTE_NO,"HURL Infrastructure BIM — Rev.02",notes,1500000,"PKR","DRAFT",null,null,notes,CID,PID]);
  console.log("Quotation created:", id);
} else console.log("Quotation exists");

const p = await c.query(`SELECT "proposalNo",value,currency,status,revision FROM "Proposal" WHERE "proposalNo"=$1`,[QUOTE_NO]);
const qq = await c.query(`SELECT "quoteNo",total,currency,status FROM "Quotation" WHERE "quoteNo"=$1`,[QUOTE_NO]);
console.log("Proposal:", JSON.stringify(p.rows[0]));
console.log("Quotation:", JSON.stringify(qq.rows[0]));
const inv = await c.query(`SELECT COUNT(*) n FROM "Invoice" WHERE "projectId"=$1`,[PID]);
console.log("Invoices (must be 0):", inv.rows[0].n);
await c.end();