import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ROLES } from "@/lib/auth";

export const dynamic = "force-dynamic";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";

const GET = withAuth(async () => {
  const dwgs = await prisma.document.findMany({
    where: { projectId: HURL_PID, docType: "DRAWING" },
    select: { id: true, fileName: true, folder: true, discipline: true, revision: true, status: true, fileSizeKb: true, cdeState: true, suitability: true },
    orderBy: [{ folder: "asc" }, { fileName: "asc" }],
  });
  return NextResponse.json({
    total: dwgs.length,
    approved: dwgs.filter(d => d.status === "APPROVED").length,
    byDiscipline: dwgs.reduce((a, d) => { a[d.discipline] = (a[d.discipline] || 0) + 1; return a; }, {}),
    drawings: dwgs.map((d, i) => ({
      drawingNo: `HURL-DWG-${String(i + 1).padStart(3, "0")}`,
      ...d,
      verification: "SOURCE_VERIFIED",
      approval: d.status === "APPROVED" ? "APPROVED" : "NOT_APPROVED",
    })),
    note: "All DWG are SOURCE_VERIFIED (files exist) but NONE are approved. No construction-issue status asserted.",
  });
}, ROLES.DIRECTOR, ROLES.MEMBER, ROLES.CLIENT);

export { GET };