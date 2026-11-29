"use client";
import { useState, useEffect } from "react";
import { PageHeader, StatCard, MilTable, MilBadge, MilSpinner } from "@/lib/mil";

export default function HurlHandoverPage() {
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/hurl/handover").then(r => r.json()).then(setD).catch(() => {}).finally(() => setLoading(false));
  }, []);
  if (loading) return <div style={{ padding: 24 }}><MilSpinner /> Loading handover…</div>;
  if (!d) return <div style={{ padding: 24, color: "#c0392b" }}>Failed to load</div>;

  const h = d.handover, ab = d.asBuilt;
  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <PageHeader icon="📦" title="HURL DIGITAL HANDOVER" subtitle={`${h.total} handover items · ${ab.awaitingEvidence} as-built awaiting evidence · A-06 enforced`} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 10 }}>
        <StatCard label="Handover Items" value={h.total} color="#4a7c59" />
        <StatCard label="Preparation" value={h.preparation} color="#c8a84b" />
        <StatCard label="Client Accepted" value={h.clientAccepted} color="#234b84" sub="none" />
        <StatCard label="As-Built Verified" value={ab.verified} color="#8b6914" sub="A-06 gated" />
      </div>
      <div style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, padding: 12 }}>
        <div style={{ color: "#c8a84b", fontWeight: 700, marginBottom: 8 }}>HANDOVER REGISTER</div>
        <MilTable
          columns={[
            { key: "title", label: "DELIVERABLE" },
            { key: "discipline", label: "DISC" },
            { key: "format", label: "FMT" },
            { key: "status", label: "STATUS", render: v => <MilBadge status={v === "CLIENT_ACCEPTED" ? "SUCCESS" : "WARNING"} label={v} /> },
          ]}
          data={h.items}
          emptyMsg="No handover items"
        />
      </div>
      <div style={{ background: "rgba(139,105,20,0.12)", border: "1px solid #8b6914", borderRadius: 4, padding: 12 }}>
        <div style={{ color: "#c8a84b", fontWeight: 700, marginBottom: 6 }}>⚠ A-06 GATE — AS-BUILT</div>
        <div style={{ color: "#a0a090", fontSize: 13 }}>
          {ab.a06Gate}. Verified: {ab.verified}. Approved: {ab.approved}. Awaiting evidence: {ab.awaitingEvidence}.
          Model handover: {d.modelHandover}. Completion %: NOT CALCULATED.
        </div>
      </div>
      <div style={{ color: "#a0a090", fontSize: 13 }}>{d.note}</div>
    </div>
  );
}