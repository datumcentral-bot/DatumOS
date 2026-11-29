"use client";
import { useState, useEffect } from "react";
import { PageHeader, StatCard, MilTable, MilBadge, MilSpinner } from "@/lib/mil";

export default function HurlCdePage() {
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/hurl/cde").then(r => r.json()).then(setD).catch(() => {}).finally(() => setLoading(false));
  }, []);
  if (loading) return <div style={{ padding: 24 }}><MilSpinner /> Loading CDE…</div>;
  if (!d) return <div style={{ padding: 24, color: "#c0392b" }}>Failed to load</div>;

  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <PageHeader icon="🗂" title="HURL COMMON DATA ENVIRONMENT" subtitle={`${d.total} documents · ${d.published} published · ${d.archived} archived`} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 10 }}>
        <StatCard label="Total Docs" value={d.total} color="#4a7c59" />
        <StatCard label="WIP" value={d.byState.WIP || 0} color="#c8a84b" />
        <StatCard label="Published" value={d.published} color="#234b84" sub="none published" />
        <StatCard label="Archived" value={d.archived} color="#8b6914" />
      </div>
      <div style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, padding: 12 }}>
        <div style={{ color: "#c8a84b", fontWeight: 700, marginBottom: 8 }}>INFORMATION STATES</div>
        <MilTable
          columns={[{ key: "state", label: "STATE" }, { key: "count", label: "COUNT" }]}
          data={Object.entries(d.byState).map(([state, count]) => ({ state, count }))}
          emptyMsg="No documents"
        />
      </div>
      <div style={{ color: "#a0a090", fontSize: 13 }}>
        Mapping: {d.mapping}. {d.note}
      </div>
    </div>
  );
}