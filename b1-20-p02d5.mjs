import { Client } from "pg";
import { randomBytes } from "crypto";
const PID="4d02d2398e5988364b8f5b25c0be2fb3";
const c=new Client({connectionString:"postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require"});
const cuid=()=>randomBytes(16).toString("hex");
await c.connect();

// Source-backed coordination / issue items (real gaps from source docs)
const ITEMS=[
 ["CI-01","Survey units unverified (FEET per filename)","Confirm survey units FEET vs metric; fix project unit policy.","TOPOGRAPHY","HIGH","PROJECT_SCOPE_AND_ASSUMPTIONS.md A-02; UNITS_AND_COORDINATE_CHECK_PROCEDURE.md"],
 ["CI-02","Coordinate system & datum unknown","Client to provide CRS, projection and vertical datum.","TOPOGRAPHY","HIGH","A-03; PROJECT_COORDINATE_STRATEGY.md"],
 ["CI-03","Project area 0.45 km² not survey-verified","Approved boundary polygon / georeferenced extents required.","PROJECT_MANAGEMENT","HIGH","A-01"],
 ["CI-04","Stormwater as 6th network unconfirmed","Confirm whether stormwater is a separate network.","WATER","MEDIUM","A-04; PROJECT_MASTER_PLAN §2"],
 ["CI-05","Utility clearance criteria not supplied","Needed for clash beyond geometric screening.","BIM","HIGH","A-08"],
 ["CI-06","Navisworks Manage licence unconfirmed","Confirm licence for clash detection.","BIM","MEDIUM","A-07; MASTER plan §5"],
 ["CI-07","No verified RVT/IFC/NWC/NWD models received","Model inputs required before federation/clash.","BIM","HIGH","Phase 01 audit; 05_REVIT_READINESS"],
 ["CI-08","LOD 300 subject to available information","Confirm element-level LOD/LOI requirements.","BIM","MEDIUM","A-05; LOD_LOI_MATRIX.xlsx"],
];

const have=new Set((await c.query(`SELECT title FROM "CoordinationItem" WHERE "projectId"=$1`,[PID])).rows.map(r=>r.title));
let n=0;
for(const [ref,title,desc,disc,pri,src] of ITEMS){
  if(!have.has(title)){
    await c.query(`INSERT INTO "CoordinationItem" (id,"projectId",title,description,discipline,priority,status,"assignedTo","dueDate","response","createdAt","updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NULL,NULL,NOW(),NOW())`,
      [cuid(),PID,`[${ref}] ${title}`,`${desc} | Source: ${src}`,disc,pri,"OPEN","UNASSIGNED"]);
    n++;
  }
}
console.log("coordination/issue items inserted:",n);
const tot=await c.query(`SELECT COUNT(*) n FROM "CoordinationItem" WHERE "projectId"=$1`,[PID]);
const byS=await c.query(`SELECT status,COUNT(*) n FROM "CoordinationItem" WHERE "projectId"=$1 GROUP BY status`,[PID]);
const byP=await c.query(`SELECT priority,COUNT(*) n FROM "CoordinationItem" WHERE "projectId"=$1 GROUP BY priority`,[PID]);
console.log("total:",tot.rows[0].n);
console.log("by status:",byS.rows.map(r=>`${r.status}=${r.n}`).join(", "));
console.log("by priority:",byP.rows.map(r=>`${r.priority}=${r.n}`).join(", "));
await c.end();