import { Client } from "pg";
import { randomBytes } from "crypto";
const c = new Client({ connectionString: "postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require" });
const cuid = () => randomBytes(16).toString("hex");
await c.connect();
const PID = "4d02d2398e5988364b8f5b25c0be2fb3";
const REQS = [
  ["A-01","Approved project boundary / georeferenced extents","Define exact 0.45 km² modelling extents","PROJECT_MANAGEMENT"],
  ["A-02","Survey units confirmation (FEET vs metric)","Confirm survey units and project unit policy","TOPOGRAPHY"],
  ["A-03","Coordinate system & vertical datum","Provide CRS, projection and datum","TOPOGRAPHY"],
  ["A-04","Stormwater as 6th network confirmation","Confirm if stormwater is separate network","WATER"],
  ["A-05","Element-level LOD/LOI requirements","Confirm LOD/LOI per element category","BIM"],
  ["A-06","As-built / field verification evidence","Provide verified as-built records (A-06 gate)","HANDOVER"],
  ["A-07","Navisworks Manage licence availability","Confirm clash tool licence","BIM"],
  ["A-08","Utility clearance criteria","Provide clearance requirements","BIM"],
  ["M-01","Revit / IFC / NWC model files","Provide native model files for federation","BIM"],
];
const have = new Set((await c.query(`SELECT title FROM "CoordinationItem" WHERE "projectId"=$1 AND title LIKE '[CI-REQ]%'`,[PID])).rows.map(r=>r.title));
let n=0;
for(const [ref,title,desc,disc] of REQS){
  const t=`[CI-REQ] ${ref}: ${title}`;
  if(!have.has(t)){
    await c.query(`INSERT INTO "CoordinationItem" (id,"projectId",title,description,discipline,priority,status,"assignedTo","dueDate","response","createdAt","updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NULL,NULL,NOW(),NOW())`,
      [cuid(),PID,t,`${desc}. Source: PROJECT_SCOPE_AND_ASSUMPTIONS.md ${ref}.`,disc,"HIGH","OPEN","PMU-HURL"]);
    n++;
  }
}
console.log("client input requests created:", n);
const tot = await c.query(`SELECT COUNT(*) n FROM "CoordinationItem" WHERE "projectId"=$1 AND title LIKE '[CI-REQ]%'`,[PID]);
console.log("total [CI-REQ] requests:", tot.rows[0].n);
await c.end();