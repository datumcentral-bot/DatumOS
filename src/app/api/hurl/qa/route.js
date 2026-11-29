import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ROLES } from "@/lib/auth";

export const dynamic = "force-dynamic";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";

const GET = withAuth(async () => {
  const [qa, lod] = await Promise.all([
    prisma.bimVerifyCheck.findMany({ where: { projectId: HURL_PID }, orderBy: { category: "asc" } }),
    prisma.lodSpec.findMany({ where: { projectId: HURL_PID }, orderBy: { discipline: "asc" } }),
  ]);

  return NextResponse.json({
    qa: {
      total: qa.length,
      pending: qa.filter(q => q.status === "PENDING").length,
      passed: qa.filter(q => q.status === "PASS").length,
      failed: qa.filter(q => q.status === "FAIL").length,
      records: qa.map(q => ({ id: q.id, category: q.category, checkItem: q.checkItem, status: q.status, notes: q.notes, checkedBy: q.checkedBy })),
    },
    lod: {
      total: lod.length,
      proposed: lod.filter(l => (l.purpose || "").includes("PROPOSED")).length,
      awaiting: lod.filter(l => (l.purpose || "").includes("AWAITING")).length,
      records: lod.map(l => ({ id: l.id, element: l.element, discipline: l.discipline, lodLevel: l.lodLevel, loaLevel: l.loaLevel, purpose: l.purpose })),
    },
    workflow: ["DRAFT", "READY_FOR_REVIEW", "UNDER_REVIEW", "COMMENTS_ISSUED", "CORRECTIVE_ACTION_REQUIRED", "RESUBMITTED", "ACCEPTED", "REJECTED", "CLOSED"],
    note: "All QA checks PENDING; no PASS without recorded review evidence. LOD 300 is PROPOSED. No LOD compliance claimed (no models).",
    modelCompliance: "NOT VERIFIED — no models exist",
  });
}, ROLES.DIRECTOR, ROLES.MEMBER, ROLES.CLIENT);

export { GET };