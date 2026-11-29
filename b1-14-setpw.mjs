import { Client } from "pg";
import bcrypt from "bcryptjs";

const client = new Client({ connectionString: "postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require" });
await client.connect();

const targets = [
  { email: "ahmed@datum-bim.com", pass: "DatumMember2026!" },
  { email: "khalid@bagc.ae", pass: "DatumClient2026!" },
];

for (const t of targets) {
  const hash = await bcrypt.hash(t.pass, 10);
  const r = await client.query(
    `UPDATE "AuthUser" SET "passwordHash" = $1, "updatedAt" = NOW() WHERE email = $2 RETURNING email, role`,
    [hash, t.email]
  );
  console.log(r.rows[0] ? `updated ${r.rows[0].role} ${r.rows[0].email}` : `NOT FOUND ${t.email}`);
}
await client.end();
console.log("done");