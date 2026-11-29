import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ROLES } from "@/lib/auth";

export const dynamic = "force-dynamic";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";

const GET = withAuth(async () => {
  const items = await prisma.deliverable.findMany({
    where: { projectId: HURL_PID },
    orderBy: { title: "asc" },
  });

  const asBuilt = items.filter(i => i.title.startsWith("[AB-"));
  const handover = items.filter(i => !i.title.startsWith("[AB-"));

  return NextResponse.json({
    handover: {
      total: handover.length,
      preparation: handover.filter(i => i.status === "PREPARATION").length,
      internalAccepted: handover.filter(i => i.status === "INTERNAL_ACCEPTED").length,
      submitted: handover.filter(i => i.status === "SUBMITTED_TO_CLIENT").length,
      clientAccepted: handover.filter(i => i.status === "CLIENT_ACCEPTED").length,
      items: handover.map(i => ({ id: i.id, title: i.title, discipline: i.discipline, format: i.format, status: i.status, dueDate: i.dueDate })),
    },
    asBuilt: {
      total: asBuilt.length,
      verified: asBuilt.filter(i => i.status === "VERIFIED").length,
      approved: asBuilt.filter(i => i.status === "APPROVED").length,
      awaitingEvidence: asBuilt.filter(i => i.status === "AWAITING_CONSTRUCTION_EVIDENCE").length,
      a06Gate: "ENFORCED — no field verification in scope (A-06)",
      items: asBuilt.map(i => ({ id: i.id, title: i.title, status: i.status, description: i.description })),
    },
    modelHandover: "BLOCKED — no verified RVT/IFC/NWC/NWD models",
    completionPct: null,
    note: "Completion percentage intentionally NOT calculated. Client acceptance requires documentary evidence (none exists).",
    workflow: ["NOT_REQUIRED","REQUIRED","PREPARATION","READY_FOR_INTERNAL_REVIEW","UNDER_INTERNAL_REVIEW","INTERNAL_ACCEPTED","SUBMITTED_TO_CLIENT","CLIENT_REVIEW","CLIENT_COMMENTS","RESUBMITTED","CLIENT_ACCEPTED","REJECTED","ON_HOLD"],
  });
}, ROLES.DIRECTOR, ROLES.MEMBER, ROLES.CLIENT);

export { GET };