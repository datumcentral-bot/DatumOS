import { Client } from "pg";
import { randomBytes } from "crypto";
const PID="4d02d2398e5988364b8f5b25c0be2fb3";
const c=new Client({connectionString:"postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require"});
const cuid=()=>randomBytes(16).toString("hex");
await c.connect();

const DELIV=[
 ["D-01","Project BIM Delivery Plan (BEP)","BIM","PDF","N/A","21_FINAL_HANDOVER; 05_BIM_EXECUTION_PLAN"],
 ["D-02","Source Information Register","PROJECT_MANAGEMENT","XLSX","N/A","02_SOURCE_AUDIT"],
 ["D-03","Existing Ground Model","TOPOGRAPHY","RVT/IFC","LOD 300","07_TOPOGRAPHY"],
 ["D-04","Electricity Model","ELECTRICITY","RVT/IFC","LOD 300","08_ELECTRICITY"],
 ["D-05","Gas Model","GAS","RVT/IFC","LOD 300","09_GAS"],
 ["D-06","Telecommunications Model","TELECOM","RVT/IFC","LOD 300","10_TELECOM"],
 ["D-07","Water Supply Model","WATER","RVT/IFC","LOD 300","11_WATER"],
 ["D-08","Sewage Model","SEWAGE","RVT/IFC","LOD 300","12_SEWAGE"],
 ["D-09","Federated Coordination Model","BIM","NWD/NWF","LOD 300","13_FEDERATED_MODEL"],
 ["D-10","Clash Detection Report","BIM","PDF/XLSX","N/A","15_CLASH_DETECTION"],
 ["D-11","Drawing Package","DRAWINGS","PDF","N/A","16_DRAWINGS"],
 ["D-12","QA/QC Report","QA_QC","PDF","N/A","18_QA_QC"],
 ["D-13","Final Deliverable Register","PROJECT_MANAGEMENT","XLSX","N/A","21_FINAL_HANDOVER"],
 ["D-14","As-Built Model (evidence-gated)","HANDOVER","RVT/IFC","LOD 500 only w/ evidence","21_FINAL_HANDOVER; A-06"],
];
const TIDPS=[
 ["TIDP-TOPO","Topography","TOPOGRAPHY"],["TIDP-ROAD","Roads & Flooring","ROADS"],
 ["TIDP-ELEC","Electricity","ELECTRICITY"],["TIDP-GAS","Gas","GAS"],
 ["TIDP-TELECOM","Telecom","TELECOM"],["TIDP-WATER","Water","WATER"],
 ["TIDP-SEWAGE","Sewage","SEWAGE"],["TIDP-MSE","MSE / Heritage Facade","MSE_WALLS"],
];

let midp=await c.query(`SELECT id FROM "Midp" WHERE "projectId"=$1 AND title=$2`,[PID,"HURL Master Information Delivery Plan"]);
let midpId;
if(!midp.rowCount){
  midpId=cuid();
  await c.query(`INSERT INTO "Midp" (id,"projectId",title,version,status,"createdAt","updatedAt") VALUES ($1,$2,$3,$4,$5,NOW(),NOW())`,
    [midpId,PID,"HURL Master Information Delivery Plan","1.0","DRAFT"]);
  console.log("MIDP created:",midpId);
} else { midpId=midp.rows[0].id; console.log("MIDP exists"); }

const haveD=new Set((await c.query(`SELECT title FROM "MidpDeliverable" WHERE "midpId"=$1`,[midpId])).rows.map(r=>r.title));
let dn=0;
for(const [id,title,disc,fmt,lod,src] of DELIV){
  if(!haveD.has(title)){
    await c.query(`INSERT INTO "MidpDeliverable" (id,"midpId",title,discipline,format,"lodLevel","dueDate",status,responsible,notes)
      VALUES ($1,$2,$3,$4,$5,$6,NULL,$7,$8,$9)`,
      [cuid(),midpId,title,disc,fmt,lod,"PENDING","UNASSIGNED",`Source: ${src} | Date NULL (unverified)`]);
    dn++;
  }
}
console.log("MIDP deliverables inserted:",dn);

const haveT=new Set((await c.query(`SELECT title FROM "Tidp" WHERE "projectId"=$1`,[PID])).rows.map(r=>r.title));
let tn=0;
for(const [code,title,disc] of TIDPS){
  if(!haveT.has(title)){
    const tid=cuid();
    await c.query(`INSERT INTO "Tidp" (id,"midpId","projectId",title,discipline,responsible,status,"createdAt","updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,NOW(),NOW())`,
      [tid,midpId,PID,title,disc,"UNASSIGNED","DRAFT"]);
    await c.query(`INSERT INTO "TidpItem" (id,"tidpId",title,format,"lodLevel","dueDate",status,notes)
      VALUES ($1,$2,$3,$4,$5,NULL,$6,$7)`,
      [cuid(),tid,`${disc} model deliverable`,disc==="ROADS"?"RVT/IFC":"RVT/IFC","LOD 300","PENDING",`Source: 05_BIM_EXECUTION_PLAN | Date NULL`]);
    tn++;
  }
}
console.log("TIDPs inserted:",tn);

const models=await c.query(`SELECT COUNT(*) n FROM "ModelProduction" WHERE "projectId"=$1`,[PID]);
console.log("ModelProduction records (must be 0):",models.rows[0].n);
console.log("MIDP deliverables:",(await c.query(`SELECT COUNT(*) n FROM "MidpDeliverable" WHERE "midpId"=$1`,[midpId])).rows[0].n);
console.log("TIDPs:",(await c.query(`SELECT COUNT(*) n FROM "Tidp" WHERE "projectId"=$1`,[PID])).rows[0].n);
await c.end();