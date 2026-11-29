import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ROLES } from "@/lib/auth";

export const dynamic = "force-dynamic";
const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";

const GET = withAuth(async () => {
  const checks = await prisma.bimVerifyCheck.findMany({
    where: { projectId: HURL_PID },
    orderBy: { category: "asc" },
  });
  return NextResponse.json({
    total: checks.length,
    pending: checks.filter(c => c.status === "PENDING").length,
    passed: checks.filter(c => c.status === "PASS").length,
    failed: checks.filter(c => c.status === "FAIL").length,
    checks,
    transitions: { PENDING: ["PASS", "FAIL", "NOT_APPLICABLE"], PASS: ["FAIL", "PENDING"], FAIL: ["PENDING"] },
  });
}, ROLES.DIRECTOR, ROLES.MEMBER, ROLES.CLIENT);

const PATCH = withAuth(async (req, ctx, session) => {
  try {
    const { id, status, result, notes } = await req.json();
    if (!id || !status) return NextResponse.json({ error: "id and status required" }, { status: 400 });
    const check = await prisma.bimVerifyCheck.findFirst({ where: { id, projectId: HURL_PID } });
    if (!check) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

    const allowed = { PENDING: ["PASS", "FAIL", "NOT_APPLICABLE"], PASS: ["FAIL", "PENDING"], FAIL: ["PENDING"] }[check.status] || [];
    if (!allowed.includes(status)) return NextResponse.json({ error: "INVALID_TRANSITION", from: check.status, allowed }, { status: 409 });

    // PASS requires DIRECTOR
    if (status === "PASS" && session?.user?.role !== ROLES.DIRECTOR) {
      return NextResponse.json({ error: "FORBIDDEN_PASS_DIRECTOR_ONLY" }, { status: 403 });
    }
    // PASS requires evidence note
    if (status === "PASS" && !(notes || result)) {
      return NextResponse.json({ error: "EVIDENCE_REQUIRED_FOR_PASS" }, { status: 400 });
    }

    await prisma.bimVerifyCheck.update({
      where: { id },
      data: { status, result: result ?? check.result, notes: notes ?? check.notes, checkedBy: session.user.name || session.user.email, checkedAt: new Date(), updatedAt: new Date() },
    });
    await prisma.activityLog.create({
      data: { userId: session.user.id, actor: session.user.name || session.user.email, action: "QA_TRANSITION", entity: "BimVerifyCheck", entityId: id, details: `${check.status} -> ${status}`, summary: `${check.checkItem}: ${check.status} -> ${status}`, portal: "DIRECTOR" },
    });
    return NextResponse.json({ ok: true, id, from: check.status, to: status });
  } catch (e) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}, ROLES.DIRECTOR, ROLES.MEMBER);

export { GET, PATCH };