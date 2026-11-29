import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ROLES } from "@/lib/auth";

export const dynamic = "force-dynamic";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";

const GET = withAuth(async () => {
  const items = await prisma.coordinationItem.findMany({
    where: { projectId: HURL_PID },
    orderBy: [{ priority: "desc" }, { createdAt: "asc" }],
  });
  const byStatus = items.reduce((a, i) => { a[i.status] = (a[i.status] || 0) + 1; return a; }, {});
  const byPriority = items.reduce((a, i) => { a[i.priority] = (a[i.priority] || 0) + 1; return a; }, {});
  const byDiscipline = items.reduce((a, i) => { a[i.discipline] = (a[i.discipline] || 0) + 1; return a; }, {});

  return NextResponse.json({
    total: items.length,
    open: items.filter(i => i.status === "OPEN").length,
    overdue: items.filter(i => i.dueDate && new Date(i.dueDate) < new Date()).length,
    byStatus, byPriority, byDiscipline,
    items: items.map(i => ({ id: i.id, title: i.title, description: i.description, discipline: i.discipline, priority: i.priority, status: i.status, assignedTo: i.assignedTo, dueDate: i.dueDate, response: i.response })),
    workflow: ["OPEN", "ASSIGNED", "UNDER_REVIEW", "RESPONSE_REQUIRED", "RESPONSE_SUBMITTED", "RESOLVED", "CLOSED", "REJECTED", "ON_HOLD"],
    modelCoordination: "BLOCKED — no verified RVT/IFC/NWC/NWD models",
  });
}, ROLES.DIRECTOR, ROLES.MEMBER);

export { GET };