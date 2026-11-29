import { Client } from "pg";
import { randomBytes } from "crypto";
const PID="4d02d2398e5988364b8f5b25c0be2fb3";
const c=new Client({connectionString:"postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require"});
const cuid=()=>randomBytes(16).toString("hex");
await c.connect();

// Handover register (from MIDP D-01..D-14) — all REQUIRED/PREPARATION, none accepted
const HAND=[
 ["D-01","Project BIM Delivery Plan (BEP)","BIM","PDF","21_FINAL_HANDOVER"],
 ["D-02","Source Information Register","PROJECT_MANAGEMENT","XLSX","02_SOURCE_AUDIT"],
 ["D-03","Existing Ground Model","TOPOGRAPHY","RVT/IFC","07_TOPOGRAPHY"],
 ["D-04","Electricity Model","ELECTRICITY","RVT/IFC","08_ELECTRICITY"],
 ["D-05","Gas Model","GAS","RVT/IFC","09_GAS"],
 ["D-06","Telecommunications Model","TELECOM","RVT/IFC","10_TELECOM"],
 ["D-07","Water Supply Model","WATER","RVT/IFC","11_WATER"],
 ["D-08","Sewage Model","SEWAGE","RVT/IFC","12_SEWAGE"],
 ["D-09","Federated Coordination Model","BIM","NWD/NWF","13_FEDERATED_MODEL"],
 ["D-10","Clash Detection Report","BIM","PDF/XLSX","15_CLASH_DETECTION"],
 ["D-11","Drawing Package","DRAWINGS","PDF","16_DRAWINGS"],
 ["D-12","QA/QC Report","QA_QC","PDF","18_QA_QC"],
 ["D-13","Final Deliverable Register","PROJECT_MANAGEMENT","XLSX","21_FINAL_HANDOVER"],
 ["D-14","As-Built Model (A-06 gated)","HANDOVER","RVT/IFC","21_FINAL_HANDOVER; A-06"],
];

const have=new Set((await c.query(`SELECT title FROM "Deliverable" WHERE "projectId"=$1`,[PID])).rows.map(r=>r.title));
let hn=0;
for(const [ref,title,disc,fmt,src] of HAND){
  const t=`[${ref}] ${title}`;
  if(!have.has(t)){
    const status = ref==="D-14" ? "AWAITING_CONSTRUCTION_EVIDENCE" : "PREPARATION";
    await c.query(`INSERT INTO "Deliverable" (id,"projectId",title,description,"dueDate",status,discipline,format,"createdAt")
      VALUES ($1,$2,$3,$4,NULL,$5,$6,$7,NOW())`,
      [cuid(),PID,t,`Handover item ${ref}. Source: ${src}. A-06 gate applies to as-built. No client acceptance.`,status,disc,fmt]);
    hn++;
  }
}
console.log("handover deliverables inserted:",hn);

// As-Built register (separate, A-06 gated) — 1 record, blocked
const asBuiltTitle="[AB-01] As-Built Verification (A-06 GATED)";
if(!have.has(asBuiltTitle)){
  await c.query(`INSERT INTO "Deliverable" (id,"projectId",title,description,"dueDate",status,discipline,format,"createdAt")
    VALUES ($1,$2,$3,$4,NULL,$5,$6,$7,NOW())`,
    [cuid(),PID,asBuiltTitle,"BLOCKED: A-06 exclusion — no field verification in scope. Requires verified survey/as-built evidence. Source: PROJECT_SCOPE_AND_ASSUMPTIONS.md A-06.","AWAITING_CONSTRUCTION_EVIDENCE","HANDOVER","RVT/IFC"]);
  console.log("as-built record inserted (BLOCKED)");
} else console.log("as-built exists");

const tot=await c.query(`SELECT COUNT(*) n FROM "Deliverable" WHERE "projectId"=$1`,[PID]);
const byS=await c.query(`SELECT status,COUNT(*) n FROM "Deliverable" WHERE "projectId"=$1 GROUP BY status`,[PID]);
console.log("deliverables:",tot.rows[0].n);
console.log("by status:",byS.rows.map(r=>`${r.status}=${r.n}`).join(", "));
await c.end();