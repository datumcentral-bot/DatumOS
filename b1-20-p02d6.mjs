import { Client } from "pg";
import { randomBytes } from "crypto";
const PID="4d02d2398e5988364b8f5b25c0be2fb3";
const c=new Client({connectionString:"postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require"});
const cuid=()=>randomBytes(16).toString("hex");
await c.connect();

const QA=[
 ["COORDINATE_CONSISTENCY","Coordinate consistency","Model positioning matches project base point and survey. Source: 18_QA_QC; A-03 (datum unknown)."],
 ["UNITS","Units consistency","Confirm FEET vs metric; one project unit policy. Source: A-02 (unverified)."],
 ["NAMING","Naming compliance","File/element naming per FILE_NAMING_STANDARD.md; MODEL_NAMING_STANDARD.md."],
 ["MODEL_STRUCTURE","Model structure & discipline organisation","Per BIM_MODEL_BREAKDOWN_STRUCTURE.md."],
 ["GEOMETRY","Geometry completeness within source scope","No geometry check possible until models exist. Source: Phase 01 (0 models)."],
 ["INFORMATION","Information/parameter consistency","LOI completeness. Source: LOD_LOI_MATRIX.xlsx."],
 ["REFERENCES","Linked file integrity","Reference integrity for federated model."],
 ["EXISTING_PROPOSED","Existing vs proposed segregation","Source: PROJECT_MASTER_PLAN §2."],
 ["FEDERATION","Federation review","BLOCKED until models exist. Source: 13_FEDERATED_MODEL."],
 ["DOCUMENTATION","Drawing/report consistency","Source: 16_DRAWINGS; 17_SCHEDULES."],
 ["HANDOVER","Handover completeness","Source: 21_FINAL_HANDOVER; FINAL_HANDOVER_CHECKLIST.xlsx."],
];
const LOD=[
 ["Terrain / existing ground","TOPOGRAPHY","LOD 300","PROPOSED","A-05; LOD_LOI_MATRIX.xlsx"],
 ["Road / flooring","ROADS","LOD 300","PROPOSED","LOD_LOI_MATRIX.xlsx"],
 ["Electricity (HT/LT)","ELECTRICITY","LOD 300","PROPOSED","LOD_LOI_MATRIX.xlsx"],
 ["Gas","GAS","LOD 300","PROPOSED","LOD_LOI_MATRIX.xlsx"],
 ["Telecom","TELECOM","LOD 300","PROPOSED","LOD_LOI_MATRIX.xlsx"],
 ["Water supply","WATER","LOD 300","PROPOSED","LOD_LOI_MATRIX.xlsx"],
 ["Sewage","SEWAGE","LOD 300","PROPOSED","LOD_LOI_MATRIX.xlsx"],
 ["MSE / heritage facade","MSE_WALLS","LOD 300","PROPOSED","27_HERITAGE_FACADE; 02_PACKAGE_A"],
 ["Utility chambers/manholes","BIM","AWAITING_CLIENT_INPUT","AWAITING_CLIENT_INPUT","A-08; details not supplied"],
];

const haveQ=new Set((await c.query(`SELECT "checkItem" FROM "BimVerifyCheck" WHERE "projectId"=$1`,[PID])).rows.map(r=>r.checkItem));
let qn=0;
for(const [cat,item,note] of QA){
  if(!haveQ.has(item)){
    await c.query(`INSERT INTO "BimVerifyCheck" (id,"projectId",category,"checkItem",status,"result",notes,"checkedBy","checkedAt","createdAt","updatedAt")
      VALUES ($1,$2,$3,$4,$5,NULL,$6,$7,NULL,NOW(),NOW())`,
      [cuid(),PID,cat,item,"PENDING",note,"UNASSIGNED"]);
    qn++;
  }
}
console.log("QA checks inserted:",qn);

const haveL=new Set((await c.query(`SELECT element FROM "LodSpec" WHERE "projectId"=$1`,[PID])).rows.map(r=>r.element));
let ln=0;
for(const [el,disc,lod,status,note] of LOD){
  if(!haveL.has(el)){
    const loa = status==="PROPOSED" ? "LOI PENDING" : "AWAITING_CLIENT_INPUT";
    await c.query(`INSERT INTO "LodSpec" (id,"projectId",element,discipline,"lodLevel","loaLevel",purpose,notes,"createdAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())`,
      [cuid(),PID,el,disc,lod,loa,`${status} — ${note}`,note]);
    ln++;
  }
}
console.log("LOD/LOI specs inserted:",ln);
console.log("QA total:",(await c.query(`SELECT COUNT(*) n FROM "BimVerifyCheck" WHERE "projectId"=$1`,[PID])).rows[0].n);
console.log("LOD total:",(await c.query(`SELECT COUNT(*) n FROM "LodSpec" WHERE "projectId"=$1`,[PID])).rows[0].n);
await c.end();