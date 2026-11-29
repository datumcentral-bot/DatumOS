"use client";
import { useState, useEffect } from "react";
import { PageHeader, StatCard, MilTable, MilBadge, MilSpinner } from "@/lib/mil";

export default function HurlEngineeringPage() {
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/hurl/engineering").then(r => r.json()).then(setD).catch(() => {}).finally(() => setLoading(false));
  }, []);
  if (loading) return <div style={{ padding: 24 }}><MilSpinner /> Loading engineering register…</div>;
  if (!d) return <div style={{ padding: 24, color: "#c0392b" }}>Failed to load</div>;

  const t = d.totals;
  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <PageHeader icon="⚙" title="HURL ENGINEERING REGISTER" subtitle={`${t.disciplines} disciplines · ${t.tidpItems} TIDP items · ${t.midpDeliverables} MIDP deliverables`} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 10 }}>
        <StatCard label="Disciplines" value={t.disciplines} color="#4a7c59" />
        <StatCard label="TIDP Items" value={t.tidpItems} color="#c8a84b" />
        <StatCard label="Submitted" value={t.submitted} color="#234b84" sub="none yet" />
        <StatCard label="Accepted" value={t.accepted} color="#8b6914" sub="none" />
      </div>
      <div style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, padding: 12 }}>
        <MilTable
          columns={[
            { key: "discipline", label: "DISCIPLINE" },
            { key: "tidp", label: "TIDP" },
            { key: "responsible", label: "RESPONSIBLE" },
            { key: "items", label: "ITEMS" },
            { key: "status", label: "STATUS", render: v => <MilBadge status="INFO" label={v} /> },
          ]}
          data={d.disciplines}
          emptyMsg="No engineering records"
        />
      </div>
      <div style={{ color: "#a0a090", fontSize: 13 }}>{d.note}</div>
    </div>
  );
}