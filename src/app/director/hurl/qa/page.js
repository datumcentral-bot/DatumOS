"use client";
import { useState, useEffect } from "react";
import { PageHeader, StatCard, MilTable, MilBadge, MilSpinner } from "@/lib/mil";

export default function HurlQaPage() {
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/hurl/qa").then(r => r.json()).then(setD).catch(() => {}).finally(() => setLoading(false));
  }, []);
  if (loading) return <div style={{ padding: 24 }}><MilSpinner /> Loading QA/QC & LOD…</div>;
  if (!d) return <div style={{ padding: 24, color: "#c0392b" }}>Failed to load</div>;

  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <PageHeader icon="✓" title="HURL QA/QC + LOD/LOI" subtitle={`${d.qa.total} checks · ${d.lod.total} LOD specs · model compliance NOT VERIFIED`} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 10 }}>
        <StatCard label="QA Checks" value={d.qa.total} color="#4a7c59" />
        <StatCard label="Pending" value={d.qa.pending} color="#c8a84b" />
        <StatCard label="Passed" value={d.qa.passed} color="#234b84" sub="none" />
        <StatCard label="LOD Specs" value={d.lod.total} color="#8b6914" sub={`${d.lod.proposed} proposed`} />
      </div>
      <div style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, padding: 12 }}>
        <div style={{ color: "#c8a84b", fontWeight: 700, marginBottom: 8 }}>QA/QC CHECKS</div>
        <MilTable
          columns={[
            { key: "category", label: "CATEGORY" },
            { key: "checkItem", label: "CHECK" },
            { key: "status", label: "STATUS", render: v => <MilBadge status={v === "PASS" ? "SUCCESS" : v === "FAIL" ? "CRITICAL" : "WARNING"} label={v} /> },
          ]}
          data={d.qa.records}
          emptyMsg="No QA records"
        />
      </div>
      <div style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, padding: 12 }}>
        <div style={{ color: "#c8a84b", fontWeight: 700, marginBottom: 8 }}>LOD / LOI REGISTER</div>
        <MilTable
          columns={[
            { key: "element", label: "ELEMENT" },
            { key: "discipline", label: "DISC" },
            { key: "lodLevel", label: "LOD" },
            { key: "loaLevel", label: "LOI" },
          ]}
          data={d.lod.records}
          emptyMsg="No LOD specs"
        />
      </div>
      <div style={{ color: "#a0a090", fontSize: 13 }}>{d.note} Model compliance: {d.modelCompliance}.</div>
    </div>
  );
}