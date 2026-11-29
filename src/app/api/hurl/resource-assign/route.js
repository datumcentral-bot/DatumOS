import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ROLES } from "@/lib/auth";

export const dynamic = "force-dynamic";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";

const GET = withAuth(async () => {
  const [assignments, allocations] = await Promise.all([
    prisma.projectAssignment.findMany({ where: { projectId: HURL_PID }, include: { user: { select: { name: true, email: true } } } }),
    prisma.resourceAllocation.findMany({ where: { projectId: HURL_PID }, include: { user: { select: { name: true } } } }),
  ]);
  return NextResponse.json({
    assignments: assignments.map(a => ({ id: a.id, userId: a.userId, name: a.user?.name, role: a.role, isLead: a.isLead })),
    allocations: allocations.map(x => ({ id: x.id, userId: x.userId, name: x.user?.name, weekStart: x.weekStart, hours: x.hours, notes: x.notes })),
    totals: { assignments: assignments.length, allocations: allocations.length, hours: allocations.reduce((s, x) => s + x.hours, 0) },
  });
}, ROLES.DIRECTOR, ROLES.MEMBER);

const POST = withAuth(async (req, ctx, session) => {
  try {
    const { userId, role, isLead, weekStart, hours, notes } = await req.json();
    if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return NextResponse.json({ error: "USER_NOT_FOUND" }, { status: 404 });

    if (weekStart || hours != null) {
      const a = await prisma.resourceAllocation.create({
        data: { userId, projectId: HURL_PID, weekStart: new Date(weekStart), hours: Number(hours) || 0, notes: notes || `Assigned by ${session.user.name}` },
      });
      await prisma.activityLog.create({ data: { userId: session.user.id, actor: session.user.name, action: "RESOURCE_ALLOCATE", entity: "ResourceAllocation", entityId: a.id, details: `${user.name}: ${hours}h`, summary: `Allocated ${user.name}`, portal: "DIRECTOR" } });
      return NextResponse.json({ ok: true, allocation: a });
    }
    const a = await prisma.projectAssignment.create({
      data: { projectId: HURL_PID, userId, role: role || "MEMBER", isLead: !!isLead },
    });
    await prisma.activityLog.create({ data: { userId: session.user.id, actor: session.user.name, action: "RESOURCE_ASSIGN", entity: "ProjectAssignment", entityId: a.id, details: `${user.name} -> HURL-001`, summary: `Assigned ${user.name} to HURL-001`, portal: "DIRECTOR" } });
    return NextResponse.json({ ok: true, assignment: a });
  } catch (e) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}, ROLES.DIRECTOR);

export { GET, POST };