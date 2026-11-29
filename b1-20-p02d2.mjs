import { Client } from "pg";
import { randomBytes } from "crypto";
const PID="4d02d2398e5988364b8f5b25c0be2fb3";
const c=new Client({connectionString:"postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require"});
const cuid=()=>randomBytes(16).toString("hex");
await c.connect();

const EIR_SECTIONS=[
 ["01","Project boundary & georeferenced extents","AWAITING_CLIENT_INPUT","Approved boundary polygon / georeferenced drawing defining 0.45 km² modelling extents. Source: PROJECT_SCOPE_AND_ASSUMPTIONS A-01 (area not yet measured)."],
 ["02","Coordinate system & datum","AWAITING_CLIENT_INPUT","Project coordinate reference system, projection and vertical datum. Source: A-03 (unknown, to be provided by client)."],
 ["03","Units & measurement standard","AWAITING_CLIENT_INPUT","Confirm survey units (FEET per filename) vs metric; fix one project unit policy. Source: A-02 (unverified); UNITS_AND_COORDINATE_CHECK_PROCEDURE.md."],
 ["04","Existing utility source drawings","SOURCE_VERIFIED","Package B existing utility DWGs present: Existing Gas Line - B.dwg, Existing HT Lines - B.dwg, Existing LT Lines - B.dwg. Source: 001- INCOMMING."],
 ["05","Proposed utility design drawings","SOURCE_VERIFIED","Package B proposed utility layouts (Final Pkg-B). Source: 001- INCOMMING / Final Pkg-B."],
 ["06","Topographic survey information","SOURCE_VERIFIED","FINAL SURVEY UPDATED IN FEET-2026-01.dwg present (units unverified). Source: 001- INCOMMING."],
 ["07","LOD / LOI requirements","PROPOSED","Infrastructure LOD 300 target matrix; element-based, not blanket. Source: LOD_LOI_MATRIX.xlsx; A-05."],
 ["08","Utility clearance criteria","AWAITING_CLIENT_INPUT","Clearance criteria required for clash beyond geometric screening. Source: A-08."],
 ["09","Deliverable formats & acceptance","PROPOSED","Native RVT + IFC + PDF + XLSX registers; acceptance per QA/QC plan. Source: 18_QA_QC; 21_FINAL_HANDOVER."],
 ["10","Stormwater network confirmation","AWAITING_CLIENT_INPUT","Confirm stormwater as 6th network (present in source). Source: A-04."],
];
const BEP_SECTIONS=[
 ["01","Project Information","PROPOSED","HURL-001, PMU-HURL, 0.45 km² (unverified), Zones A/B/C."],
 ["02","BIM Objectives","SOURCE_VERIFIED","Coordinated QA-controlled infrastructure BIM from client source, no fabricated data. Source: PROJECT_MASTER_PLAN §1."],
 ["03","BIM Uses","SOURCE_VERIFIED","Existing conditions, design authoring, 3D coordination, clash, documentation, handover. Source: MASTER plan §1-2."],
 ["04","Scope & Exclusions","SOURCE_VERIFIED","In: topo, roads, 5 utilities+stormwater, federation, clash, docs, QA, handover. Out: design/calcs, field survey. Source: §2."],
 ["05","Project Team & Roles","PROPOSED","Solo BIM executor model; roles to be confirmed. Source: MASTER plan (execution model)."],
 ["06","Responsibility Matrix","PROPOSED","To be confirmed with PMU-HURL."],
 ["07","Software & Versions","SOURCE_VERIFIED","Revit 2024, Navisworks Exporters 2024; AutoCAD/Civil3D/Navisworks Manage required (licence TBC). Source: §5."],
 ["08","Model Breakdown Structure","SOURCE_VERIFIED","Per BIM_MODEL_BREAKDOWN_STRUCTURE.md."],
 ["09","Coordinate & Reference System","AWAITING_CLIENT_INPUT","Shared coordinates from survey; base point TBC. Source: PROJECT_COORDINATE_STRATEGY.md; A-03."],
 ["10","Units & Measurement","AWAITING_CLIENT_INPUT","FEET vs metric unresolved. Source: A-02."],
 ["11","Naming Conventions","SOURCE_VERIFIED","FILE_NAMING_STANDARD.md; MODEL_NAMING_STANDARD.md; NAMING_CONVENTION.md."],
 ["12","Worksharing Strategy","PROPOSED","Single-executor; worksets TBC."],
 ["13","Model Federation","SOURCE_VERIFIED","Navisworks federation. Source: §6."],
 ["14","Information Exchange","PROPOSED","IFC/RVT/NWC per exchange; TBC."],
 ["15","Coordination Procedures","SOURCE_VERIFIED","Geometric screening until clearance criteria supplied. Source: §6; A-08."],
 ["16","Clash Detection Procedures","SOURCE_VERIFIED","Geometric clash only; Navisworks Manage licence TBC. Source: §6; A-07."],
 ["17","QA/QC","SOURCE_VERIFIED","Per 18_QA_QC plan and check matrix."],
 ["18","Common Data Environment","PROPOSED","CDE structure TBC; source register exists."],
 ["19","Information Security","PROPOSED","To be defined."],
 ["20","Model Review","SOURCE_VERIFIED","QA gates per 18_QA_QC."],
 ["21","LOD & LOI Requirements","SOURCE_VERIFIED","LOD 300 target; element-based. Source: LOD_LOI_MATRIX.xlsx."],
 ["22","Drawing & Documentation","SOURCE_VERIFIED","Per 16_DRAWINGS; 17_SCHEDULES."],
 ["23","Delivery & Handover","SOURCE_VERIFIED","Per 21_FINAL_HANDOVER; FINAL_HANDOVER_CHECKLIST.xlsx."],
 ["24","Acceptance Criteria","SOURCE_VERIFIED","QA checklist passed + client sign-off. Source: PROJECT_SCOPE §Acceptance."],
 ["25","Change Management","PROPOSED","Revision management procedure exists; TBC."],
];

// EIR
let eir=await c.query(`SELECT id FROM "Eir" WHERE "projectId"=$1 AND title=$2`,[PID,"HURL Employer Information Requirements"]);
let eirId;
if(!eir.rowCount){
  eirId=cuid();
  await c.query(`INSERT INTO "Eir" (id,"projectId",title,version,status,purpose,scope,requirements,deliverables,standards,"createdAt","updatedAt")
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW(),NOW())`,
    [eirId,PID,"HURL Employer Information Requirements","1.0","DRAFT",
     "Define information PMU-HURL requires from the BIM supplier.",
     "Infrastructure BIM — 0.45 km² (unverified), Zones A/B/C.",
     "See EirSection records (10).","RVT/IFC/PDF/XLSX per 21_FINAL_HANDOVER.","ISO 19650 principles (alignment only; not certified)"]);
  console.log("EIR created:",eirId);
} else { eirId=eir.rows[0].id; console.log("EIR exists"); }
const haveSec=new Set((await c.query(`SELECT title FROM "EirSection" WHERE "eirId"=$1`,[eirId])).rows.map(r=>r.title));
let s=0;
for(const [no,title,status,content] of EIR_SECTIONS){
  if(!haveSec.has(title)){ await c.query(`INSERT INTO "EirSection" (id,"eirId","sectionNo",title,content,status,"orderIndex") VALUES ($1,$2,$3,$4,$5,$6,$7)`,[cuid(),eirId,no,title,content,status,parseInt(no)]); s++; }
}
console.log("EIR sections inserted:",s);

// BEP
let bep=await c.query(`SELECT id FROM "Bep" WHERE "projectId"=$1 AND title=$2`,[PID,"HURL BIM Execution Plan"]);
let bepId;
if(!bep.rowCount){
  bepId=cuid();
  await c.query(`INSERT INTO "Bep" (id,"projectId",title,version,status,"projectInfo",objectives,standards,software,coordination,"qualityPlan","deliveryPlan","createdAt","updatedAt")
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW(),NOW())`,
    [bepId,PID,"HURL BIM Execution Plan","1.0","DRAFT",
     "HURL-001 | PMU-HURL | 0.45 km² (PENDING verification) | Zones A/B/C",
     "Coordinated QA-controlled infrastructure BIM; no fabricated engineering data.",
     "ISO 19650 principles (alignment only; not certified)",
     "Revit 2024, Navisworks 2024 (Manage licence TBC), AutoCAD/Civil 3D (TBC)",
     "Navisworks federation; geometric clash screening until clearance criteria supplied (A-08)",
     "Per 18_QA_QC plan; 5 review gates",
     "Per 21_FINAL_HANDOVER; 75-day base plan (not contractually approved)"]);
  console.log("BEP created:",bepId);
} else { bepId=bep.rows[0].id; console.log("BEP exists"); }

console.log("\nEIR sections:",(await c.query(`SELECT COUNT(*) n FROM "EirSection" WHERE "eirId"=$1`,[eirId])).rows[0].n);
console.log("BEP sections source list:",BEP_SECTIONS.length,"(stored in BEP record fields + this manifest)");
console.log("HURL EIR:",eirId,"| HURL BEP:",bepId);
await c.end();