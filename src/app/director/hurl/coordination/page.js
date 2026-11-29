"use client";
import { useState, useEffect } from "react";
import { PageHeader, StatCard, MilTable, MilBadge, MilSpinner } from "@/lib/mil";

export default function HurlCoordinationPage() {
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/hurl/coordination").then(r => r.json()).then(setD).catch(() => {}).finally(() => setLoading(false));
  }, []);
  if (loading) return <div style={{ padding: 24 }}><MilSpinner /> Loading coordination register…</div>;
  if (!d) return <div style={{ padding: 24, color: "#c0392b" }}>Failed to load</div>;

  const pc = v => v === "HIGH" ? "CRITICAL" : v === "MEDIUM" ? "WARNING" : "INFO";
  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <PageHeader icon="◈" title="HURL COORDINATION & ISSUE REGISTER" subtitle={`${d.total} items · ${d.open} open · model coordination BLOCKED`} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 10 }}>
        <StatCard label="Total Items" value={d.total} color="#4a7c59" />
        <StatCard label="Open" value={d.open} color="#c8a84b" />
        <StatCard label="Overdue" value={d.overdue} color="#c0392b" sub="valid due dates only" />
        <StatCard label="Model Coord" value="BLOCKED" color="#8b6914" sub="no models" />
      </div>
      <div style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, padding: 12 }}>
        <MilTable
          columns={[
            { key: "title", label: "ITEM" },
            { key: "discipline", label: "DISC" },
            { key: "priority", label: "PRIORITY", render: v => <MilBadge status={pc(v)} label={v} /> },
            { key: "status", label: "STATUS", render: v => <MilBadge status="INFO" label={v} /> },
          ]}
          data={d.items}
          emptyMsg="No coordination items"
        />
      </div>
      <div style={{ color: "#a0a090", fontSize: 13 }}>
        Workflow: {d.workflow.join(" → ")}. Model-based federation/clash: {d.modelCoordination}.
      </div>
    </div>
  );
}