"use client";
import { useState, useEffect } from "react";
import { PageHeader, StatCard, MilTable, MilBadge, MilBtn, MilSpinner } from "@/lib/mil";

export default function HurlControlRoomPage() {
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/hurl/control-room")
      .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(setD)
      .catch(e => setErr(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: 24 }}><MilSpinner /> Loading HURL control room…</div>;
  if (err) return <div style={{ padding: 24, color: "#c0392b" }}>Failed to load: {err}</div>;

  const c = d.commercial || {};
  const fmt = n => n == null ? "Not Set" : `PKR ${Number(n).toLocaleString()}`;

  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <PageHeader
        icon="◈"
        title="HURL BIM CONTROL ROOM"
        subtitle={`${d.project?.code || "HURL-001"} · ${d.project?.client || "PMU-HURL"} · ${d.project?.status || ""}`}
        status={d.project?.status || "UNKNOWN"}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 10 }}>
        <StatCard label="Documents" value={d.documents.total} color="#4a7c59" />
        <StatCard label="Drawings (DWG)" value={d.drawings?.total ?? 0} color="#234b84" sub={`${d.drawings?.approved ?? 0} approved`} />
        <StatCard label="Engineering" value={d.engineering?.disciplines ?? 0} color="#8b6914" sub="disciplines" />
        <StatCard label="WBS Items" value={d.wbs.total} color="#c8a84b" sub={`${d.wbs.parents} packages / ${d.wbs.children} children`} />
        <StatCard label="Milestones" value={d.milestones.length} color="#8b6914" sub="all PROPOSED" />
        <StatCard label="EIR Sections" value={d.eir?.sections ?? 0} color="#234b84" />
        <StatCard label="Quotation" value={fmt(c.quotation)} color="#c8a84b" sub={c.status || ""} />
        <StatCard label="Invoiced" value={fmt(c.invoiced)} color="#4a7c59" sub="Received: 0" />
      </div>

      {!!d.warnings?.length && (
        <div style={{ background: "rgba(139,105,20,0.12)", border: "1px solid #8b6914", borderRadius: 4, padding: 12 }}>
          <div style={{ color: "#c8a84b", fontWeight: 700, marginBottom: 6, letterSpacing: 1 }}>⚠ CRITICAL WARNINGS</div>
          <ul style={{ margin: 0, paddingLeft: 18, color: "#a0a090", fontSize: 13, lineHeight: 1.7 }}>
            {d.warnings.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 12 }}>
        <div style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, padding: 12 }}>
          <div style={{ color: "#c8a84b", fontWeight: 700, marginBottom: 8 }}>DOCUMENTS BY DISCIPLINE</div>
          <MilTable
            columns={[{ key: "discipline", label: "DISCIPLINE" }, { key: "count", label: "COUNT" }]}
            data={d.documents.byDiscipline}
            emptyMsg="No documents"
          />
        </div>

        <div style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, padding: 12 }}>
          <div style={{ color: "#c8a84b", fontWeight: 700, marginBottom: 8 }}>MILESTONES (PROPOSED — DATES NULL)</div>
          <MilTable
            columns={[
              { key: "title", label: "MILESTONE" },
              { key: "status", label: "STATUS", render: v => <MilBadge status={v === "PROPOSED" ? "INFO" : "DEFAULT"} label={v} /> },
              { key: "dueDate", label: "DUE", render: v => v ? new Date(v).toLocaleDateString() : "NULL" },
            ]}
            data={d.milestones}
            emptyMsg="No milestones"
          />
        </div>
      </div>

      {!!d.pendingInputs?.length && (
        <div style={{ border: "1px solid rgba(139,105,20,0.4)", borderRadius: 4, padding: 12 }}>
          <div style={{ color: "#c8a84b", fontWeight: 700, marginBottom: 8 }}>⚠ PENDING CLIENT INPUTS ({d.pendingInputs.length})</div>
          <MilTable
            columns={[
              { key: "ref", label: "REF" },
              { key: "item", label: "REQUIRED INPUT" },
              { key: "status", label: "STATUS", render: v => <MilBadge status="WARNING" label={v} /> },
              { key: "impact", label: "IMPACT" },
            ]}
            data={d.pendingInputs}
            emptyMsg="None"
          />
        </div>
      )}

      {d.dailyMonitoring && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 10 }}>
          <StatCard label="Open Coordination" value={d.dailyMonitoring.openCoordination} color="#c8a84b" />
          <StatCard label="Pending QA" value={d.dailyMonitoring.pendingQa} color="#8b6914" />
          <StatCard label="Models" value={d.dailyMonitoring.models} color="#234b84" sub="awaiting client" />
          <StatCard label="Client Accepted" value={d.dailyMonitoring.clientAccepted} color="#4a7c59" sub="none" />
        </div>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/bim/eir"}>EIR</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/bim/bep"}>BEP</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/bim/midp"}>MIDP</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/bim/tidp"}>TIDP</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/bim/model-production"}>MODEL REGISTER</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/documents"}>DOCUMENTS</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/hurl/drawings"}>DRAWINGS</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/hurl/engineering"}>ENGINEERING</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/hurl/coordination"}>COORDINATION / ISSUES</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/hurl/qa"}>QA/QC + LOD/LOI</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/hurl/cde"}>CDE</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/hurl/resources"}>RESOURCES</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/hurl/handover"}>AS-BUILT / HANDOVER</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/bim/clash"}>CLASH</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/verify"}>QA/QC</MilBtn>
        <MilBtn variant="secondary" onClick={() => window.location.href = "/director/finance"}>COMMERCIAL</MilBtn>
      </div>
    </div>
  );
}