import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ROLES } from "@/lib/auth";

export const dynamic = "force-dynamic";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";
const PREFIX = "[CI-REQ]";

const GET = withAuth(async () => {
  const items = await prisma.coordinationItem.findMany({
    where: { projectId: HURL_PID, title: { startsWith: PREFIX } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({
    total: items.length,
    pending: items.filter(i => i.status === "OPEN").length,
    verified: items.filter(i => i.status === "RESOLVED").length,
    rejected: items.filter(i => i.status === "REJECTED").length,
    items: items.map(i => ({ id: i.id, title: i.title, description: i.description, discipline: i.discipline, priority: i.priority, status: i.status, response: i.response, assignedTo: i.assignedTo, dueDate: i.dueDate, createdAt: i.createdAt })),
    statuses: ["OPEN", "ASSIGNED", "UNDER_REVIEW", "RESOLVED", "REJECTED"],
  });
}, ROLES.DIRECTOR, ROLES.MEMBER, ROLES.CLIENT);

const POST = withAuth(async (req, ctx, session) => {
  try {
    const { title, description, discipline, priority, dueDate } = await req.json();
    if (!title) return NextResponse.json({ error: "title required" }, { status: 400 });
    const item = await prisma.coordinationItem.create({
      data: {
        projectId: HURL_PID,
        title: `${PREFIX} ${title}`,
        description: description || "",
        discipline: discipline || "CLIENT_INPUT",
        priority: priority || "HIGH",
        status: "OPEN",
        assignedTo: "PMU-HURL",
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });
    await prisma.activityLog.create({ data: { userId: null, actor: session?.user?.name || "system", action: "CLIENT_INPUT_REQUEST", entity: "CoordinationItem", entityId: item.id, details: title, summary: `Client input requested: ${title}`, portal: "DIRECTOR" } });
    return NextResponse.json({ ok: true, item });
  } catch (e) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}, ROLES.DIRECTOR, ROLES.MEMBER);

const PATCH = withAuth(async (req, ctx, session) => {
  try {
    const { id, status, response } = await req.json();
    if (!id || !status) return NextResponse.json({ error: "id and status required" }, { status: 400 });
    const item = await prisma.coordinationItem.findFirst({ where: { id, projectId: HURL_PID, title: { startsWith: PREFIX } } });
    if (!item) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

    const allowed = { OPEN: ["UNDER_REVIEW", "REJECTED"], UNDER_REVIEW: ["RESOLVED", "REJECTED", "OPEN"], RESOLVED: [], REJECTED: ["OPEN"] }[item.status] || [];
    if (!allowed.includes(status)) return NextResponse.json({ error: "INVALID_TRANSITION", from: item.status, allowed }, { status: 409 });

    // RESOLVED (verify) requires DIRECTOR + evidence
    if (status === "RESOLVED") {
      if (session?.user?.role !== ROLES.DIRECTOR) return NextResponse.json({ error: "FORBIDDEN_VERIFY_DIRECTOR_ONLY" }, { status: 403 });
      if (!response) return NextResponse.json({ error: "VERIFICATION_EVIDENCE_REQUIRED" }, { status: 400 });
    }
    // CLIENT may submit a response (move to UNDER_REVIEW) but not verify
    if (status === "UNDER_REVIEW" && session?.user?.role === ROLES.CLIENT && !response) {
      return NextResponse.json({ error: "CLIENT_RESPONSE_REQUIRED" }, { status: 400 });
    }

    await prisma.coordinationItem.update({ where: { id }, data: { status, response: response ?? item.response } });
    await prisma.activityLog.create({ data: { userId: null, actor: session?.user?.name || "system", action: "CLIENT_INPUT_TRANSITION", entity: "CoordinationItem", entityId: id, details: `${item.status} -> ${status}`, summary: `${item.title}: ${item.status} -> ${status}`, portal: session?.user?.role || "SYSTEM" } });
    return NextResponse.json({ ok: true, id, from: item.status, to: status });
  } catch (e) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}, ROLES.DIRECTOR, ROLES.MEMBER, ROLES.CLIENT);

export { GET, POST, PATCH };