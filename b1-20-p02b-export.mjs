import { Client } from "pg";
import { writeFileSync } from "fs";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";
const OUT = "E:\\0001-SUPRE-DATUMBIMOS-UPDATED-26NOVE2026\\21_PROJECTS\\PROJECT HURL\\DATUM_INTEGRATION_AUDIT\\PHASE_02";
const c = new Client({ connectionString: "postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require" });
await c.connect();
const q = s => s.replace(/"/g,'""');
const tasks = await c.query(`SELECT id,title,description,"parentId","orderIndex",status FROM "Task" WHERE "projectId"=$1 ORDER BY "orderIndex"`,[HURL_PID]);
const byId = new Map(tasks.rows.map(t=>[t.id,t]));
let wbs = "WBS_ID,Title,Parent,Level,Status,Source\n";
let dep = "Predecessor,Successor,Type,Source\n";
for (const t of tasks.rows) {
  const parent = t.parentId ? (byId.get(t.parentId)?.title||"").replace(/^\s*\[(HURL-\d+)\]/,"$1") : "";
  const code = (t.description.match(/\[(HURL-\d+)\]/)||[])[1] || (t.parentId ? "child" : "");
  const src = (t.description.split("| Source: ")[1]||t.description.split("| ")[1]||"").slice(0,80);
  wbs += `${q(t.title)},${q(parent)},${t.parentId?2:1},${t.status},${q(src)}\n`;
}
const ms = await c.query(`SELECT title,description,status,"dueDate" FROM "Milestone" WHERE "projectId"=$1 ORDER BY title`,[HURL_PID]);
let mreg = "Milestone,Description,Status,DueDate,Source\n";
for (const m of ms.rows) {
  const src = (m.description.split("| Source: ")[1]||"").slice(0,80);
  mreg += `${q(m.title)},${q(m.description)},${m.status},${m.dueDate||"NULL"},${q(src)}\n`;
}
writeFileSync(`${OUT}\\PHASE_02B_WBS_REGISTER.csv`, wbs);
writeFileSync(`${OUT}\\PHASE_02B_MILESTONE_REGISTER.csv`, mreg);
writeFileSync(`${OUT}\\PHASE_02B_DEPENDENCY_REGISTER.csv`, dep + "(none asserted; sequence only from 75-day base plan)\n");
console.log("WBS rows:", tasks.rowCount, "| milestone rows:", ms.rowCount);
const roots = tasks.rows.filter(t=>!t.parentId).length;
console.log("parents:", roots, "| children:", tasks.rowCount-roots);
console.log("milestones with NULL dueDate:", ms.rows.filter(m=>!m.dueDate).length, "/", ms.rowCount);
await c.end();