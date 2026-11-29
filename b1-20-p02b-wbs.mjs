import { Client } from "pg";
import { randomBytes } from "crypto";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";
const c = new Client({ connectionString: "postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require" });
const cuid = () => randomBytes(16).toString("hex");
await c.connect();

const WBS = [
  ["HURL-01","Project Initiation & Source Review","Mobilisation, source receipt, information gap register","PROJECT_MASTER_PLAN.md §4; 07_INFORMATION_GAP_REGISTER.xlsx",
    [["Source data receipt & audit","001- INCOMMING (19 DWG + 5 RAR)"],["Information gap register","07_INFORMATION_GAP_REGISTER.xlsx"]]],
  ["HURL-02","Existing Infrastructure Review","Existing utilities/roads review from Package B existing DWGs","Final Pkg-B (existing utilities)",
    [["Existing utilities review","Existing Gas/HT/LT Lines - B.dwg"]]],
  ["HURL-03","Roads & Infrastructure","Road/flooring model + cross sections","Road Flooring-07.dwg; ROAD CROSS SECTION",
    [["Road/flooring model","Road Flooring-07.dwg"],["Cross-section review","ROAD CROSS SECTION"]]],
  ["HURL-04","Utilities","Five networks + stormwater (6th, to confirm)","PROJECT_MASTER_PLAN.md §2",
    [["Electricity (HT/LT)","Existing HT/LT Lines - B.dwg"],["Gas","Existing Gas Line - B.dwg"],["Telecom","Package B telecom"],["Water Supply","Package B water"],["Sewage","Package B sewer"],["Stormwater (confirm as 6th)","PROJECT_MASTER_PLAN.md §2"]]],
  ["HURL-05","MSE Walls","Heritage facade / MSE wall package","27_HERITAGE_FACADE; 02_PACKAGE_A",
    [["Heritage facade requirements","02_PACKAGE_A/HERITAGE_FACADE"]]],
  ["HURL-06","BIM Modelling Preparation","BEP, LOD/LOI, coordinates, model breakdown","05_BIM_EXECUTION_PLAN",
    [["BIM Execution Plan","BIM_EXECUTION_PLAN.md"],["LOD/LOI matrix","LOD_LOI_MATRIX.xlsx"],["Coordinate strategy","PROJECT_COORDINATE_STRATEGY.md"]]],
  ["HURL-07","Coordination & Clash Detection","Federation + geometric clash screening","14_NAVISWORKS_COORDINATION; PROJECT_MASTER_PLAN §6",
    [["Federated model","13_FEDERATED_MODEL"],["Clash detection (geometric only)","PROJECT_MASTER_PLAN.md §6"]]],
  ["HURL-08","Shop Drawings & Documentation","Drawing + schedule production","16_DRAWINGS; 17_SCHEDULES",
    [["Drawing register","16_DRAWINGS"],["Schedule register","17_SCHEDULES"]]],
  ["HURL-09","As-Built Verification","As-built only where verified evidence exists","PROJECT_SCOPE_AND_ASSUMPTIONS.md (exclusion)",
    [["As-built evidence gate","A-06 no field verification in scope"]]],
  ["HURL-10","Digital Handover","Final handover per checklist","21_FINAL_HANDOVER",
    [["Handover register","FINAL_HANDOVER_CHECKLIST.xlsx"]]],
];

const MILESTONES = [
  ["M1","Audit complete","Source audit complete","D5","PROJECT_MASTER_PLAN.md §7"],
  ["M2","Survey verified","Units/coords/datum confirmed (Gate G-A)","D8","PROJECT_MASTER_PLAN.md §7-8"],
  ["M3","Road + setup","Road model and BIM setup","D14","PROJECT_MASTER_PLAN.md §7"],
  ["M4","Topography","Existing ground model","D23","PROJECT_MASTER_PLAN.md §7"],
  ["M5","Utilities","Utility models complete","D48","PROJECT_MASTER_PLAN.md §7"],
  ["M6","Federation","Federated model","D54","PROJECT_MASTER_PLAN.md §7"],
  ["M7","Clash","Clash screening complete","D60","PROJECT_MASTER_PLAN.md §7"],
  ["M8","Docs","Documentation package","D68","PROJECT_MASTER_PLAN.md §7"],
  ["M9","QA / Handover","Final QA and handover","D75","PROJECT_MASTER_PLAN.md §7"],
];

const haveTask = new Set((await c.query(`SELECT title FROM "Task" WHERE "projectId"=$1`,[HURL_PID])).rows.map(r=>r.title));
const haveMs = new Set((await c.query(`SELECT title FROM "Milestone" WHERE "projectId"=$1`,[HURL_PID])).rows.map(r=>r.title));

const INS_TASK = `INSERT INTO "Task" (id,title,description,"projectId",status,priority,"divisionCode","cdeState","qaRequired","orderIndex","parentId","createdAt","updatedAt")
  VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW(),NOW())`;

let tCount=0, mCount=0, order=1;
for (const [code,title,desc,src,children] of WBS) {
  let parentId;
  if (!haveTask.has(title)) {
    parentId = cuid();
    await c.query(INS_TASK,[parentId,title,`[${code}] ${desc} | Source: ${src}`,HURL_PID,"PROPOSED","HIGH","UNVERIFIED","S0",true,order++,null]);
    tCount++;
  } else {
    parentId = (await c.query(`SELECT id FROM "Task" WHERE "projectId"=$1 AND title=$2`,[HURL_PID,title])).rows[0].id;
  }
  for (const [ct,cd] of children) {
    if (!haveTask.has(ct)) {
      await c.query(INS_TASK,[cuid(),ct,`${cd} | Parent: ${code}`,HURL_PID,"PROPOSED","MEDIUM","UNVERIFIED","S0",true,order++,parentId]);
      tCount++;
    }
  }
}
for (const [mid,title,desc,day,src] of MILESTONES) {
  if (!haveMs.has(title)) {
    await c.query(`INSERT INTO "Milestone" (id,"projectId",title,description,status,"createdAt") VALUES ($1,$2,$3,$4,$5,NOW())`,
      [cuid(),HURL_PID,`${mid}: ${title}`,`${desc} | Base plan ${day} (75-day plan, not contractually approved) | Source: ${src}`,"PROPOSED"]);
    mCount++;
  }
}
console.log(`tasks inserted=${tCount} milestones inserted=${mCount}`);
console.log("HURL tasks:", (await c.query(`SELECT COUNT(*) n FROM "Task" WHERE "projectId"=$1`,[HURL_PID])).rows[0].n,
            "| milestones:", (await c.query(`SELECT COUNT(*) n FROM "Milestone" WHERE "projectId"=$1`,[HURL_PID])).rows[0].n);
await c.end();