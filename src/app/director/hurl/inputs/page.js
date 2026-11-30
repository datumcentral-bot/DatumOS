"use client";
import { useState, useEffect } from "react";
import { PageHeader, StatCard, MilTable, MilBadge, MilBtn, MilSpinner, MilModal, FormField, MilInput, MilTextarea } from "@/lib/mil";

export default function HurlClientInputsPage() {
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [response, setResponse] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => fetch("/api/hurl/client-inputs").then(r => r.json()).then(setD).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const submitResponse = async (status) => {
    if (!selected) return;
    setBusy(true);
    await fetch("/api/hurl/client-inputs", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: selected.id, status, response }) });
    setBusy(false); setSelected(null); setResponse(""); await load();
  };

  if (loading) return <div style={{ padding: 24 }}><MilSpinner /> Loading client inputs…</div>;
  if (!d) return <div style={{ padding: 24, color: "#c0392b" }}>Failed to load</div>;

  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <PageHeader icon="📥" title="HURL CLIENT INPUT & EVIDENCE" subtitle={`${d.total} requests · ${d.pending} pending · ${d.verified} verified · ${d.rejected} rejected`} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10 }}>
        <StatCard label="Total Requests" value={d.total} color="#4a7c59" />
        <StatCard label="Pending" value={d.pending} color="#c8a84b" />
        <StatCard label="Verified" value={d.verified} color="#234b84" />
        <StatCard label="Rejected" value={d.rejected} color="#c0392b" />
      </div>

      <div style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, padding: 12 }}>
        <MilTable
          columns={[
            { key: "title", label: "REQUEST" },
            { key: "discipline", label: "DISC" },
            { key: "priority", label: "PRI", render: v => <MilBadge status={v === "HIGH" ? "CRITICAL" : "WARNING"} label={v} /> },
            { key: "status", label: "STATUS", render: v => <MilBadge status={v === "RESOLVED" ? "SUCCESS" : v === "REJECTED" ? "CRITICAL" : "WARNING"} label={v} /> },
            { key: "id", label: "ACTION", render: (v, row) => row.status !== "RESOLVED" ? <MilBtn size="sm" variant="secondary" onClick={() => { setSelected(row); setResponse(row.response || ""); }}>RESPOND</MilBtn> : <MilBadge status="SUCCESS" label="VERIFIED" /> },
          ]}
          data={d.items}
          emptyMsg="No client input requests"
        />
      </div>

      {selected && (
        <MilModal open={!!selected} onClose={() => setSelected(null)} title={`RESPOND: ${selected.title}`}>
          <FormField label="Response / Evidence">
            <MilTextarea value={response} onChange={e => setResponse(e.target.value)} placeholder="Provide documentary evidence or response reference (required for verification)" rows={5} />
          </FormField>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <MilBtn variant="secondary" disabled={busy} onClick={() => submitResponse("UNDER_REVIEW")}>SUBMIT RESPONSE</MilBtn>
            <MilBtn variant="ghost" onClick={() => setSelected(null)}>CANCEL</MilBtn>
          </div>
          <div style={{ color: "#a0a090", fontSize: 12, marginTop: 8 }}>
            Only DIRECTOR can verify (RESOLVED) with evidence. Submission does not change project status.
          </div>
        </MilModal>
      )}

      <div style={{ color: "#a0a090", fontSize: 13 }}>
        Workflow: {d.statuses.join(" → ")}. Verification requires DIRECTOR + evidence. No status changes without genuine client input.
      </div>
    </div>
  );
}