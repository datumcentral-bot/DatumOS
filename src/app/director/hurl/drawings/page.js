"use client";
import { useState, useEffect } from "react";
import { PageHeader, StatCard, MilTable, MilBadge, MilSpinner } from "@/lib/mil";

export default function HurlDrawingsPage() {
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/hurl/drawings").then(r => r.json()).then(setD).catch(() => {}).finally(() => setLoading(false));
  }, []);
  if (loading) return <div style={{ padding: 24 }}><MilSpinner /> Loading drawing register…</div>;
  if (!d) return <div style={{ padding: 24, color: "#c0392b" }}>Failed to load</div>;

  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <PageHeader icon="📐" title="HURL DRAWING REGISTER" subtitle={`${d.total} DWG source drawings · ${d.approved} approved`} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 10 }}>
        <StatCard label="Total DWG" value={d.total} color="#4a7c59" />
        <StatCard label="Approved" value={d.approved} color="#c8a84b" sub="none approved" />
        <StatCard label="Source Verified" value={d.total} color="#234b84" />
      </div>
      <div style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, padding: 12 }}>
        <MilTable
          columns={[
            { key: "drawingNo", label: "DRAWING NO" },
            { key: "fileName", label: "FILE" },
            { key: "discipline", label: "DISC" },
            { key: "revision", label: "REV" },
            { key: "approval", label: "APPROVAL", render: v => <MilBadge status={v === "APPROVED" ? "SUCCESS" : "WARNING"} label={v} /> },
          ]}
          data={d.drawings}
          emptyMsg="No drawings"
        />
      </div>
      <div style={{ color: "#a0a090", fontSize: 13 }}>{d.note}</div>
    </div>
  );
}