import React, { useMemo, useState } from "react";

const BRAND = {
  orange: "#FF9E18",
  orangeDark: "#7a3b00",
  orangeSoft: "#FFF7ED",
  orangeMid: "#FFE8C7",
};

const REGIONS = ["Scotland", "North East & Yorkshire", "North West", "Midlands", "East of England", "London", "South East", "South West", "Wales", "Northern Ireland"];
const OBJECTIVES = ["Adoption", "Evidence", "Education", "Policy", "Market Access"];
const RACI_ROLES = ["Responsible", "Accountable", "Consulted", "Informed"];

const DIMENSIONS = [
  { key: "domain", label: "Domain expertise" },
  { key: "evidence", label: "Evidence credibility" },
  { key: "governance", label: "Governance / professional standing" },
  { key: "influence", label: "Peer influence" },
  { key: "communication", label: "Communication / teaching" },
  { key: "collaboration", label: "Collaboration behaviour" },
  { key: "decision", label: "Decision proximity" },
  { key: "implementation", label: "Implementation track record" },
  { key: "data", label: "Data / RWE feasibility" },
  { key: "activation", label: "Activation practicality" },
];

const SCORE_LABELS = {
  domain: ["0 — No topic evidence", "1 — Broad specialty only", "2 — Some topic exposure", "3 — Local topic expert", "4 — Regional/system topic expert", "5 — National/strategic topic expert"],
  evidence: ["0 — No evidence activity", "1 — Minimal evidence activity", "2 — Some audit/poster/QI/publication activity", "3 — Regular evidence contributor", "4 — Strong scientific contributor", "5 — Strategic scientific authority"],
  governance: ["0 — No governance role", "1 — Informal local influence", "2 — Department/service role", "3 — Trust/local committee role", "4 — Regional/system role", "5 — National/international role"],
  influence: ["0 — No peer influence evidence", "1 — Immediate team influence", "2 — Department/service influence", "3 — Trust/local network influence", "4 — Regional/multi-site influence", "5 — National/international influence"],
  communication: ["0 — No evidence", "1 — Minimal/unknown", "2 — Local teaching", "3 — Regular Trust/local education", "4 — Regional/multi-site faculty", "5 — National faculty/flagship educator"],
  collaboration: ["0 — Significant concern", "1 — Difficult", "2 — Mixed", "3 — Unknown/no concerns", "4 — Positive collaborator", "5 — Trusted strategic partner"],
  decision: ["0 — No evidence", "1 — Indirect only", "2 — Local opinion influence", "3 — Local decision contributor", "4 — Regional/system decision influence", "5 — Direct authority/strategic influence"],
  implementation: ["0 — No evidence", "1 — Talks about change", "2 — Contributor to project", "3 — Local implementation lead", "4 — Regional/multi-site implementer", "5 — System change leader"],
  data: ["0 — No evidence", "1 — Interest only", "2 — Basic audit possible", "3 — Completed local audit/data project", "4 — Strong data/research environment", "5 — Proven RWE/registry partner"],
  activation: ["0 — Not activatable", "1 — Very difficult", "2 — Difficult", "3 — Feasible but unvalidated", "4 — Practical to activate", "5 — Activation-ready"],
};

const WEIGHTS = {
  Adoption: { domain: 10, evidence: 10, governance: 10, influence: 10, communication: 10, collaboration: 10, decision: 15, implementation: 15, data: 5, activation: 5 },
  Evidence: { domain: 12, evidence: 20, governance: 10, influence: 8, communication: 8, collaboration: 8, decision: 8, implementation: 8, data: 20, activation: 6 },
  Education: { domain: 10, evidence: 12, governance: 8, influence: 15, communication: 20, collaboration: 12, decision: 5, implementation: 8, data: 5, activation: 5 },
  Policy: { domain: 10, evidence: 15, governance: 20, influence: 15, communication: 8, collaboration: 8, decision: 12, implementation: 7, data: 3, activation: 2 },
  "Market Access": { domain: 8, evidence: 12, governance: 18, influence: 10, communication: 8, collaboration: 8, decision: 18, implementation: 8, data: 5, activation: 5 },
};

const SOURCE_OPTIONS = ["Public source", "Internal field insight", "Medical insight", "Sales insight", "Marketing insight", "System transformation insight", "Engagement history", "Publication / conference evidence", "Mixed sources", "Unknown"];
const CONFIDENCE_OPTIONS = [
  { value: "A", label: "A — Strong validated" },
  { value: "B", label: "B — Good partial" },
  { value: "C", label: "C — Weak/inferred" },
  { value: "D", label: "D — Unknown" },
];

const MATURITY = {
  Bronze: "Public-domain draft only — useful for mapping, not activation-ready.",
  Silver: "Public plus internal insight — useful for shortlisting, needs Medical review.",
  Gold: "Medical validated — suitable for planning, subject to standard approval.",
  Platinum: "Medical, compliance and engagement history validated — closest to activation-ready.",
};

function makeScore(value = 3, source = "Unknown", confidence = "D", note = "") {
  return { value, source, confidence, note };
}

function makeScores(values) {
  return Object.fromEntries(DIMENSIONS.map((d) => [d.key, makeScore(values[d.key] ?? 3, "Mixed sources", "B", `${d.label} rationale to be validated.`)]));
}

const INITIAL_TEAM = [
  { id: "tm-1", name: "Gabriel Jarvis", role: "UKINOR Expert Strategy Manager", email: "gabriel.jarvis@example.com", status: "Active" },
  { id: "tm-2", name: "Rachel Harris", role: "Strategic sponsor / manager", email: "rachel.harris@example.com", status: "Active" },
  { id: "tm-3", name: "Medical Affairs Partner", role: "Medical reviewer", email: "medical.partner@example.com", status: "Active" },
  { id: "tm-4", name: "Regional Sales Lead", role: "Regional field owner", email: "regional.sales@example.com", status: "Active" },
  { id: "tm-5", name: "Marketing Education Lead", role: "Education activation", email: "marketing.education@example.com", status: "Active" },
];

function makeRaci(accountable = "tm-1", responsible = "tm-4", consulted = ["tm-3"], informed = ["tm-2"]) {
  return { Accountable: [accountable], Responsible: [responsible], Consulted: consulted, Informed: informed };
}

const INITIAL_EXPERTS = [
  {
    id: "ex-1", name: "Mr Daniel Reeves", role: "Consultant Orthopaedic Surgeon", organisation: "Midlands University Hospitals NHS Trust", region: "Midlands", specialty: "Orthopaedics", topics: ["SSI prevention", "Elective surgery", "Theatre pathways"], maturity: "Silver", initialPurpose: "Adoption", cadenceDays: 60, lastEngagement: "2026-03-01", nextEngagementDue: "2026-04-30", engagementNotes: "Regional pathway discussion follow-up needed.", raci: makeRaci("tm-1", "tm-4", ["tm-3"], ["tm-2"]), scores: makeScores({ domain: 4, evidence: 3, governance: 4, influence: 4, communication: 3, collaboration: 4, decision: 4, implementation: 4, data: 3, activation: 4 }),
  },
  {
    id: "ex-2", name: "Professor Helen Ward", role: "Professor of Orthopaedic Surgery", organisation: "National Orthopaedic Research Centre", region: "London", specialty: "Orthopaedics", topics: ["SSI prevention", "Evidence", "Elective surgery"], maturity: "Bronze", initialPurpose: "Evidence", cadenceDays: 90, lastEngagement: "2026-02-15", nextEngagementDue: "2026-05-15", engagementNotes: "Evidence profile requires Medical validation before activation.", raci: makeRaci("tm-3", "tm-1", ["tm-5"], ["tm-2"]), scores: makeScores({ domain: 5, evidence: 5, governance: 5, influence: 5, communication: 4, collaboration: 3, decision: 2, implementation: 3, data: 5, activation: 2 }),
  },
  {
    id: "ex-3", name: "Ms Priya Nair", role: "Consultant Orthopaedic Surgeon and Education Faculty Lead", organisation: "Midlands Orthopaedic Centre", region: "Midlands", specialty: "Orthopaedics", topics: ["SSI prevention", "Education", "Elective surgery"], maturity: "Silver", initialPurpose: "Education", cadenceDays: 75, lastEngagement: "2026-04-10", nextEngagementDue: "2026-06-24", engagementNotes: "Potential education faculty. Confirm availability for next programme.", raci: makeRaci("tm-5", "tm-1", ["tm-3"], ["tm-2", "tm-4"]), scores: makeScores({ domain: 4, evidence: 3, governance: 3, influence: 4, communication: 5, collaboration: 3, decision: 2, implementation: 2, data: 1, activation: 3 }),
  },
  {
    id: "ex-4", name: "Dr Aisha Malik", role: "Consultant Obstetrician and Regional Maternity Safety Lead", organisation: "North West Women’s and Children’s NHS Trust", region: "North West", specialty: "Obstetrics", topics: ["Maternal safety", "Caesarean delivery", "System governance"], maturity: "Gold", initialPurpose: "Policy", cadenceDays: 45, lastEngagement: "2026-04-28", nextEngagementDue: "2026-06-12", engagementNotes: "High-priority validated profile. Maintain senior continuity.", raci: makeRaci("tm-1", "tm-3", ["tm-4"], ["tm-2"]), scores: makeScores({ domain: 5, evidence: 4, governance: 5, influence: 4, communication: 4, collaboration: 5, decision: 5, implementation: 5, data: 4, activation: 4 }),
  },
  {
    id: "ex-5", name: "Dr Eleanor Hughes", role: "Consultant Obstetrician and Labour Ward Governance Lead", organisation: "South East Maternity Collaborative", region: "South East", specialty: "Obstetrics", topics: ["Caesarean delivery", "Maternal safety", "SSI prevention"], maturity: "Silver", initialPurpose: "Adoption", cadenceDays: 60, lastEngagement: "2026-03-30", nextEngagementDue: "2026-05-29", engagementNotes: "Follow up local safety pathway implementation discussion.", raci: makeRaci("tm-1", "tm-4", ["tm-3", "tm-5"], ["tm-2"]), scores: makeScores({ domain: 4, evidence: 3, governance: 4, influence: 3, communication: 4, collaboration: 4, decision: 4, implementation: 4, data: 3, activation: 4 }),
  },
];

const BLANK_FORM = {
  name: "", role: "", organisation: "", region: "Midlands", specialty: "Orthopaedics", topicsText: "", maturity: "Bronze", initialPurpose: "Adoption", cadenceDays: 60, lastEngagement: "", nextEngagementDue: "", engagementNotes: "", raci: makeRaci(), scores: Object.fromEntries(DIMENSIONS.map((d) => [d.key, makeScore()])),
};

function todayISO() { return new Date().toISOString().slice(0, 10); }
function daysBetween(dateA, dateB) {
  if (!dateA || !dateB) return null;
  const a = new Date(dateA + "T00:00:00");
  const b = new Date(dateB + "T00:00:00");
  return Math.ceil((b - a) / (1000 * 60 * 60 * 24));
}
function addDays(date, days) {
  if (!date) return "";
  const d = new Date(date + "T00:00:00");
  d.setDate(d.getDate() + Number(days || 0));
  return d.toISOString().slice(0, 10);
}
function getEngagementStatus(expert) {
  const delta = daysBetween(todayISO(), expert.nextEngagementDue);
  if (delta === null) return { label: "No due date", tone: "bg-slate-100 text-slate-700 border-slate-200", message: "No next engagement due date has been set." };
  if (delta < 0) return { label: "Overdue", tone: "bg-rose-100 text-rose-800 border-rose-200", message: `${Math.abs(delta)} days overdue. Accountable owner should be prompted.` };
  if (delta <= 14) return { label: "Due soon", tone: "bg-amber-100 text-amber-900 border-amber-200", message: `${delta} days until next engagement. Responsible owner should prepare follow-up.` };
  return { label: "On track", tone: "bg-orange-50 text-orange-800 border-orange-200", message: `${delta} days until next engagement.` };
}

function calculateScore(expert, objective) {
  const weights = WEIGHTS[objective];
  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  const weightedRaw = DIMENSIONS.reduce((sum, d) => sum + expert.scores[d.key].value * weights[d.key], 0);
  let percentage = Math.round((weightedRaw / (5 * totalWeight)) * 100);
  const caps = [];
  if (expert.scores.activation.value <= 2) { percentage = Math.min(percentage, 70); caps.push("Activation practicality ≤ 2: capped at 70%."); }
  if ((objective === "Adoption" || objective === "Market Access") && expert.scores.decision.value <= 2) { percentage = Math.min(percentage, 75); caps.push("Decision proximity ≤ 2 for Adoption/Market Access: capped at 75%."); }
  if ((objective === "Evidence" || objective === "Policy") && expert.scores.evidence.value <= 2) { percentage = Math.min(percentage, 70); caps.push("Evidence credibility ≤ 2 for Evidence/Policy: capped at 70%."); }
  if (objective === "Education" && expert.scores.communication.value <= 2) { percentage = Math.min(percentage, 70); caps.push("Communication / teaching ≤ 2 for Education: capped at 70%."); }
  if (expert.scores.collaboration.value <= 2) { percentage = Math.min(percentage, 65); caps.push("Collaboration behaviour ≤ 2: capped at 65%."); }
  return { percentage, caps };
}

function assignPersonas(expert) {
  const s = Object.fromEntries(DIMENSIONS.map((d) => [d.key, expert.scores[d.key].value]));
  const personas = [];
  if (s.implementation >= 4 && s.decision >= 4 && s.collaboration >= 3) personas.push("Adoption Champion");
  if (s.evidence >= 4 && s.data >= 4) personas.push("Evidence Generator");
  if (s.communication >= 4 && s.influence >= 3) personas.push("Clinical Educator");
  if (s.governance >= 4 && s.evidence >= 4 && s.influence >= 4) personas.push("Policy Shaper");
  if (s.decision >= 4 && s.governance >= 4) personas.push("Market Access Enabler");
  if (s.implementation >= 4 && s.collaboration >= 4 && s.activation >= 3 && s.influence <= 4) personas.push("Rising Practical Implementer");
  if (s.evidence >= 5 && s.domain >= 4) personas.push("Scientific Authority");
  return personas.length ? personas : ["General Expert"];
}
function getConfidenceSummary(expert) {
  const counts = { A: 0, B: 0, C: 0, D: 0 };
  DIMENSIONS.forEach((d) => counts[expert.scores[d.key].confidence]++);
  if (counts.A + counts.B >= 7 && counts.D <= 1) return { label: "High", detail: "Most scores are validated or supported by good partial evidence." };
  if (counts.C + counts.D >= 5) return { label: "Low", detail: "Many scores are inferred or unknown; validation required." };
  return { label: "Medium", detail: "Mixed evidence quality; suitable for shortlisting with validation." };
}
function getTopDrivers(expert, objective) {
  const weights = WEIGHTS[objective];
  return DIMENSIONS.map((d) => ({ ...d, weighted: expert.scores[d.key].value * weights[d.key] })).sort((a, b) => b.weighted - a.weighted).slice(0, 4);
}
function bestUse(objective, expert) {
  const topic = expert.topics?.[0] || "the selected topic";
  const map = {
    Adoption: `Use for pathway adoption, peer-to-peer implementation and practical barrier mapping around ${topic}.`,
    Evidence: `Use for evidence interpretation, audit/RWE feasibility or outcomes discussion around ${topic}.`,
    Education: `Use for peer education, webinar faculty or content review around ${topic}.`,
    Policy: `Use for governance, guideline-informed discussion or system pathway shaping around ${topic}.`,
    "Market Access": `Use for value, access, pathway economics or procurement barrier discussion around ${topic}.`,
  };
  return map[objective];
}
function recommendedEngagement(objective) {
  return { Adoption: "Regional implementation workshop or peer-to-peer pathway discussion.", Evidence: "RWE feasibility discussion, audit review or evidence advisory meeting.", Education: "Webinar, faculty role, education programme or content review.", Policy: "Policy advisory board, governance workshop or system pathway roundtable.", "Market Access": "Value proposition discussion, procurement barrier mapping or access workshop." }[objective];
}
function scoreBadgeColour(score) { if (score >= 85) return "bg-orange-100 text-orange-900 border-orange-200"; if (score >= 70) return "bg-amber-100 text-amber-900 border-amber-200"; return "bg-rose-100 text-rose-800 border-rose-200"; }
function maturityColour(maturity) { return { Bronze: "bg-orange-50 text-orange-800 border-orange-200", Silver: "bg-slate-100 text-slate-800 border-slate-200", Gold: "bg-yellow-50 text-yellow-800 border-yellow-200", Platinum: "bg-indigo-50 text-indigo-800 border-indigo-200" }[maturity]; }
function confidenceColour(label) { return { High: "bg-orange-50 text-orange-800 border-orange-200", Medium: "bg-amber-50 text-amber-800 border-amber-200", Low: "bg-rose-50 text-rose-800 border-rose-200" }[label] || "bg-slate-50 text-slate-700 border-slate-200"; }
function memberById(team, id) { return team.find((m) => m.id === id); }
function getRaciMembers(expert, team, role) { return (expert.raci?.[role] || []).map((id) => memberById(team, id)).filter(Boolean); }
function alertRecipients(expert, team) {
  const ids = [...new Set([...(expert.raci?.Accountable || []), ...(expert.raci?.Responsible || [])])];
  return ids.map((id) => memberById(team, id)).filter((m) => m && m.status === "Active" && m.email);
}

function Card({ children, className = "" }) { return <div className={`rounded-3xl border border-orange-100 bg-white p-6 shadow-sm ${className}`}>{children}</div>; }
function SectionTitle({ children, subtitle }) { return <div className="mb-4"><div className="mb-2 h-1 w-14 rounded-full bg-[#FF9E18]" /><h2 className="text-2xl font-semibold text-slate-900">{children}</h2>{subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}</div>; }
function Button({ children, onClick, variant = "primary", type = "button" }) {
  const styles = variant === "primary" ? "bg-[#FF9E18] text-white hover:bg-[#e8890f] shadow-sm" : variant === "soft" ? "bg-orange-50 text-orange-900 hover:bg-orange-100" : "bg-white text-orange-900 border border-orange-200 hover:bg-orange-50";
  return <button type={type} onClick={onClick} className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${styles}`}>{children}</button>;
}
function Input({ label, value, onChange, placeholder, type = "text" }) { return <label className="block"><span className="text-sm font-medium text-slate-700">{label}</span><input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="mt-1 w-full rounded-xl border border-orange-100 px-3 py-2 text-sm outline-none focus:border-[#FF9E18] focus:ring-2 focus:ring-orange-100" /></label>; }
function Select({ label, value, onChange, children }) { return <label className="block"><span className="text-sm font-medium text-slate-700">{label}</span><select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-xl border border-orange-100 bg-white px-3 py-2 text-sm outline-none focus:border-[#FF9E18] focus:ring-2 focus:ring-orange-100">{children}</select></label>; }

function getInitials(name) { return (name || "Expert").split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join(""); }
function ExpertImagePlaceholder({ expert, size = "large" }) {
  const dimensions = size === "large" ? "h-28 w-28 text-3xl" : "h-16 w-16 text-xl";
  return <div className={`${dimensions} shrink-0 overflow-hidden rounded-3xl border border-orange-200 bg-gradient-to-br from-orange-100 via-white to-orange-50 shadow-sm`}><div className="flex h-full w-full flex-col items-center justify-center text-orange-900"><div className="font-bold">{getInitials(expert.name)}</div><div className="mt-1 text-[10px] font-medium uppercase tracking-wide text-orange-700">Image</div></div></div>;
}
function ScoreBar({ label, value, compact = false }) {
  const percentage = Math.max(0, Math.min(100, (Number(value || 0) / 5) * 100));
  return <div className={compact ? "space-y-1" : "space-y-2"}><div className="flex items-center justify-between gap-3"><span className={compact ? "text-xs font-medium text-slate-700" : "text-sm font-medium text-slate-800"}>{label}</span><span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-orange-900 shadow-sm">{value}/5</span></div><div className="h-2.5 overflow-hidden rounded-full bg-orange-100"><div className="h-full rounded-full bg-[#FF9E18] transition-all" style={{ width: `${percentage}%` }} /></div></div>;
}
function RadarChart({ expert }) {
  const size = 360;
  const center = size / 2;
  const maxRadius = 130;
  const levels = [1, 2, 3, 4, 5];
  const angleStep = (Math.PI * 2) / DIMENSIONS.length;
  function pointFor(index, value) {
    const angle = -Math.PI / 2 + index * angleStep;
    const radius = (value / 5) * maxRadius;
    return { x: center + Math.cos(angle) * radius, y: center + Math.sin(angle) * radius };
  }
  function polygonFor(value) {
    return DIMENSIONS.map((_, index) => { const point = pointFor(index, value); return `${point.x},${point.y}`; }).join(" ");
  }
  const scorePoints = DIMENSIONS.map((dimension, index) => { const point = pointFor(index, expert.scores[dimension.key].value); return `${point.x},${point.y}`; }).join(" ");
  return <Card><div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"><div><h3 className="text-lg font-semibold text-slate-900">Scoring radar</h3><p className="mt-1 text-sm text-slate-600">Visual overview of how this Expert scores across the 10 universal dimensions, each out of 5.</p></div><div className="rounded-2xl bg-orange-50 px-3 py-2 text-xs font-medium text-orange-900">Scale: 0–5</div></div><div className="mt-4 grid gap-6 lg:grid-cols-2"><div className="flex justify-center rounded-3xl bg-gradient-to-br from-orange-50 to-white p-4"><svg viewBox={`0 0 ${size} ${size}`} className="h-[360px] w-full max-w-[420px]" role="img" aria-label="Radar chart showing Expert scores out of five">{levels.map((level) => <polygon key={level} points={polygonFor(level)} fill="none" stroke="#fed7aa" strokeWidth="1" />)}{DIMENSIONS.map((dimension, index) => { const outer = pointFor(index, 5); const labelPoint = pointFor(index, 5.55); const anchor = labelPoint.x < center - 20 ? "end" : labelPoint.x > center + 20 ? "start" : "middle"; return <g key={dimension.key}><line x1={center} y1={center} x2={outer.x} y2={outer.y} stroke="#fed7aa" strokeWidth="1" /><text x={labelPoint.x} y={labelPoint.y} textAnchor={anchor} dominantBaseline="middle" fontSize="10" fontWeight="700" fill="#7a3b00">{dimension.label.split(" /")[0]}</text></g>; })}<polygon points={scorePoints} fill="#FF9E18" fillOpacity="0.28" stroke="#FF9E18" strokeWidth="3" />{DIMENSIONS.map((dimension, index) => { const point = pointFor(index, expert.scores[dimension.key].value); return <circle key={dimension.key} cx={point.x} cy={point.y} r="4" fill="#7a3b00" />; })}<circle cx={center} cy={center} r="3" fill="#7a3b00" /></svg></div><div className="grid content-center gap-3">{DIMENSIONS.map((dimension) => <ScoreBar key={dimension.key} label={dimension.label} value={expert.scores[dimension.key].value} compact />)}</div></div></Card>;
}

function RaciMatrix({ expert, team, updateExpert }) {
  const [role, setRole] = useState("Responsible");
  const [memberId, setMemberId] = useState(team.find((m) => m.status === "Active")?.id || "");
  const activeMembers = team.filter((m) => m.status === "Active");
  function addMember() { if (!memberId) return; const current = expert.raci?.[role] || []; if (current.includes(memberId)) return; updateExpert({ ...expert, raci: { ...expert.raci, [role]: [...current, memberId] } }); }
  function removeMember(raciRole, id) { updateExpert({ ...expert, raci: { ...expert.raci, [raciRole]: (expert.raci?.[raciRole] || []).filter((m) => m !== id) } }); }
  return <Card><div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between"><div><h3 className="text-lg font-semibold text-slate-900">RACI ownership</h3><p className="mt-1 text-sm text-slate-600">Assign team ownership for continuity of engagement. Accountable and Responsible members are the default alert recipients if engagement falls behind.</p></div><div className="grid min-w-[320px] gap-2 md:grid-cols-3"><Select label="RACI role" value={role} onChange={setRole}>{RACI_ROLES.map((r) => <option key={r}>{r}</option>)}</Select><Select label="Team member" value={memberId} onChange={setMemberId}>{activeMembers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</Select><div className="flex items-end"><Button onClick={addMember}>Add</Button></div></div></div><div className="mt-5 grid gap-3 md:grid-cols-4">{RACI_ROLES.map((r) => <div key={r} className="rounded-2xl border border-orange-100 bg-orange-50/50 p-4"><h4 className="font-semibold text-orange-900">{r}</h4><div className="mt-3 space-y-2">{getRaciMembers(expert, team, r).length === 0 && <p className="text-xs text-slate-500">No owner assigned.</p>}{getRaciMembers(expert, team, r).map((m) => <div key={m.id} className="rounded-xl bg-white p-3 text-xs shadow-sm"><div className="flex items-start justify-between gap-2"><div><p className="font-semibold text-slate-900">{m.name}</p><p className="text-slate-600">{m.email}</p><p className={m.status === "Active" ? "text-orange-700" : "text-rose-700"}>{m.status}</p></div><button onClick={() => removeMember(r, m.id)} className="rounded-full bg-orange-50 px-2 py-1 text-orange-900 hover:bg-orange-100">Remove</button></div></div>)}</div></div>)}</div></Card>;
}
function EngagementControls({ expert, team, updateExpert }) {
  const status = getEngagementStatus(expert);
  const recipients = alertRecipients(expert, team);
  function markEngagedToday() { const today = todayISO(); updateExpert({ ...expert, lastEngagement: today, nextEngagementDue: addDays(today, expert.cadenceDays), engagementNotes: `${expert.engagementNotes || ""}\n${today}: Engagement completed / logged.`.trim() }); }
  return <Card><div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between"><div><h3 className="text-lg font-semibold text-slate-900">Engagement continuity</h3><p className="mt-1 text-sm text-slate-600">Track cadence and identify who should be prompted if the Expert falls behind on stakeholder engagement.</p></div><span className={`rounded-full border px-3 py-1 text-xs font-medium ${status.tone}`}>{status.label}</span></div><div className="mt-4 grid gap-4 md:grid-cols-4"><Input label="Last engagement" type="date" value={expert.lastEngagement || ""} onChange={(v) => updateExpert({ ...expert, lastEngagement: v, nextEngagementDue: addDays(v, expert.cadenceDays) })} /><Input label="Cadence days" type="number" value={expert.cadenceDays || 60} onChange={(v) => updateExpert({ ...expert, cadenceDays: Number(v), nextEngagementDue: addDays(expert.lastEngagement, v) })} /><Input label="Next due" type="date" value={expert.nextEngagementDue || ""} onChange={(v) => updateExpert({ ...expert, nextEngagementDue: v })} /><div className="flex items-end"><Button onClick={markEngagedToday}>Mark engaged today</Button></div></div><textarea value={expert.engagementNotes || ""} onChange={(e) => updateExpert({ ...expert, engagementNotes: e.target.value })} placeholder="Continuity notes / follow-up actions" className="mt-4 min-h-[90px] w-full rounded-xl border border-orange-100 px-3 py-2 text-sm outline-none focus:border-[#FF9E18] focus:ring-2 focus:ring-orange-100" /><div className="mt-4 rounded-2xl bg-orange-50 p-4 text-sm text-orange-900"><strong>Status:</strong> {status.message}<br /><strong>Prompt recipients:</strong> {recipients.length ? recipients.map((m) => `${m.name} <${m.email}>`).join("; ") : "No active Accountable or Responsible owner with email."}</div></Card>;
}

function RegionalMap({ experts, selectedRegion, setSelectedRegion }) {
  const counts = useMemo(() => { const c = Object.fromEntries(REGIONS.map((r) => [r, 0])); experts.forEach((e) => { if (c[e.region] !== undefined) c[e.region] += 1; }); return c; }, [experts]);
  const mapRegions = [
    { region: "Scotland", d: "M170 20 C145 42 138 73 153 98 C165 120 160 148 139 166 C120 183 130 214 160 220 C188 226 207 204 205 174 C203 151 217 129 235 108 C253 88 239 55 212 41 C198 33 188 25 170 20 Z", labelX: 180, labelY: 103 },
    { region: "Northern Ireland", d: "M63 230 C40 237 28 258 35 282 C43 306 72 314 94 299 C114 285 118 257 101 240 C91 231 78 226 63 230 Z", labelX: 73, labelY: 269 },
    { region: "North East & Yorkshire", d: "M232 205 C207 215 195 242 202 270 C210 303 235 325 260 317 C284 310 298 280 291 248 C286 222 263 196 232 205 Z", labelX: 248, labelY: 263 },
    { region: "North West", d: "M158 230 C135 242 124 272 134 300 C145 332 178 346 202 326 C224 307 222 270 203 247 C191 232 174 222 158 230 Z", labelX: 174, labelY: 286 },
    { region: "Midlands", d: "M178 340 C150 352 139 383 153 409 C166 435 201 446 229 431 C257 416 270 385 258 362 C245 338 207 327 178 340 Z", labelX: 204, labelY: 389 },
    { region: "East of England", d: "M259 333 C243 360 251 397 278 418 C306 440 341 430 356 401 C371 371 357 336 327 321 C301 308 272 312 259 333 Z", labelX: 306, labelY: 376 },
    { region: "Wales", d: "M103 356 C77 367 60 394 68 424 C77 458 111 475 140 459 C164 445 168 409 152 381 C141 362 122 349 103 356 Z", labelX: 113, labelY: 418 },
    { region: "London", d: "M298 448 C284 453 279 468 287 480 C295 492 314 493 324 482 C335 469 328 451 313 447 C308 446 303 446 298 448 Z", labelX: 306, labelY: 469 },
    { region: "South West", d: "M108 470 C76 481 51 507 45 538 C39 568 62 589 96 581 C132 573 158 548 171 519 C184 490 151 456 108 470 Z", labelX: 105, labelY: 529 },
    { region: "South East", d: "M216 451 C190 469 180 502 195 531 C211 562 255 575 293 559 C327 545 345 513 334 486 C322 456 252 427 216 451 Z", labelX: 260, labelY: 516 },
  ];
  function fillFor(region) { const active = selectedRegion === region; const count = counts[region] || 0; if (active) return BRAND.orange; if (count > 0) return BRAND.orangeMid; return BRAND.orangeSoft; }
  function strokeFor(region) { const active = selectedRegion === region; const count = counts[region] || 0; if (active) return BRAND.orangeDark; if (count > 0) return BRAND.orange; return "#FDBA74"; }
  return <Card className="p-5"><div className="flex items-start justify-between gap-4"><div><h3 className="text-lg font-semibold text-slate-900">Interactive Regional Map</h3><p className="mt-1 text-sm text-slate-600">Click a region to filter the shortlist.</p></div><Button variant="soft" onClick={() => setSelectedRegion("All")}>All regions</Button></div><div className="mt-5 rounded-3xl bg-gradient-to-br from-orange-50 to-white p-4"><svg viewBox="0 0 400 620" className="h-[520px] w-full" role="img" aria-label="Interactive UK regional Expert map"><defs><filter id="mapShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#7a3b00" floodOpacity="0.16" /></filter></defs>{mapRegions.map((item) => { const count = counts[item.region] || 0; const active = selectedRegion === item.region; return <g key={item.region} className="cursor-pointer" onClick={() => setSelectedRegion(item.region)}><path d={item.d} fill={fillFor(item.region)} stroke={strokeFor(item.region)} strokeWidth={active ? 4 : 2} filter="url(#mapShadow)" className="transition-all duration-200 hover:opacity-80" /><circle cx={item.labelX} cy={item.labelY - 12} r="15" fill={active ? "#ffffff" : BRAND.orangeDark} /><text x={item.labelX} y={item.labelY - 7} textAnchor="middle" fontSize="13" fontWeight="800" fill={active ? BRAND.orangeDark : "#ffffff"}>{count}</text><text x={item.labelX} y={item.labelY + 15} textAnchor="middle" fontSize="12" fontWeight="700" fill={active ? "#ffffff" : "#431407"}>{item.region.split(" ").slice(0, 2).join(" ")}</text>{item.region.split(" ").length > 2 && <text x={item.labelX} y={item.labelY + 30} textAnchor="middle" fontSize="11" fontWeight="600" fill={active ? "#ffffff" : "#431407"}>{item.region.split(" ").slice(2).join(" ")}</text>}</g>; })}</svg></div><div className="mt-4 rounded-2xl bg-orange-50 p-3 text-xs text-orange-900">Selected region: <strong>{selectedRegion}</strong>.</div></Card>;
}

function Home({ setView, experts }) {
  const overdue = experts.filter((e) => getEngagementStatus(e).label === "Overdue").length;
  const dueSoon = experts.filter((e) => getEngagementStatus(e).label === "Due soon").length;
  return <div className="space-y-8"><div className="rounded-3xl bg-gradient-to-br from-[#FF9E18] via-[#f28c00] to-[#7a3b00] p-8 text-white shadow-lg"><div className="mb-4 inline-flex items-center rounded-full bg-white/15 px-4 py-2 text-sm font-bold tracking-wide text-white backdrop-blur">Smith+Nephew</div><p className="text-sm uppercase tracking-[0.2em] text-orange-100">KOL / Expert Activation Platform</p><h1 className="mt-3 max-w-4xl text-4xl font-semibold leading-tight">Find the right clinical Expert, assign ownership, and maintain continuity of engagement.</h1><p className="mt-4 max-w-3xl text-orange-50">Now includes RACI ownership, named team accountability, email visibility, visual scoring and engagement cadence alerts.</p></div><div className="grid gap-4 md:grid-cols-5">{[["Find Expert", "Search, map, score and rank Experts by objective.", "find"], ["Add Expert", "Create a structured Expert profile with RACI ownership.", "add"], ["Review Experts", "Inspect maturity, confidence and engagement status.", "review"], ["RACI & Team", "Manage team members and alert ownership.", "team"], ["Developer Spec", "Build logic and automation recommendations.", "spec"]].map(([title, desc, view]) => <button key={title} onClick={() => setView(view)} className="rounded-3xl border border-orange-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-md"><h3 className="text-lg font-semibold text-slate-900">{title}</h3><p className="mt-2 text-sm text-slate-600">{desc}</p></button>)}</div><div className="grid gap-4 md:grid-cols-5"><Card className="p-5"><div className="text-3xl font-semibold text-[#FF9E18]">{experts.length}</div><p className="text-sm text-slate-600">Experts</p></Card><Card className="p-5"><div className="text-3xl font-semibold text-[#FF9E18]">{REGIONS.length}</div><p className="text-sm text-slate-600">Regions</p></Card><Card className="p-5"><div className="text-3xl font-semibold text-[#FF9E18]">10</div><p className="text-sm text-slate-600">Scoring dimensions</p></Card><Card className="p-5"><div className="text-3xl font-semibold text-rose-600">{overdue}</div><p className="text-sm text-slate-600">Overdue engagements</p></Card><Card className="p-5"><div className="text-3xl font-semibold text-amber-600">{dueSoon}</div><p className="text-sm text-slate-600">Due in 14 days</p></Card></div></div>;
}

function AddExpert({ experts, setExperts, setView, team }) {
  const [form, setForm] = useState(BLANK_FORM);
  const [step, setStep] = useState(1);
  function updateScore(key, field, value) { setForm((prev) => ({ ...prev, scores: { ...prev.scores, [key]: { ...prev.scores[key], [field]: field === "value" ? Number(value) : value } } })); }
  function updateRaci(role, memberId) { setForm((prev) => ({ ...prev, raci: { ...prev.raci, [role]: memberId ? [memberId] : [] } })); }
  function saveExpert() { const newExpert = { ...form, id: `ex-${Date.now()}`, topics: form.topicsText.split(",").map((t) => t.trim()).filter(Boolean), nextEngagementDue: form.nextEngagementDue || addDays(form.lastEngagement || todayISO(), form.cadenceDays) }; delete newExpert.topicsText; setExperts([newExpert, ...experts]); setView("find"); }
  return <div className="space-y-6"><SectionTitle subtitle="Create a structured Expert profile, including the RACI ownership needed to maintain continuity.">Add Expert</SectionTitle><div className="flex gap-2">{[1, 2, 3, 4].map((n) => <button key={n} onClick={() => setStep(n)} className={`rounded-full px-4 py-2 text-sm font-medium ${step === n ? "bg-[#FF9E18] text-white" : "bg-orange-50 text-orange-900 hover:bg-orange-100"}`}>Step {n}</button>)}</div>{step === 1 && <Card><h3 className="mb-4 text-lg font-semibold">1. Basic Expert details</h3><div className="grid gap-4 md:grid-cols-2"><Input label="Expert name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="e.g. Dr Jane Smith" /><Input label="Job title" value={form.role} onChange={(v) => setForm({ ...form, role: v })} placeholder="e.g. Consultant Obstetrician" /><Input label="Organisation" value={form.organisation} onChange={(v) => setForm({ ...form, organisation: v })} placeholder="Trust / hospital / organisation" /><Select label="Region" value={form.region} onChange={(v) => setForm({ ...form, region: v })}>{REGIONS.map((r) => <option key={r}>{r}</option>)}</Select><Select label="Specialty" value={form.specialty} onChange={(v) => setForm({ ...form, specialty: v })}><option>Orthopaedics</option><option>Obstetrics</option></Select><Input label="Topic tags, comma separated" value={form.topicsText} onChange={(v) => setForm({ ...form, topicsText: v })} placeholder="SSI prevention, elective surgery" /></div><div className="mt-5 flex justify-end"><Button onClick={() => setStep(2)}>Next</Button></div></Card>}{step === 2 && <Card><h3 className="mb-4 text-lg font-semibold">2. Context, maturity and RACI ownership</h3><div className="grid gap-4 md:grid-cols-2"><Select label="Initial commercial purpose" value={form.initialPurpose} onChange={(v) => setForm({ ...form, initialPurpose: v })}>{OBJECTIVES.map((w) => <option key={w}>{w}</option>)}</Select><Select label="Profile maturity" value={form.maturity} onChange={(v) => setForm({ ...form, maturity: v })}>{Object.keys(MATURITY).map((m) => <option key={m}>{m}</option>)}</Select>{RACI_ROLES.map((r) => <Select key={r} label={`${r} owner`} value={form.raci[r]?.[0] || ""} onChange={(v) => updateRaci(r, v)}>{team.filter((m) => m.status === "Active").map((m) => <option key={m.id} value={m.id}>{m.name} — {m.email}</option>)}</Select>)}</div><div className="mt-4 rounded-2xl bg-orange-50 p-4 text-sm text-orange-900"><strong>{form.maturity}:</strong> {MATURITY[form.maturity]}</div><div className="mt-5 flex justify-between"><Button variant="soft" onClick={() => setStep(1)}>Back</Button><Button onClick={() => setStep(3)}>Next</Button></div></Card>}{step === 3 && <Card><h3 className="mb-4 text-lg font-semibold">3. Engagement continuity settings</h3><div className="grid gap-4 md:grid-cols-3"><Input label="Last engagement" type="date" value={form.lastEngagement} onChange={(v) => setForm({ ...form, lastEngagement: v, nextEngagementDue: addDays(v, form.cadenceDays) })} /><Input label="Cadence days" type="number" value={form.cadenceDays} onChange={(v) => setForm({ ...form, cadenceDays: Number(v), nextEngagementDue: addDays(form.lastEngagement || todayISO(), v) })} /><Input label="Next due date" type="date" value={form.nextEngagementDue} onChange={(v) => setForm({ ...form, nextEngagementDue: v })} /></div><textarea value={form.engagementNotes} onChange={(e) => setForm({ ...form, engagementNotes: e.target.value })} placeholder="Engagement continuity notes" className="mt-4 min-h-[90px] w-full rounded-xl border border-orange-100 px-3 py-2 text-sm outline-none focus:border-[#FF9E18] focus:ring-2 focus:ring-orange-100" /><div className="mt-5 flex justify-between"><Button variant="soft" onClick={() => setStep(2)}>Back</Button><Button onClick={() => setStep(4)}>Next</Button></div></Card>}{step === 4 && <div className="space-y-4"><Card><h3 className="text-lg font-semibold">4. Universal scoring</h3><p className="mt-1 text-sm text-slate-600">For each dimension, capture the numerical score plus source and confidence.</p></Card>{DIMENSIONS.map((d) => <Card key={d.key} className="p-5"><div className="mb-3 flex items-start justify-between gap-3"><div><h4 className="font-semibold text-slate-900">{d.label}</h4><p className="text-xs text-slate-500">Current selection: {SCORE_LABELS[d.key][form.scores[d.key].value]}</p></div><span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-900">Score {form.scores[d.key].value}/5</span></div><div className="grid gap-3 md:grid-cols-4"><label className="block md:col-span-2"><span className="text-sm font-medium text-slate-700">Score</span><select value={form.scores[d.key].value} onChange={(e) => updateScore(d.key, "value", e.target.value)} className="mt-1 w-full rounded-xl border border-orange-100 bg-white px-3 py-2 text-sm outline-none focus:border-[#FF9E18] focus:ring-2 focus:ring-orange-100">{SCORE_LABELS[d.key].map((label, index) => <option key={label} value={index}>{label}</option>)}</select></label><Select label="Source" value={form.scores[d.key].source} onChange={(v) => updateScore(d.key, "source", v)}>{SOURCE_OPTIONS.map((s) => <option key={s}>{s}</option>)}</Select><Select label="Confidence" value={form.scores[d.key].confidence} onChange={(v) => updateScore(d.key, "confidence", v)}>{CONFIDENCE_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</Select></div><textarea value={form.scores[d.key].note} onChange={(e) => updateScore(d.key, "note", e.target.value)} placeholder="Evidence note / rationale" className="mt-3 min-h-[70px] w-full rounded-xl border border-orange-100 px-3 py-2 text-sm outline-none focus:border-[#FF9E18] focus:ring-2 focus:ring-orange-100" /></Card>)}<div className="flex justify-between"><Button variant="soft" onClick={() => setStep(3)}>Back</Button><Button onClick={saveExpert}>Save Expert and Generate Profile</Button></div></div>}</div>;
}

function FindExpert({ experts, team, setSelectedExpert, setView }) {
  const [objective, setObjective] = useState("Adoption");
  const [specialty, setSpecialty] = useState("All");
  const [region, setRegion] = useState("All");
  const [query, setQuery] = useState("");
  const scored = useMemo(() => experts.filter((e) => specialty === "All" || e.specialty === specialty).filter((e) => region === "All" || e.region === region).filter((e) => `${e.name} ${e.role} ${e.organisation} ${e.region} ${e.specialty} ${e.topics?.join(" ")}`.toLowerCase().includes(query.toLowerCase())).map((e) => { const score = calculateScore(e, objective); const personas = assignPersonas(e); return { ...e, finalScore: score.percentage, caps: score.caps, personas }; }).sort((a, b) => b.finalScore - a.finalScore), [experts, objective, specialty, region, query]);
  return <div className="space-y-6"><SectionTitle subtitle="Select a commercial objective and region. Results now include engagement continuity and RACI ownership.">Find Expert</SectionTitle><div className="grid gap-6 lg:grid-cols-3"><Card className="lg:col-span-2 p-5"><div className="grid gap-4 md:grid-cols-4"><Select label="Commercial objective" value={objective} onChange={setObjective}>{OBJECTIVES.map((w) => <option key={w}>{w}</option>)}</Select><Select label="Specialty" value={specialty} onChange={setSpecialty}><option>All</option><option>Orthopaedics</option><option>Obstetrics</option></Select><Select label="Region" value={region} onChange={setRegion}><option>All</option>{REGIONS.map((r) => <option key={r}>{r}</option>)}</Select><Input label="Search topic/name" value={query} onChange={setQuery} placeholder="SSI, maternal safety..." /></div><div className="mt-4 rounded-2xl bg-orange-50 p-4 text-sm text-orange-900"><strong>{objective} lens:</strong> scoring is recalculated using objective-specific weights. RACI owners are shown to protect continuity.</div></Card><RegionalMap experts={experts} selectedRegion={region} setSelectedRegion={setRegion} /></div><div className="grid gap-4">{scored.map((e, index) => { const confidence = getConfidenceSummary(e); const status = getEngagementStatus(e); const accountable = getRaciMembers(e, team, "Accountable")[0]; return <button key={e.id} onClick={() => { setSelectedExpert({ expertId: e.id, objective }); setView("profile"); }} className="rounded-3xl border border-orange-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-md"><div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between"><div><div className="text-xs font-semibold uppercase tracking-wide text-orange-500">Rank #{index + 1} | {e.region}</div><h3 className="mt-1 text-xl font-semibold text-slate-900">{e.name}</h3><p className="text-sm text-slate-600">{e.role} | {e.organisation}</p><div className="mt-3 flex flex-wrap gap-2">{e.personas.slice(0, 2).map((p) => <span key={p} className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-900">{p}</span>)}<span className={`rounded-full border px-3 py-1 text-xs font-medium ${maturityColour(e.maturity)}`}>{e.maturity}</span><span className={`rounded-full border px-3 py-1 text-xs font-medium ${confidenceColour(confidence.label)}`}>Confidence: {confidence.label}</span><span className={`rounded-full border px-3 py-1 text-xs font-medium ${status.tone}`}>{status.label}</span></div><p className="mt-3 text-sm text-slate-700">{bestUse(objective, e)}</p><p className="mt-2 text-xs text-slate-500">Accountable: {accountable ? `${accountable.name} <${accountable.email}>` : "Not assigned"}</p></div><div className={`min-w-[105px] rounded-2xl border px-4 py-3 text-center ${scoreBadgeColour(e.finalScore)}`}><div className="text-3xl font-bold">{e.finalScore}%</div><div className="text-xs font-medium">{objective} fit</div></div></div>{e.caps.length > 0 && <p className="mt-3 text-xs text-rose-700">Cap applied: {e.caps[0]}</p>}</button>; })}{scored.length === 0 && <Card className="p-8 text-center text-slate-600">No Experts match the selected region/filter. Try All regions or add a new Expert.</Card>}</div></div>;
}

function Profile({ selectedExpert, experts, setExperts, team, setView }) {
  if (!selectedExpert) return null;
  const expert = experts.find((e) => e.id === selectedExpert.expertId);
  if (!expert) return null;
  const objective = selectedExpert.objective;
  const score = calculateScore(expert, objective);
  const personas = assignPersonas(expert);
  const confidence = getConfidenceSummary(expert);
  const drivers = getTopDrivers(expert, objective);
  function updateExpert(updated) { setExperts(experts.map((e) => e.id === updated.id ? updated : e)); }
  return <div className="space-y-6"><div className="flex items-center justify-between"><Button variant="soft" onClick={() => setView("find")}>Back to results</Button><Button variant="outline" onClick={() => window.print()}>Print / export view</Button></div><Card><div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between"><div className="flex flex-col gap-5 md:flex-row md:items-start"><ExpertImagePlaceholder expert={expert} /><div><p className="text-sm font-semibold uppercase tracking-wide text-orange-500">One-slide Expert profile draft</p><h1 className="mt-2 text-3xl font-semibold text-slate-900">{expert.name}</h1><p className="mt-1 text-slate-600">{expert.role} | {expert.organisation} | {expert.region}</p><p className="mt-2 max-w-2xl text-xs text-slate-500">Image placeholder included for future headshot upload or CRM / directory profile image integration.</p><div className="mt-4 flex flex-wrap gap-2">{personas.map((p) => <span key={p} className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-900">{p}</span>)}<span className={`rounded-full border px-3 py-1 text-xs font-medium ${maturityColour(expert.maturity)}`}>{expert.maturity}</span><span className={`rounded-full border px-3 py-1 text-xs font-medium ${confidenceColour(confidence.label)}`}>Profile confidence: {confidence.label}</span><span className={`rounded-full border px-3 py-1 text-xs font-medium ${getEngagementStatus(expert).tone}`}>{getEngagementStatus(expert).label}</span></div></div></div><div className={`rounded-3xl border px-6 py-4 text-center ${scoreBadgeColour(score.percentage)}`}><div className="text-4xl font-bold">{score.percentage}%</div><div className="text-sm font-medium">{objective} fit</div></div></div></Card><RadarChart expert={expert} /><RaciMatrix expert={expert} team={team} updateExpert={updateExpert} /><EngagementControls expert={expert} team={team} updateExpert={updateExpert} /><div className="grid gap-6 lg:grid-cols-3"><div className="space-y-6 lg:col-span-2"><Card><h3 className="text-lg font-semibold text-slate-900">Best current use</h3><p className="mt-2 text-slate-700">{bestUse(objective, expert)}</p></Card><Card><h3 className="text-lg font-semibold text-slate-900">Why this Expert?</h3><ul className="mt-3 space-y-2 text-sm text-slate-700">{drivers.map((d) => <li key={d.key}>• <strong>{d.label}:</strong> {expert.scores[d.key].value}/5 — {SCORE_LABELS[d.key][expert.scores[d.key].value].replace(/^\d — /, "")}</li>)}</ul></Card><Card><h3 className="text-lg font-semibold text-slate-900">Recommended engagement</h3><p className="mt-2 text-slate-700">{recommendedEngagement(objective)}</p></Card></div><div className="space-y-6"><Card><h3 className="text-lg font-semibold text-slate-900">Scoring logic</h3><p className="mt-2 text-sm text-slate-600">Objective selected: <strong>{objective}</strong></p><p className="mt-1 text-sm text-slate-600">Region mapped: <strong>{expert.region}</strong></p><p className="mt-1 text-sm text-slate-600">Caps applied: <strong>{score.caps.length ? score.caps.length : "None"}</strong></p>{score.caps.length > 0 && <ul className="mt-3 space-y-1 text-xs text-rose-700">{score.caps.map((c) => <li key={c}>• {c}</li>)}</ul>}</Card><Card><h3 className="text-lg font-semibold text-slate-900">Confidence</h3><p className="mt-2 text-sm text-slate-700"><strong>{confidence.label}:</strong> {confidence.detail}</p></Card><Card><h3 className="text-lg font-semibold text-slate-900">Next best action</h3><p className="mt-2 text-sm text-slate-700">{expert.maturity === "Bronze" ? "Medical to validate profile before engagement planning." : expert.maturity === "Silver" ? "Medical review recommended before external engagement." : "Proceed through standard business need and compliance approval."}</p></Card></div></div><Card><h3 className="text-lg font-semibold text-slate-900">Full score, source and confidence breakdown</h3><p className="mt-1 text-sm text-slate-600">Each dimension is shown visually on a 0–5 scale, with source, confidence and rationale retained below.</p><div className="mt-4 grid gap-3">{DIMENSIONS.map((d) => { const item = expert.scores[d.key]; return <div key={d.key} className="rounded-2xl border border-orange-100 bg-orange-50/50 p-4"><ScoreBar label={d.label} value={item.value} /><p className="mt-2 text-xs text-slate-600">{SCORE_LABELS[d.key][item.value]}</p><div className="mt-3 flex flex-wrap gap-2"><span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700">Source: {item.source}</span><span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700">Confidence: {item.confidence}</span></div>{item.note && <p className="mt-2 text-sm text-slate-700">{item.note}</p>}</div>; })}</div></Card></div>;
}

function ReviewExperts({ experts, team, setSelectedExpert, setView }) {
  return <div className="space-y-6"><SectionTitle subtitle="Review maturity, confidence, region, RACI ownership and engagement continuity across the Expert database.">Review Experts</SectionTitle><div className="grid gap-4">{experts.map((e) => { const confidence = getConfidenceSummary(e); const status = getEngagementStatus(e); const accountable = getRaciMembers(e, team, "Accountable")[0]; const responsible = getRaciMembers(e, team, "Responsible")[0]; return <Card key={e.id} className="p-5"><div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"><div><h3 className="text-xl font-semibold text-slate-900">{e.name}</h3><p className="text-sm text-slate-600">{e.specialty} | {e.region} | {e.topics?.join(", ")}</p><div className="mt-3 flex flex-wrap gap-2"><span className={`rounded-full border px-3 py-1 text-xs font-medium ${maturityColour(e.maturity)}`}>{e.maturity}</span><span className={`rounded-full border px-3 py-1 text-xs font-medium ${confidenceColour(confidence.label)}`}>Confidence: {confidence.label}</span><span className={`rounded-full border px-3 py-1 text-xs font-medium ${status.tone}`}>{status.label}</span><span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-900">Region: {e.region}</span></div><p className="mt-3 text-sm text-slate-600">Accountable: {accountable ? `${accountable.name} <${accountable.email}>` : "Not assigned"}</p><p className="text-sm text-slate-600">Responsible: {responsible ? `${responsible.name} <${responsible.email}>` : "Not assigned"}</p></div><Button onClick={() => { setSelectedExpert({ expertId: e.id, objective: e.initialPurpose }); setView("profile"); }}>Open Profile</Button></div></Card>; })}</div></div>;
}

function TeamRaci({ team, setTeam, experts, setExperts }) {
  const [form, setForm] = useState({ name: "", role: "", email: "", status: "Active" });
  function addMember() { if (!form.name || !form.email) return; setTeam([{ ...form, id: `tm-${Date.now()}` }, ...team]); setForm({ name: "", role: "", email: "", status: "Active" }); }
  function updateMember(updated) { setTeam(team.map((m) => m.id === updated.id ? updated : m)); }
  function removeMember(id) { setTeam(team.filter((m) => m.id !== id)); setExperts(experts.map((e) => ({ ...e, raci: Object.fromEntries(RACI_ROLES.map((r) => [r, (e.raci?.[r] || []).filter((m) => m !== id)])) }))); }
  const ownershipRows = experts.flatMap((e) => RACI_ROLES.flatMap((r) => (e.raci?.[r] || []).map((memberId) => ({ expert: e, role: r, member: memberById(team, memberId) })))).filter((row) => row.member);
  return <div className="space-y-6"><SectionTitle subtitle="Manage the team directory used across all Expert RACI assignments. If someone leaves, mark inactive or remove them and the platform updates ownership visibility.">RACI & Team</SectionTitle><Card><h3 className="text-lg font-semibold text-slate-900">Add team member</h3><div className="mt-4 grid gap-4 md:grid-cols-5"><Input label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Team member name" /><Input label="Role" value={form.role} onChange={(v) => setForm({ ...form, role: v })} placeholder="Business / Medical role" /><Input label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="name@example.com" /><Select label="Status" value={form.status} onChange={(v) => setForm({ ...form, status: v })}><option>Active</option><option>Inactive</option></Select><div className="flex items-end"><Button onClick={addMember}>Add member</Button></div></div></Card><div className="grid gap-4">{team.map((m) => <Card key={m.id} className="p-5"><div className="grid gap-4 md:grid-cols-5"><Input label="Name" value={m.name} onChange={(v) => updateMember({ ...m, name: v })} /><Input label="Role" value={m.role} onChange={(v) => updateMember({ ...m, role: v })} /><Input label="Email" value={m.email} onChange={(v) => updateMember({ ...m, email: v })} /><Select label="Status" value={m.status} onChange={(v) => updateMember({ ...m, status: v })}><option>Active</option><option>Inactive</option></Select><div className="flex items-end gap-2"><Button variant="soft" onClick={() => updateMember({ ...m, status: m.status === "Active" ? "Inactive" : "Active" })}>{m.status === "Active" ? "Deactivate" : "Reactivate"}</Button><Button variant="outline" onClick={() => removeMember(m.id)}>Remove</Button></div></div></Card>)}</div><Card><h3 className="text-lg font-semibold text-slate-900">Current RACI allocation summary</h3><div className="mt-4 grid gap-3">{ownershipRows.map((row, idx) => <div key={`${row.expert.id}-${row.role}-${row.member.id}-${idx}`} className="rounded-2xl border border-orange-100 bg-orange-50/50 p-4 text-sm"><strong>{row.member.name}</strong> is <strong>{row.role}</strong> for <strong>{row.expert.name}</strong> — {row.member.email} <span className={row.member.status === "Active" ? "text-orange-700" : "text-rose-700"}>({row.member.status})</span></div>)}{ownershipRows.length === 0 && <p className="text-sm text-slate-600">No RACI allocations yet.</p>}</div></Card></div>;
}

function DeveloperSpec() {
  return <div className="space-y-6"><SectionTitle subtitle="Developer-facing specification including RACI ownership, engagement continuity and automation hand-off.">Developer Build Spec</SectionTitle><SpecCard title="1. Product purpose">The platform identifies the most appropriate Expert for a commercial or medical objective, while ensuring named team ownership exists for continuity of engagement.</SpecCard><SpecCard title="2. RACI ownership model">Each Expert stores Responsible, Accountable, Consulted and Informed member IDs. Team members have name, role, email and active/inactive status. Accountable and Responsible are treated as default prompt recipients.</SpecCard><SpecCard title="3. Engagement cadence model">Each Expert stores last engagement date, cadence days, next engagement due date and continuity notes. Status is calculated as On track, Due soon, Overdue or No due date.</SpecCard><SpecCard title="4. Prompt automation recommendation">In production, overdue and due-soon records should be surfaced to Power Automate, Dynamics/CRM or Microsoft Graph so the Accountable and Responsible owners receive email or Teams prompts. This prototype shows recipients but does not send emails.</SpecCard><SpecCard title="5. People movement handling">If a team member leaves, mark them Inactive to preserve history or remove them to clear assignments. Profiles show inactive owners so gaps can be resolved before engagement continuity is lost.</SpecCard><SpecCard title="6. Visual scoring">Expert profiles include an image placeholder, radar chart and 0–5 visual score bars for each universal scoring dimension.</SpecCard><SpecCard title="7. Dynamic scoring">When the user selects an objective, the platform loads the correct weighting table, calculates objective fit, applies caps, assigns personas and sorts the Expert list.</SpecCard><SpecCard title="8. Production recommendation">A production build should use proper authentication, user directory lookup, audit logs, permissioning, CRM integration and compliant approval workflows before external engagement is triggered.</SpecCard></div>;
}
function SpecCard({ title, children }) { return <Card><h3 className="text-lg font-semibold text-slate-900">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-700">{children}</p></Card>; }

export default function App() {
  const [experts, setExperts] = useState(INITIAL_EXPERTS);
  const [team, setTeam] = useState(INITIAL_TEAM);
  const [view, setView] = useState("home");
  const [selectedExpert, setSelectedExpert] = useState(null);
  const nav = [["home", "Home"], ["find", "Find Expert"], ["add", "Add Expert"], ["review", "Review"], ["team", "RACI & Team"], ["spec", "Developer Spec"]];
  return <div className="min-h-screen bg-orange-50/40 text-slate-900"><div className="border-b border-orange-100 bg-white/90 backdrop-blur"><div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between"><div><div className="text-lg font-bold text-[#FF9E18]">Smith+Nephew Expert Activation MVP</div><div className="text-xs text-slate-500">Obstetrics & Orthopaedics | Dynamic scoring, regional map, RACI ownership and visual Expert profiles</div></div><div className="flex flex-wrap gap-2">{nav.map(([key, label]) => <button key={key} onClick={() => setView(key)} className={`rounded-full px-3 py-2 text-sm font-medium transition ${view === key ? "bg-[#FF9E18] text-white shadow-sm" : "bg-orange-50 text-orange-900 hover:bg-orange-100"}`}>{label}</button>)}</div></div></div><main className="mx-auto max-w-7xl px-4 py-8">{view === "home" && <Home setView={setView} experts={experts} />}{view === "add" && <AddExpert experts={experts} setExperts={setExperts} setView={setView} team={team} />}{view === "find" && <FindExpert experts={experts} team={team} setSelectedExpert={setSelectedExpert} setView={setView} />}{view === "profile" && <Profile selectedExpert={selectedExpert} experts={experts} setExperts={setExperts} team={team} setView={setView} />}{view === "review" && <ReviewExperts experts={experts} team={team} setSelectedExpert={setSelectedExpert} setView={setView} />}{view === "team" && <TeamRaci team={team} setTeam={setTeam} experts={experts} setExperts={setExperts} />}{view === "spec" && <DeveloperSpec />}</main></div>;
}