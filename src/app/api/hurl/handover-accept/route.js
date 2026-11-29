import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ROLES } from "@/lib/auth";

export const dynamic = "force-dynamic";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";

const GET = withAuth(async () => {
  const items = await prisma.deliverable.findMany({ where: { projectId: HURL_PID }, orderBy: { title: "asc" } });
  return NextResponse.json({
    total: items.length,
    accepted: items.filter(i => i.status === "CLIENT_ACCEPTED").length,
    submitted: items.filter(i => i.status === "SUBMITTED_TO_CLIENT").length,
    items: items.map(i => ({ id: i.id, title: i.title, discipline: i.discipline, status: i.status })),
    transitions: ["PREPARATION", "READY_FOR_INTERNAL_REVIEW", "INTERNAL_ACCEPTED", "SUBMITTED_TO_CLIENT", "CLIENT_ACCEPTED", "REJECTED"],
  });
}, ROLES.DIRECTOR, ROLES.MEMBER, ROLES.CLIENT);

const PATCH = withAuth(async (req, ctx, session) => {
  try {
    const { id, action, evidence } = await req.json();
    if (!id || !action) return NextResponse.json({ error: "id and action required" }, { status: 400 });
    const item = await prisma.deliverable.findFirst({ where: { id, projectId: HURL_PID } });
    if (!item) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

    const allowed = {
      PREPARATION: ["READY_FOR_INTERNAL_REVIEW"],
      READY_FOR_INTERNAL_REVIEW: ["INTERNAL_ACCEPTED", "REJECTED"],
      INTERNAL_ACCEPTED: ["SUBMITTED_TO_CLIENT"],
      SUBMITTED_TO_CLIENT: ["CLIENT_ACCEPTED", "REJECTED"],
      CLIENT_ACCEPTED: [],
      REJECTED: ["PREPARATION"],
    }[item.status] || [];
    if (!allowed.includes(action)) return NextResponse.json({ error: "INVALID_TRANSITION", from: item.status, allowed }, { status: 409 });

    // Only DIRECTOR can submit to client; only CLIENT role can accept
    if (action === "SUBMITTED_TO_CLIENT" && session?.user?.role !== ROLES.DIRECTOR) {
      return NextResponse.json({ error: "FORBIDDEN_SUBMIT_DIRECTOR_ONLY" }, { status: 403 });
    }
    if (action === "CLIENT_ACCEPTED") {
      if (session?.user?.role !== ROLES.CLIENT) return NextResponse.json({ error: "FORBIDDEN_CLIENT_ONLY" }, { status: 403 });
      if (!evidence) return NextResponse.json({ error: "CLIENT_ACCEPTANCE_EVIDENCE_REQUIRED" }, { status: 400 });
    }

    await prisma.deliverable.update({ where: { id }, data: { status: action, description: evidence ? `${item.description}\n\n[${action}] ${evidence}` : item.description } });
    await prisma.activityLog.create({
      data: { userId: session?.user?.id, actor: session?.user?.name || session?.user?.email, action: "HANDOVER_TRANSITION", entity: "Deliverable", entityId: id, details: `${item.status} -> ${action}`, summary: `${item.title}: ${item.status} -> ${action}`, portal: session?.user?.role },
    });
    return NextResponse.json({ ok: true, id, from: item.status, to: action });
  } catch (e) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}, ROLES.DIRECTOR, ROLES.MEMBER, ROLES.CLIENT);

export { GET, PATCH };