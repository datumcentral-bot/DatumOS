import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ROLES } from "@/lib/auth";

export const dynamic = "force-dynamic";

const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";

const GET = withAuth(async () => {
  const [project, docs, tasks, milestones, eir, bep, proposal, quotation, invoices, dwgCount, tidpCount] = await Promise.all([
    prisma.project.findUnique({ where: { id: HURL_PID }, include: { client: true } }),
    prisma.document.groupBy({ by: ["discipline"], where: { projectId: HURL_PID }, _count: { _all: true } }),
    prisma.task.findMany({ where: { projectId: HURL_PID }, select: { id: true, title: true, parentId: true, status: true } }),
    prisma.milestone.findMany({ where: { projectId: HURL_PID }, select: { id: true, title: true, status: true, dueDate: true } }),
    prisma.eir.findFirst({ where: { projectId: HURL_PID }, include: { sections: true } }),
    prisma.bep.findFirst({ where: { projectId: HURL_PID } }),
    prisma.proposal.findFirst({ where: { projectId: HURL_PID, status: "DRAFT" }, orderBy: { revision: "desc" } }),
    prisma.quotation.findFirst({ where: { projectId: HURL_PID, status: "DRAFT" } }),
    prisma.invoice.count({ where: { projectId: HURL_PID } }),
    prisma.document.count({ where: { projectId: HURL_PID, docType: "DRAWING" } }),
    prisma.tidp.count({ where: { projectId: HURL_PID } }),
  ]);

  const docTotal = docs.reduce((a, d) => a + d._count._all, 0);
  const parents = tasks.filter(t => !t.parentId).length;

  return NextResponse.json({
    project: project ? { id: project.id, code: project.code, name: project.name, status: project.status, client: project.client?.companyName, budget: project.budget, currency: "PKR" } : null,
    documents: { total: docTotal, byDiscipline: docs.map(d => ({ discipline: d.discipline, count: d._count._all })) },
    drawings: { total: dwgCount, approved: 0 },
    engineering: { disciplines: tidpCount, submitted: 0, accepted: 0 },
    wbs: { total: tasks.length, parents, children: tasks.length - parents },
    milestones: milestones.map(m => ({ id: m.id, title: m.title, status: m.status, dueDate: m.dueDate })),
    eir: eir ? { id: eir.id, title: eir.title, status: eir.status, sections: eir.sections.length, byStatus: eir.sections.reduce((a, s) => { a[s.status] = (a[s.status] || 0) + 1; return a; }, {}) } : null,
    bep: bep ? { id: bep.id, title: bep.title, status: bep.status, version: bep.version } : null,
    commercial: {
      quotation: quotation?.total ?? null,
      proposal: proposal?.value ?? null,
      currency: "PKR",
      status: proposal?.status ?? "NONE",
      invoiced: invoices,
      received: 0,
      approvedContract: null,
    },
    warnings: [
      "No verified RVT/IFC/NWC/NWD models exist",
      "Project area 0.45 km² is UNVERIFIED",
      "Survey units FEET unverified",
      "Coordinate datum unknown",
      "Stormwater as 6th network requires confirmation",
      "BIM Engineering external proxy unavailable",
      "No commercial source files in HURL folder",
      "All 9 milestones are PROPOSED with NULL dates",
      "As-built constrained by A-06 exclusion",
    ],
  });
}, ROLES.DIRECTOR, ROLES.MEMBER);

export { GET };