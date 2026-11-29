import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ROLES } from "@/lib/auth";

export const dynamic = "force-dynamic";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";
const VALID_TRANSITIONS = {
  WIP: ["SHARED", "ARCHIVED"],
  SHARED: ["PUBLISHED", "ARCHIVED", "WIP"],
  PUBLISHED: ["ARCHIVED"],
  ARCHIVED: ["WIP"],
};

const GET = withAuth(async () => {
  try {
    const docs = await prisma.document.findMany({
      where: { projectId: HURL_PID },
      select: { id: true, fileName: true, discipline: true, docType: true, revision: true, status: true, cdeState: true, suitability: true, clientVisible: true, updatedAt: true },
      orderBy: { fileName: "asc" },
      take: 300,
    });
    return NextResponse.json({ total: docs.length, documents: docs, transitions: VALID_TRANSITIONS });
  } catch (e) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}, ROLES.DIRECTOR, ROLES.MEMBER, ROLES.CLIENT);

const PATCH = withAuth(async (req, session) => {
  try {
    const body = await req.json();
    const { id, action } = body;
    if (!id || !action) return NextResponse.json({ error: "id and action required" }, { status: 400 });

    const doc = await prisma.document.findFirst({ where: { id, projectId: HURL_PID } });
    if (!doc) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

    const map = { S0: "WIP", S1: "WIP", S2: "SHARED", S3: "SHARED", S4: "PUBLISHED", S5: "ARCHIVED", A1: "ARCHIVED" };
    const current = map[doc.cdeState] || "WIP";
    const allowed = VALID_TRANSITIONS[current] || [];
    if (!allowed.includes(action)) {
      return NextResponse.json({ error: "INVALID_TRANSITION", from: current, to: action, allowed }, { status: 409 });
    }

    const target = { WIP: "S0", SHARED: "S2", PUBLISHED: "S4", ARCHIVED: "S5" }[action];
    // PUBLISHED requires DIRECTOR
    if (action === "PUBLISHED" && session.user.role !== ROLES.DIRECTOR) {
      return NextResponse.json({ error: "FORBIDDEN_PUBLISH_DIRECTOR_ONLY" }, { status: 403 });
    }

    await prisma.document.update({ where: { id }, data: { cdeState: target, updatedAt: new Date() } });
    await prisma.activityLog.create({
      data: { userId: session.user.id, actor: session.user.name || session.user.email, action: "CDE_TRANSITION", entity: "Document", entityId: id, details: `${current} -> ${action}`, summary: `${doc.fileName}: ${current} -> ${action}`, portal: "DIRECTOR" },
    });

    return NextResponse.json({ ok: true, id, from: current, to: action, newState: target });
  } catch (e) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}, ROLES.DIRECTOR, ROLES.MEMBER);

export { GET, PATCH };