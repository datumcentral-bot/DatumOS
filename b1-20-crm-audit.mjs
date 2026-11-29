import { Client } from "pg";
const c=new Client({connectionString:"postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require"});
await c.connect();
const PID="4d02d2398e5988364b8f5b25c0be2fb3";
const q=async(l,s,p=[])=>{const r=await c.query(s,p);console.log(l.padEnd(30),r.rows[0].n)};

console.log("=== CRM LEAD MODEL ===");
await q("Total leads","SELECT COUNT(*) n FROM \"Lead\"");
await q("Leads linked to HURL client","SELECT COUNT(*) n FROM \"Lead\" WHERE \"clientId\"='50163065c6957a22f737ded0746ae65c'");
await q("Leads by stage (sample)","SELECT COUNT(*) n FROM \"Lead\" WHERE stage='WON'");

console.log("\n=== AUDIT / ERROR ===");
await q("ActivityLog total","SELECT COUNT(*) n FROM \"ActivityLog\"");
await q("ActivityLog recent 7d","SELECT COUNT(*) n FROM \"ActivityLog\" WHERE \"createdAt\" > NOW() - INTERVAL '7 days'");

console.log("\n=== HURL INTEGRITY ===");
await q("Documents","SELECT COUNT(*) n FROM \"Document\" WHERE \"projectId\"=$1",[PID]);
await q("WBS","SELECT COUNT(*) n FROM \"Task\" WHERE \"projectId\"=$1",[PID]);
await q("Milestones","SELECT COUNT(*) n FROM \"Milestone\" WHERE \"projectId\"=$1",[PID]);
await q("Models","SELECT COUNT(*) n FROM \"ModelProduction\" WHERE \"projectId\"=$1",[PID]);
await q("Invoices","SELECT COUNT(*) n FROM \"Invoice\" WHERE \"projectId\"=$1",[PID]);
await q("Proposal 600k DRAFT","SELECT COUNT(*) n FROM \"Proposal\" WHERE \"projectId\"=$1 AND value=600000 AND status='DRAFT'",[PID]);
await q("Active clients","SELECT COUNT(*) n FROM \"Client\" WHERE status='ACTIVE'");
await q("Active projects","SELECT COUNT(*) n FROM \"Project\" WHERE status='ACTIVE'");
await c.end();