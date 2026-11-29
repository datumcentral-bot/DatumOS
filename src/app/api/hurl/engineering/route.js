import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ROLES } from "@/lib/auth";

export const dynamic = "force-dynamic";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";

const GET = withAuth(async () => {
  const [tidps, midpDeliverables] = await Promise.all([
    prisma.tidp.findMany({ where: { projectId: HURL_PID }, include: { items: true } }),
    prisma.midpDeliverable.findMany({ where: { midp: { projectId: HURL_PID } } }),
  ]);

  const disciplines = tidps.map(t => ({
    tidp: t.title,
    discipline: t.discipline,
    responsible: t.responsible,
    status: t.status,
    items: t.items.length,
    itemTitles: t.items.map(i => i.title),
  }));

  return NextResponse.json({
    disciplines,
    totals: {
      disciplines: tidps.length,
      tidpItems: tidps.reduce((a, t) => a + t.items.length, 0),
      midpDeliverables: midpDeliverables.length,
      submitted: 0,
      underReview: 0,
      accepted: 0,
    },
    workflow: ["DRAFT", "SUBMITTED_FOR_REVIEW", "UNDER_TECHNICAL_REVIEW", "COMMENTS_ISSUED", "RESPONSE_SUBMITTED", "RESUBMITTED", "ACCEPTED", "REJECTED"],
    note: "No engineering submissions exist yet. No individual engineers assigned (UNASSIGNED). Stormwater unconfirmed.",
  });
}, ROLES.DIRECTOR, ROLES.MEMBER, ROLES.CLIENT);

export { GET };