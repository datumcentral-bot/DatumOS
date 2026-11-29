import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ROLES } from "@/lib/auth";

export const dynamic = "force-dynamic";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";

const REQUIRED = [
  { category: "Human resources", role: "BIM Lead / Project Director", discipline: "BIM", status: "UNASSIGNED" },
  { category: "Human resources", role: "BIM Coordinator", discipline: "BIM", status: "UNASSIGNED" },
  { category: "Human resources", role: "Topography modeller", discipline: "TOPOGRAPHY", status: "UNASSIGNED" },
  { category: "Human resources", role: "Roads modeller", discipline: "ROADS", status: "UNASSIGNED" },
  { category: "Human resources", role: "Utilities modellers (elec/gas/telecom/water/sewage)", discipline: "UTILITIES", status: "UNASSIGNED" },
  { category: "Human resources", role: "QA/QC reviewer", discipline: "QA_QC", status: "UNASSIGNED" },
  { category: "Software", role: "Autodesk Revit 2024", discipline: "BIM", status: "AVAILABLE_UNVERIFIED" },
  { category: "Software", role: "Navisworks Manage (licence TBC)", discipline: "BIM", status: "UNAVAILABLE" },
  { category: "Software", role: "AutoCAD / Civil 3D (TBC)", discipline: "BIM", status: "AVAILABLE_UNVERIFIED" },
];

const GET = withAuth(async () => {
  try {
    const assignments = await prisma.projectAssignment.count({ where: { projectId: HURL_PID } });
    const allocations = await prisma.resourceAllocation.count({ where: { projectId: HURL_PID } });
    const byStatus = REQUIRED.reduce((a, r) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});
    return NextResponse.json({
      confirmedAssignments: assignments,
      allocations,
      required: REQUIRED,
      byStatus,
      note: "No staff invented. No licence confirmed. Navisworks Manage UNAVAILABLE (A-07). No capacity calculated.",
      traceability: "Requirements mapped to MIDP D-01..D-14 and TIDP disciplines.",
    });
  } catch (e) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}, ROLES.DIRECTOR, ROLES.MEMBER);

export { GET };