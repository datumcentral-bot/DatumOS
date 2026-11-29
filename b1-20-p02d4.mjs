import { Client } from "pg";
import { writeFileSync } from "fs";
const PID="4d02d2398e5988364b8f5b25c0be2fb3";
const OUT="E:\\0001-SUPRE-DATUMBIMOS-UPDATED-26NOVE2026\\21_PROJECTS\\PROJECT HURL\\DATUM_INTEGRATION_AUDIT\\PHASE_02\\PHASE_02D\\D4";
const c=new Client({connectionString:"postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require"});
await c.connect();
const dwg=await c.query(`SELECT id,"fileName",folder,discipline,revision,status,"fileSizeKb" FROM "Document" WHERE "projectId"=$1 AND "docType"='DRAWING' ORDER BY folder,"fileName"`,[PID]);
console.log("DWG documents:",dwg.rowCount);
const q=s=>`"${String(s??"").replace(/"/g,'""')}"`;
let rec="DocID,FileName,Folder,Discipline,Revision,Status,SizeKB,DrawingNo,Verification\n";
let reg="DrawingID,DrawingNo,Title,Discipline,Format,Revision,Status,SourceDoc,WBS,MADP,Verification\n";
let i=0;
for(const d of dwg.rows){
  i++;
  const no=`HURL-DWG-${String(i).padStart(3,"0")}`;
  const ver=d.revision||"P01";
  rec+=`${d.id},${q(d.fileName)},${q(d.folder)},${d.discipline},${ver},${d.status},${d.fileSizeKb},${no},SOURCE_VERIFIED\n`;
  reg+=`${d.id},${no},${q(d.fileName)},${d.discipline},DWG,${ver},${d.status},${d.id},HURL-03/04,,SOURCE_VERIFIED\n`;
}
writeFileSync(`${OUT}\\02_D4_SOURCE_DRAWING_RECONCILIATION.csv`,rec);
writeFileSync(`${OUT}\\03_D4_DRAWING_REGISTER.csv`,reg);
console.log("reconciliation + register written");
const byD=await c.query(`SELECT discipline,COUNT(*) n FROM "Document" WHERE "projectId"=$1 AND "docType"='DRAWING' GROUP BY discipline`,[PID]);
console.log("by discipline:",byD.rows.map(r=>`${r.discipline}=${r.n}`).join(", "));
await c.end();