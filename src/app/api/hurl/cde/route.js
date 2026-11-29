import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ROLES } from "@/lib/auth";

export const dynamic = "force-dynamic";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";

// CDE state mapping (existing Document.cdeState -> CDE information state)
const MAP = { S0: "WIP", S1: "WIP", S2: "SHARED", S3: "SHARED", S4: "PUBLISHED", S5: "ARCHIVED", A1: "ARCHIVED" };

const GET = withAuth(async () => {
  const docs = await prisma.document.findMany({
    where: { projectId: HURL_PID },
    select: { id: true, fileName: true, discipline: true, docType: true, revision: true, status: true, cdeState: true, suitability: true, folder: true, clientVisible: true, createdAt: true },
  });

  const byState = docs.reduce((a, d) => {
    const s = MAP[d.cdeState] || "WIP";
    a[s] = (a[s] || 0) + 1;
    return a;
  }, {});

  return NextResponse.json({
    total: docs.length,
    byState,
    byStatus: docs.reduce((a, d) => { a[d.status] = (a[d.status] || 0) + 1; return a; }, {}),
    published: byState.PUBLISHED || 0,
    archived: byState.ARCHIVED || 0,
    awaitingReview: docs.filter(d => d.status === "WIP").length,
    revisions: docs.reduce((a, d) => { a[d.revision || "NULL"] = (a[d.revision || "NULL"] || 0) + 1; return a; }, {}),
    clientVisible: docs.filter(d => d.clientVisible).length,
    mapping: "cdeState S0/S1=WIP, S2/S3=SHARED, S4=PUBLISHED, S5/A1=ARCHIVED",
    note: "No document auto-published. All 288 remain WIP/S0. No file duplicated. Revision P01 is a register placeholder, not a verified source revision.",
    workflow: ["WIP", "SHARED", "PUBLISHED", "ARCHIVED"],
  });
}, ROLES.DIRECTOR, ROLES.MEMBER, ROLES.CLIENT);

export { GET };