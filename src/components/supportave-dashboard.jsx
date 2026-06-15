import { useState, useMemo } from "react";

// ── Seed data ──────────────────────────────────────────────────────────────
const SEED_LEADS = [
  { id: 1,  company: "Arketa",        platform: "YC",       service: "Support",   status: "Follow-up",   contact: "founders@arketa.co",       notes: "Replied, interested", date: "2026-06-10", value: 800  },
  { id: 2,  company: "Confido",       platform: "YC",       service: "Ads",       status: "Emailed",     contact: "hello@confido.ai",          notes: "Sent audit offer",    date: "2026-06-12", value: 1000 },
  { id: 3,  company: "HealthStart",   platform: "Wellfound", service: "Web Dev",  status: "Call Booked", contact: "cto@healthstart.io",        notes: "Call Thu 3pm",        date: "2026-06-08", value: 3500 },
  { id: 4,  company: "FlowMerchant",  platform: "Upwork",   service: "Ads",       status: "Proposal",    contact: "upwork job #1938822",       notes: "Submitted proposal",  date: "2026-06-13", value: 600  },
  { id: 5,  company: "NexaAI",        platform: "Clutch",   service: "Support",   status: "Won",         contact: "mike@nexaai.com",          notes: "Signed. Starts July", date: "2026-06-05", value: 1200 },
  { id: 6,  company: "StoreSpark",    platform: "Fiverr",   service: "Web Dev",   status: "Proposal",    contact: "fiverr order #FF2291",      notes: "Revisions requested", date: "2026-06-14", value: 450  },
  { id: 7,  company: "MediQueue",     platform: "LinkedIn", service: "Support",   status: "Emailed",     contact: "sarah@mediqueue.com",       notes: "No reply yet",        date: "2026-06-11", value: 900  },
  { id: 8,  company: "PivotSaaS",     platform: "YC",       service: "Ads",       status: "Lost",        contact: "team@pivotsaas.com",        notes: "Went with in-house",  date: "2026-06-01", value: 1500 },
  { id: 9,  company: "GreenCart",     platform: "Upwork",   service: "Web Dev",   status: "Won",         contact: "upwork job #1872001",       notes: "Delivered + review",  date: "2026-05-28", value: 2200 },
  { id: 10, company: "LaunchPad",     platform: "Wellfound", service: "Ads",      status: "Follow-up",   contact: "cmo@launchpad.vc",         notes: "Send case study",     date: "2026-06-09", value: 1100 },
];

const STATUSES = ["Emailed", "Follow-up", "Call Booked", "Proposal", "Won", "Lost"];
const PLATFORMS = ["All", "YC", "Upwork", "Wellfound", "Clutch", "LinkedIn", "Fiverr", "GoodFirms", "DesignRush", "PeoplePerHour", "Legiit"];
const SERVICES  = ["All", "Web Dev", "Ads", "Support"];

const STATUS_META = {
  "Emailed":     { color: "#93C5FD", bg: "#1e3a5f", dot: "#60A5FA" },
  "Follow-up":   { color: "#FCD34D", bg: "#3d2e0e", dot: "#F59E0B" },
  "Call Booked": { color: "#6EE7B7", bg: "#064e3b", dot: "#10B981" },
  "Proposal":    { color: "#C4B5FD", bg: "#2e1a5c", dot: "#8B5CF6" },
  "Won":         { color: "#6EE7B7", bg: "#052e16", dot: "#22C55E" },
  "Lost":        { color: "#FCA5A5", bg: "#3b0a0a", dot: "#EF4444" },
};

const PLATFORM_COLORS = {
  "YC":          "#F97316",
  "Upwork":      "#14A800",
  "Wellfound":   "#3B82F6",
  "Clutch":      "#E11D48",
  "LinkedIn":    "#0A66C2",
  "Fiverr":      "#1DBF73",
  "GoodFirms":   "#9333EA",
  "DesignRush":  "#F59E0B",
  "PeoplePerHour":"#EC4899",
  "Legiit":      "#06B6D4",
};

// ── Tiny components ────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const m = STATUS_META[status] || { color: "#9CA3AF", bg: "#1f2937", dot: "#6B7280" };
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"3px 10px", borderRadius:20, background:m.bg, color:m.color, fontSize:11, fontWeight:600, letterSpacing:"0.03em", whiteSpace:"nowrap" }}>
      <span style={{ width:6, height:6, borderRadius:"50%", background:m.dot, flexShrink:0 }} />
      {status}
    </span>
  );
}

function PlatformPill({ platform }) {
  const c = PLATFORM_COLORS[platform] || "#6B7280";
  return (
    <span style={{ display:"inline-block", padding:"2px 9px", borderRadius:12, border:`1px solid ${c}44`, color:c, fontSize:11, fontWeight:700, background:`${c}15` }}>
      {platform}
    </span>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{ background:"#111827", border:"1px solid #1f2937", borderRadius:12, padding:"18px 22px", minWidth:130 }}>
      <div style={{ fontSize:11, color:"#6B7280", fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:6 }}>{label}</div>
      <div style={{ fontSize:28, fontWeight:800, color: accent || "#F9FAFB", lineHeight:1 }}>{value}</div>
      {sub && <div style={{ fontSize:12, color:"#4B5563", marginTop:5 }}>{sub}</div>}
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────
export default function Dashboard() {
  const [leads, setLeads]               = useState(SEED_LEADS);
  const [filterPlatform, setFilterPlatform] = useState("All");
  const [filterService, setFilterService]   = useState("All");
  const [filterStatus, setFilterStatus]     = useState("All");
  const [search, setSearch]             = useState("");
  const [sortBy, setSortBy]             = useState("date");
  const [sortDir, setSortDir]           = useState("desc");
  const [editing, setEditing]           = useState(null);   // lead id being edited
  const [showAdd, setShowAdd]           = useState(false);
  const [activeTab, setActiveTab]       = useState("pipeline"); // pipeline | kanban | stats
  const [editForm, setEditForm]         = useState({});
  const [newForm, setNewForm]           = useState({ company:"", platform:"YC", service:"Support", status:"Emailed", contact:"", notes:"", date: new Date().toISOString().slice(0,10), value:0 });

  // ── Derived data ──────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let d = [...leads];
    if (filterPlatform !== "All") d = d.filter(l => l.platform === filterPlatform);
    if (filterService  !== "All") d = d.filter(l => l.service  === filterService);
    if (filterStatus   !== "All") d = d.filter(l => l.status   === filterStatus);
    if (search.trim())            d = d.filter(l => l.company.toLowerCase().includes(search.toLowerCase()) || l.contact.toLowerCase().includes(search.toLowerCase()) || l.notes.toLowerCase().includes(search.toLowerCase()));
    d.sort((a,b) => {
      let av = a[sortBy], bv = b[sortBy];
      if (sortBy === "value") { av = Number(av); bv = Number(bv); }
      if (av < bv) return sortDir === "asc" ? -1 :  1;
      if (av > bv) return sortDir === "asc" ?  1 : -1;
      return 0;
    });
    return d;
  }, [leads, filterPlatform, filterService, filterStatus, search, sortBy, sortDir]);

  const stats = useMemo(() => {
    const won       = leads.filter(l => l.status === "Won");
    const active    = leads.filter(l => !["Won","Lost"].includes(l.status));
    const followUp  = leads.filter(l => l.status === "Follow-up");
    const pipeline  = active.reduce((s,l) => s + Number(l.value), 0);
    const mrr       = won.reduce((s,l) => s + Number(l.value), 0);
    return { won: won.length, active: active.length, followUp: followUp.length, pipeline, mrr };
  }, [leads]);

  // Platform breakdown
  const byPlatform = useMemo(() => {
    const map = {};
    leads.forEach(l => { map[l.platform] = (map[l.platform]||0)+1; });
    return Object.entries(map).sort((a,b)=>b[1]-a[1]);
  }, [leads]);

  // Kanban columns
  const kanban = useMemo(() => {
    const cols = {};
    STATUSES.forEach(s => { cols[s] = filtered.filter(l => l.status === s); });
    return cols;
  }, [filtered]);

  // ── Handlers ─────────────────────────────────────────────────────────
  function toggleSort(col) {
    if (sortBy === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortBy(col); setSortDir("asc"); }
  }

  function startEdit(lead) {
    setEditForm({ ...lead });
    setEditing(lead.id);
  }

  function saveEdit() {
    setLeads(ls => ls.map(l => l.id === editing ? { ...editForm, value: Number(editForm.value) } : l));
    setEditing(null);
  }

  function deleteLead(id) {
    setLeads(ls => ls.filter(l => l.id !== id));
  }

  function addLead() {
    const id = Math.max(0, ...leads.map(l=>l.id)) + 1;
    setLeads(ls => [...ls, { ...newForm, id, value: Number(newForm.value) }]);
    setNewForm({ company:"", platform:"YC", service:"Support", status:"Emailed", contact:"", notes:"", date: new Date().toISOString().slice(0,10), value:0 });
    setShowAdd(false);
  }

  function updateStatus(id, status) {
    setLeads(ls => ls.map(l => l.id === id ? { ...l, status } : l));
  }

  // ── Styles ────────────────────────────────────────────────────────────
  const S = {
    wrap:    { fontFamily:"'Inter', system-ui, sans-serif", background:"#0a0f1a", minHeight:"100vh", color:"#F9FAFB", padding:"0 0 40px" },
    header:  { background:"#0d1321", borderBottom:"1px solid #1f2937", padding:"18px 28px", display:"flex", alignItems:"center", justifyContent:"space-between" },
    logo:    { fontWeight:800, fontSize:20, color:"#60A5FA", letterSpacing:"-0.02em" },
    logoSub: { fontSize:11, color:"#4B5563", fontWeight:500, marginLeft:6 },
    tabs:    { display:"flex", gap:2, background:"#111827", border:"1px solid #1f2937", borderRadius:10, padding:3 },
    tab:     (active) => ({ padding:"7px 18px", borderRadius:8, fontSize:12, fontWeight:600, cursor:"pointer", border:"none", background: active ? "#1D4ED8" : "transparent", color: active ? "#fff" : "#6B7280", transition:"all 0.15s" }),
    body:    { padding:"24px 28px" },
    row:     { display:"flex", gap:12, flexWrap:"wrap", marginBottom:20 },
    input:   { background:"#111827", border:"1px solid #1f2937", borderRadius:8, color:"#F9FAFB", padding:"8px 12px", fontSize:13, outline:"none", width:"100%" },
    select:  { background:"#111827", border:"1px solid #1f2937", borderRadius:8, color:"#F9FAFB", padding:"8px 12px", fontSize:13, outline:"none" },
    btn:     (c="#1D4ED8") => ({ background:c, color:"#fff", border:"none", borderRadius:8, padding:"8px 16px", fontSize:12, fontWeight:600, cursor:"pointer" }),
    ghost:   { background:"transparent", color:"#6B7280", border:"1px solid #1f2937", borderRadius:8, padding:"8px 14px", fontSize:12, fontWeight:600, cursor:"pointer" },
    table:   { width:"100%", borderCollapse:"collapse", fontSize:13 },
    th:      (active) => ({ padding:"10px 14px", textAlign:"left", fontSize:11, fontWeight:700, color: active ? "#60A5FA" : "#6B7280", letterSpacing:"0.06em", textTransform:"uppercase", cursor:"pointer", userSelect:"none", borderBottom:"1px solid #1f2937", whiteSpace:"nowrap" }),
    td:      { padding:"11px 14px", borderBottom:"1px solid #111827", verticalAlign:"middle" },
    card:    { background:"#0d1321", border:"1px solid #1f2937", borderRadius:12, padding:"14px", marginBottom:8, cursor:"grab" },
  };

  const SortIcon = ({col}) => {
    if (sortBy !== col) return <span style={{color:"#374151", marginLeft:4}}>⇅</span>;
    return <span style={{color:"#60A5FA", marginLeft:4}}>{sortDir==="asc" ? "↑" : "↓"}</span>;
  };

  // ── Edit modal ────────────────────────────────────────────────────────
  const EditModal = () => (
    <div style={{ position:"fixed", inset:0, background:"#000a", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ background:"#111827", border:"1px solid #1f2937", borderRadius:16, padding:28, width:480, maxWidth:"95vw" }}>
        <div style={{ fontWeight:700, fontSize:16, marginBottom:20, color:"#F9FAFB" }}>Edit Lead</div>
        {[["Company","company"],["Contact","contact"],["Notes","notes"]].map(([lbl,key]) => (
          <div key={key} style={{ marginBottom:12 }}>
            <div style={{ fontSize:11, color:"#6B7280", marginBottom:4, fontWeight:600 }}>{lbl.toUpperCase()}</div>
            <input style={S.input} value={editForm[key]||""} onChange={e=>setEditForm(f=>({...f,[key]:e.target.value}))} />
          </div>
        ))}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
          <div>
            <div style={{ fontSize:11, color:"#6B7280", marginBottom:4, fontWeight:600 }}>PLATFORM</div>
            <select style={{...S.select,width:"100%"}} value={editForm.platform||""} onChange={e=>setEditForm(f=>({...f,platform:e.target.value}))}>
              {PLATFORMS.filter(p=>p!=="All").map(p=><option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <div style={{ fontSize:11, color:"#6B7280", marginBottom:4, fontWeight:600 }}>SERVICE</div>
            <select style={{...S.select,width:"100%"}} value={editForm.service||""} onChange={e=>setEditForm(f=>({...f,service:e.target.value}))}>
              {SERVICES.filter(s=>s!=="All").map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <div style={{ fontSize:11, color:"#6B7280", marginBottom:4, fontWeight:600 }}>STATUS</div>
            <select style={{...S.select,width:"100%"}} value={editForm.status||""} onChange={e=>setEditForm(f=>({...f,status:e.target.value}))}>
              {STATUSES.map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <div style={{ fontSize:11, color:"#6B7280", marginBottom:4, fontWeight:600 }}>VALUE ($/mo)</div>
            <input style={S.input} type="number" value={editForm.value||0} onChange={e=>setEditForm(f=>({...f,value:e.target.value}))} />
          </div>
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
          <button style={S.ghost} onClick={()=>setEditing(null)}>Cancel</button>
          <button style={S.btn()} onClick={saveEdit}>Save Changes</button>
        </div>
      </div>
    </div>
  );

  // ── Add modal ─────────────────────────────────────────────────────────
  const AddModal = () => (
    <div style={{ position:"fixed", inset:0, background:"#000a", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ background:"#111827", border:"1px solid #1f2937", borderRadius:16, padding:28, width:480, maxWidth:"95vw" }}>
        <div style={{ fontWeight:700, fontSize:16, marginBottom:20, color:"#F9FAFB" }}>Add New Lead</div>
        {[["Company","company","text"],["Contact","contact","text"],["Notes","notes","text"]].map(([lbl,key,type]) => (
          <div key={key} style={{ marginBottom:12 }}>
            <div style={{ fontSize:11, color:"#6B7280", marginBottom:4, fontWeight:600 }}>{lbl.toUpperCase()}</div>
            <input style={S.input} type={type} value={newForm[key]||""} onChange={e=>setNewForm(f=>({...f,[key]:e.target.value}))} placeholder={lbl} />
          </div>
        ))}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
          <div>
            <div style={{ fontSize:11, color:"#6B7280", marginBottom:4, fontWeight:600 }}>PLATFORM</div>
            <select style={{...S.select,width:"100%"}} value={newForm.platform} onChange={e=>setNewForm(f=>({...f,platform:e.target.value}))}>
              {PLATFORMS.filter(p=>p!=="All").map(p=><option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <div style={{ fontSize:11, color:"#6B7280", marginBottom:4, fontWeight:600 }}>SERVICE</div>
            <select style={{...S.select,width:"100%"}} value={newForm.service} onChange={e=>setNewForm(f=>({...f,service:e.target.value}))}>
              {SERVICES.filter(s=>s!=="All").map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <div style={{ fontSize:11, color:"#6B7280", marginBottom:4, fontWeight:600 }}>STATUS</div>
            <select style={{...S.select,width:"100%"}} value={newForm.status} onChange={e=>setNewForm(f=>({...f,status:e.target.value}))}>
              {STATUSES.map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <div style={{ fontSize:11, color:"#6B7280", marginBottom:4, fontWeight:600 }}>VALUE ($/mo)</div>
            <input style={S.input} type="number" value={newForm.value} onChange={e=>setNewForm(f=>({...f,value:e.target.value}))} />
          </div>
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
          <button style={S.ghost} onClick={()=>setShowAdd(false)}>Cancel</button>
          <button style={S.btn("#16A34A")} onClick={addLead} disabled={!newForm.company}>Add Lead</button>
        </div>
      </div>
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div style={S.wrap}>
      {editing && <EditModal />}
      {showAdd && <AddModal />}

      {/* HEADER */}
      <div style={S.header}>
        <div style={{ display:"flex", alignItems:"center", gap:0 }}>
          <span style={S.logo}>Supportave</span>
          <span style={S.logoSub}>CRM</span>
        </div>
        <div style={S.tabs}>
          {["pipeline","kanban","stats"].map(t => (
            <button key={t} style={S.tab(activeTab===t)} onClick={()=>setActiveTab(t)}>
              {t === "pipeline" ? "📋 Pipeline" : t === "kanban" ? "🗂 Kanban" : "📊 Stats"}
            </button>
          ))}
        </div>
        <button style={S.btn("#16A34A")} onClick={()=>setShowAdd(true)}>+ Add Lead</button>
      </div>

      <div style={S.body}>

        {/* STAT CARDS */}
        <div style={{ display:"flex", gap:12, flexWrap:"wrap", marginBottom:24 }}>
          <StatCard label="Active Leads"    value={stats.active}                               sub="In pipeline"              accent="#60A5FA" />
          <StatCard label="Need Follow-up"  value={stats.followUp}                             sub="Action required"          accent="#F59E0B" />
          <StatCard label="Clients Won"     value={stats.won}                                  sub="All time"                 accent="#22C55E" />
          <StatCard label="Pipeline Value"  value={`$${stats.pipeline.toLocaleString()}`}      sub="Active deals"             accent="#A78BFA" />
          <StatCard label="Monthly Revenue" value={`$${stats.mrr.toLocaleString()}/mo`}        sub="From won clients"         accent="#34D399" />
          <StatCard label="Total Leads"     value={leads.length}                               sub="Across all platforms"     accent="#F9FAFB" />
        </div>

        {/* FILTERS */}
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:20, alignItems:"center" }}>
          <input style={{ ...S.input, width:200 }} placeholder="🔍  Search company, contact…" value={search} onChange={e=>setSearch(e.target.value)} />
          <select style={S.select} value={filterPlatform} onChange={e=>setFilterPlatform(e.target.value)}>
            {PLATFORMS.map(p=><option key={p}>{p}</option>)}
          </select>
          <select style={S.select} value={filterService} onChange={e=>setFilterService(e.target.value)}>
            {SERVICES.map(s=><option key={s}>{s}</option>)}
          </select>
          <select style={S.select} value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}>
            <option value="All">All Statuses</option>
            {STATUSES.map(s=><option key={s}>{s}</option>)}
          </select>
          <span style={{ fontSize:12, color:"#4B5563", marginLeft:4 }}>{filtered.length} leads</span>
        </div>

        {/* ── PIPELINE TAB ─────────────────────────────────────────────── */}
        {activeTab === "pipeline" && (
          <div style={{ overflowX:"auto" }}>
            <table style={S.table}>
              <thead>
                <tr style={{ background:"#0d1321" }}>
                  <th style={S.th(sortBy==="company")} onClick={()=>toggleSort("company")}>Company <SortIcon col="company"/></th>
                  <th style={S.th(false)}>Platform</th>
                  <th style={S.th(false)}>Service</th>
                  <th style={S.th(sortBy==="status")} onClick={()=>toggleSort("status")}>Status <SortIcon col="status"/></th>
                  <th style={S.th(false)}>Contact</th>
                  <th style={S.th(false)}>Notes</th>
                  <th style={S.th(sortBy==="value")} onClick={()=>toggleSort("value")}>Value <SortIcon col="value"/></th>
                  <th style={S.th(sortBy==="date")} onClick={()=>toggleSort("date")}>Date <SortIcon col="date"/></th>
                  <th style={S.th(false)}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((l, i) => (
                  <tr key={l.id} style={{ background: i%2===0 ? "#0a0f1a" : "#0d1321" }}>
                    <td style={S.td}><span style={{ fontWeight:700, color:"#F9FAFB" }}>{l.company}</span></td>
                    <td style={S.td}><PlatformPill platform={l.platform} /></td>
                    <td style={S.td}><span style={{ fontSize:12, color:"#9CA3AF" }}>{l.service}</span></td>
                    <td style={S.td}>
                      <select
                        value={l.status}
                        onChange={e=>updateStatus(l.id, e.target.value)}
                        style={{ background:"transparent", border:"none", cursor:"pointer", outline:"none" }}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <StatusBadge status={l.status} />
                    </td>
                    <td style={S.td}><span style={{ fontSize:11, color:"#6B7280", wordBreak:"break-all" }}>{l.contact}</span></td>
                    <td style={S.td}><span style={{ fontSize:12, color:"#9CA3AF" }}>{l.notes}</span></td>
                    <td style={S.td}><span style={{ fontWeight:700, color:"#34D399" }}>${Number(l.value).toLocaleString()}</span></td>
                    <td style={S.td}><span style={{ fontSize:12, color:"#4B5563" }}>{l.date}</span></td>
                    <td style={S.td}>
                      <div style={{ display:"flex", gap:6 }}>
                        <button style={{ ...S.btn("#1e3a5f"), padding:"5px 10px", fontSize:11 }} onClick={()=>startEdit(l)}>Edit</button>
                        <button style={{ ...S.btn("#3b0a0a"), padding:"5px 10px", fontSize:11 }} onClick={()=>deleteLead(l.id)}>✕</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={9} style={{ padding:"40px", textAlign:"center", color:"#4B5563" }}>No leads match the current filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ── KANBAN TAB ───────────────────────────────────────────────── */}
        {activeTab === "kanban" && (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(6, minmax(180px, 1fr))", gap:12, overflowX:"auto" }}>
            {STATUSES.map(status => {
              const m = STATUS_META[status];
              const cards = kanban[status] || [];
              return (
                <div key={status} style={{ background:"#0d1321", border:"1px solid #1f2937", borderRadius:12, padding:14, minHeight:180 }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <span style={{ width:8, height:8, borderRadius:"50%", background:m.dot }} />
                      <span style={{ fontSize:11, fontWeight:700, color:m.color, letterSpacing:"0.05em" }}>{status.toUpperCase()}</span>
                    </div>
                    <span style={{ fontSize:11, color:"#4B5563", background:"#111827", borderRadius:10, padding:"1px 7px", fontWeight:600 }}>{cards.length}</span>
                  </div>
                  {cards.map(l => (
                    <div key={l.id} style={S.card} onClick={()=>startEdit(l)}>
                      <div style={{ fontWeight:700, fontSize:13, color:"#F9FAFB", marginBottom:4 }}>{l.company}</div>
                      <div style={{ display:"flex", gap:6, marginBottom:6, flexWrap:"wrap" }}>
                        <PlatformPill platform={l.platform} />
                        <span style={{ fontSize:11, color:"#6B7280" }}>{l.service}</span>
                      </div>
                      <div style={{ fontSize:11, color:"#4B5563", marginBottom:6 }}>{l.notes}</div>
                      <div style={{ fontWeight:700, color:"#34D399", fontSize:12 }}>${Number(l.value).toLocaleString()}/mo</div>
                    </div>
                  ))}
                  {cards.length === 0 && <div style={{ color:"#374151", fontSize:12, textAlign:"center", marginTop:20 }}>Empty</div>}
                </div>
              );
            })}
          </div>
        )}

        {/* ── STATS TAB ────────────────────────────────────────────────── */}
        {activeTab === "stats" && (
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>

            {/* By Platform */}
            <div style={{ background:"#0d1321", border:"1px solid #1f2937", borderRadius:12, padding:20 }}>
              <div style={{ fontWeight:700, fontSize:14, color:"#F9FAFB", marginBottom:16 }}>Leads by Platform</div>
              {byPlatform.map(([plat, count]) => {
                const c = PLATFORM_COLORS[plat] || "#6B7280";
                const pct = Math.round((count / leads.length) * 100);
                return (
                  <div key={plat} style={{ marginBottom:12 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                      <span style={{ fontSize:12, fontWeight:600, color:c }}>{plat}</span>
                      <span style={{ fontSize:12, color:"#6B7280" }}>{count} ({pct}%)</span>
                    </div>
                    <div style={{ background:"#1f2937", borderRadius:4, height:6 }}>
                      <div style={{ width:`${pct}%`, background:c, borderRadius:4, height:6, transition:"width 0.4s" }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* By Status */}
            <div style={{ background:"#0d1321", border:"1px solid #1f2937", borderRadius:12, padding:20 }}>
              <div style={{ fontWeight:700, fontSize:14, color:"#F9FAFB", marginBottom:16 }}>Pipeline by Status</div>
              {STATUSES.map(status => {
                const count = leads.filter(l=>l.status===status).length;
                const m = STATUS_META[status];
                const pct = leads.length ? Math.round((count/leads.length)*100) : 0;
                return (
                  <div key={status} style={{ marginBottom:12 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                      <span style={{ fontSize:12, fontWeight:600, color:m.color }}>{status}</span>
                      <span style={{ fontSize:12, color:"#6B7280" }}>{count} leads</span>
                    </div>
                    <div style={{ background:"#1f2937", borderRadius:4, height:6 }}>
                      <div style={{ width:`${pct}%`, background:m.dot, borderRadius:4, height:6, transition:"width 0.4s" }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* By Service */}
            <div style={{ background:"#0d1321", border:"1px solid #1f2937", borderRadius:12, padding:20 }}>
              <div style={{ fontWeight:700, fontSize:14, color:"#F9FAFB", marginBottom:16 }}>Revenue by Service</div>
              {SERVICES.filter(s=>s!=="All").map(svc => {
                const won = leads.filter(l=>l.service===svc && l.status==="Won");
                const total = won.reduce((s,l)=>s+Number(l.value),0);
                const pipe = leads.filter(l=>l.service===svc && !["Won","Lost"].includes(l.status)).reduce((s,l)=>s+Number(l.value),0);
                const colors = { "Web Dev":"#60A5FA", "Ads":"#F59E0B", "Support":"#34D399" };
                return (
                  <div key={svc} style={{ marginBottom:16 }}>
                    <div style={{ fontWeight:700, color: colors[svc]||"#9CA3AF", fontSize:13, marginBottom:4 }}>{svc}</div>
                    <div style={{ display:"flex", gap:20 }}>
                      <div><div style={{ fontSize:11, color:"#4B5563" }}>Won</div><div style={{ fontSize:18, fontWeight:800, color:"#22C55E" }}>${total.toLocaleString()}/mo</div></div>
                      <div><div style={{ fontSize:11, color:"#4B5563" }}>Pipeline</div><div style={{ fontSize:18, fontWeight:800, color:"#A78BFA" }}>${pipe.toLocaleString()}</div></div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action items */}
            <div style={{ background:"#0d1321", border:"1px solid #1f2937", borderRadius:12, padding:20 }}>
              <div style={{ fontWeight:700, fontSize:14, color:"#F9FAFB", marginBottom:16 }}>🔔 Needs Your Attention</div>
              {leads.filter(l=>l.status==="Follow-up").length === 0 && (
                <div style={{ color:"#4B5563", fontSize:13 }}>No follow-ups pending. You're on top of it.</div>
              )}
              {leads.filter(l=>l.status==="Follow-up").map(l => (
                <div key={l.id} style={{ background:"#1a1200", border:"1px solid #3d2e0e", borderRadius:8, padding:"10px 14px", marginBottom:8 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontWeight:700, color:"#FCD34D", fontSize:13 }}>{l.company}</span>
                    <PlatformPill platform={l.platform} />
                  </div>
                  <div style={{ fontSize:12, color:"#92400E", marginTop:3 }}>{l.notes}</div>
                  <div style={{ display:"flex", gap:8, marginTop:8 }}>
                    <button style={{ ...S.btn("#16A34A"), padding:"4px 10px", fontSize:11 }} onClick={()=>updateStatus(l.id,"Call Booked")}>Book Call</button>
                    <button style={{ ...S.btn("#1D4ED8"), padding:"4px 10px", fontSize:11 }} onClick={()=>updateStatus(l.id,"Proposal")}>Send Proposal</button>
                    <button style={{ ...S.btn("#374151"), padding:"4px 10px", fontSize:11 }} onClick={()=>updateStatus(l.id,"Lost")}>Mark Lost</button>
                  </div>
                </div>
              ))}
              {leads.filter(l=>l.status==="Call Booked").map(l => (
                <div key={l.id} style={{ background:"#052e16", border:"1px solid #064e3b", borderRadius:8, padding:"10px 14px", marginBottom:8 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontWeight:700, color:"#6EE7B7", fontSize:13 }}>📞 {l.company}</span>
                    <PlatformPill platform={l.platform} />
                  </div>
                  <div style={{ fontSize:12, color:"#059669", marginTop:3 }}>{l.notes}</div>
                  <div style={{ display:"flex", gap:8, marginTop:8 }}>
                    <button style={{ ...S.btn("#16A34A"), padding:"4px 10px", fontSize:11 }} onClick={()=>updateStatus(l.id,"Won")}>Mark Won</button>
                    <button style={{ ...S.btn("#1D4ED8"), padding:"4px 10px", fontSize:11 }} onClick={()=>updateStatus(l.id,"Proposal")}>Send Proposal</button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}