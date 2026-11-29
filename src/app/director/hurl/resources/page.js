"use client";
import { useState, useEffect } from "react";
import { PageHeader, StatCard, MilTable, MilBadge, MilSpinner } from "@/lib/mil";

export default function HurlResourcesPage() {
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/hurl/resources").then(r => r.json()).then(setD).catch(() => {}).finally(() => setLoading(false));
  }, []);
  if (loading) return <div style={{ padding: 24 }}><MilSpinner /> Loading resources…</div>;
  if (!d) return <div style={{ padding: 24, color: "#c0392b" }}>Failed to load</div>;

  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <PageHeader icon="👥" title="HURL RESOURCE REGISTER" subtitle={`${d.confirmedAssignments} confirmed assignments · ${d.allocations} allocations`} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 10 }}>
        <StatCard label="Confirmed" value={d.confirmedAssignments} color="#4a7c59" sub="none" />
        <StatCard label="Allocations" value={d.allocations} color="#c8a84b" sub="none" />
        <StatCard label="Required" value={d.required.length} color="#234b84" sub="proposed" />
        <StatCard label="Unassigned" value={d.byStatus.UNASSIGNED || 0} color="#8b6914" />
      </div>
      <div style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, padding: 12 }}>
        <div style={{ color: "#c8a84b", fontWeight: 700, marginBottom: 8 }}>REQUIRED RESOURCES (PROPOSED — UNVERIFIED)</div>
        <MilTable
          columns={[
            { key: "category", label: "CATEGORY" },
            { key: "role", label: "ROLE" },
            { key: "discipline", label: "DISC" },
            { key: "status", label: "STATUS", render: v => <MilBadge status={v === "UNAVAILABLE" ? "CRITICAL" : "WARNING"} label={v} /> },
          ]}
          data={d.required}
          emptyMsg="No requirements"
        />
      </div>
      <div style={{ color: "#a0a090", fontSize: 13 }}>{d.note} Traceability: {d.traceability}</div>
    </div>
  );
}