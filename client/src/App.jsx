import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, AlertCircle, AlertTriangle, CheckCircle2, Clock3, Plus,
  Search, ShieldAlert, RefreshCw, X, Server, ChevronDown, Trash2
} from "lucide-react";
import { getIncidents, getStats, createIncident, updateStatus, addActivity, deleteIncident, errorMessage } from "./api";

const severities = ["Critical", "High", "Medium", "Low"];
const statuses = ["Open", "In Progress", "Resolved"];
const engineers = ["Aarav Patel", "Maya Singh", "Rohan Kumar", "Unassigned"];

function timeAgo(date) {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(date)) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  return `${Math.floor(mins / 1440)}d ago`;
}
function isOverdue(item) {
  return item.status !== "Resolved" && new Date(item.dueAt) < new Date();
}
function Badge({ children, type = "" }) {
  return <span className={`badge ${type || String(children).toLowerCase().replaceAll(" ", "-")}`}>{children}</span>;
}
function StatCard({ label, value, detail, icon: Icon, tone }) {
  return <div className="stat-card">
    <div className={`stat-icon ${tone}`}><Icon size={19}/></div>
    <div className="stat-label">{label}</div>
    <div className="stat-value">{value ?? 0}</div>
    <div className="stat-detail">{detail}</div>
  </div>;
}
function Modal({ onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <div className="modal">
      <button className="icon-button close" onClick={onClose} aria-label="Close"><X size={19}/></button>
      {children}
    </div>
  </div>;
}
function App() {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [showCreate, setShowCreate] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [rows, summary] = await Promise.all([getIncidents(), getStats()]);
      setIncidents(rows);
      setStats(summary);
      setError("");
    } catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 10000);
    return () => clearInterval(timer);
  }, [refresh]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const filtered = useMemo(() => incidents.filter(item => {
    const text = `${item.title} ${item.service} ${item.assignee}`.toLowerCase();
    return text.includes(search.toLowerCase())
      && (statusFilter === "All" || item.status === statusFilter)
      && (severityFilter === "All" || item.severity === severityFilter);
  }), [incidents, search, statusFilter, severityFilter]);

  async function runAction(action, success) {
    setSaving(true);
    try { await action(); await refresh(); setNotice(success); }
    catch (e) { setError(errorMessage(e)); }
    finally { setSaving(false); }
  }

  async function handleCreate(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    await runAction(() => createIncident(data), "Incident created successfully");
    setShowCreate(false);
  }

  async function handleStatus(item, status) {
    await runAction(() => updateStatus(item._id, { status, actor: "Operations Team" }), `Incident marked ${status}`);
    setSelected(null);
  }

  async function handleComment(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.message.trim()) return;
    await runAction(() => addActivity(selected._id, { ...data, actor: "Operations Team" }), "Activity added");
    const updated = incidents.find(x => x._id === selected._id);
    if (updated) setSelected({ ...updated, activities: [...(updated.activities || []), { ...data, actor: "Operations Team", createdAt: new Date() }] });
    form.reset();
    await refresh();
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    await runAction(() => deleteIncident(item._id), "Incident deleted");
    setSelected(null);
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Activity size={21}/></div><div>incident<span>hub</span><small>OPERATIONS CONSOLE</small></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <div className="nav-item active"><ShieldAlert size={17}/> Incident overview</div>
      <div className="nav-item"><Activity size={17}/> All incidents <span className="nav-count">{stats?.total || 0}</span></div>
      <div className="sidebar-bottom"><div className="online-dot"/> All systems demo environment <small>API polling · 10 seconds</small></div>
    </aside>

    <main className="main-content">
      <header className="topbar">
        <div><div className="breadcrumb">Operations <span>/</span> Incident management</div><div className="page-title">Incident overview</div></div>
        <div className="top-actions"><span className="environment"><i/> DEMO ENVIRONMENT</span><button className="button primary" onClick={() => setShowCreate(true)}><Plus size={17}/> Report incident</button></div>
      </header>

      <section className="page-body">
        <div className="welcome-row"><div><h1>Operations dashboard</h1><p>Monitor, assign and resolve service disruptions.</p></div><button className="button secondary" onClick={refresh}><RefreshCw size={15}/> Refresh</button></div>
        {error && <div className="alert error"><AlertCircle size={17}/>{error}<button onClick={() => setError("")}><X size={15}/></button></div>}
        {notice && <div className="alert success"><CheckCircle2 size={17}/>{notice}</div>}

        <div className="stats-grid">
          <StatCard label="Total incidents" value={stats?.total} detail="All recorded incidents" icon={Activity} tone="blue"/>
          <StatCard label="Active incidents" value={stats?.open} detail="Require attention" icon={AlertTriangle} tone="orange"/>
          <StatCard label="In progress" value={stats?.inProgress} detail="Being investigated" icon={Clock3} tone="purple"/>
          <StatCard label="Resolved" value={stats?.resolved} detail="Successfully closed" icon={CheckCircle2} tone="green"/>
        </div>

        <div className="section-heading"><div><h2>Incident register</h2><p>Review and manage reported service disruptions.</p></div><span className="record-count">{filtered.length} records</span></div>
        <div className="filters">
          <div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search incidents, services, engineers..."/></div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option>All</option>{statuses.map(s => <option key={s}>{s}</option>)}</select>
          <select value={severityFilter} onChange={e => setSeverityFilter(e.target.value)}><option>All</option>{severities.map(s => <option key={s}>{s}</option>)}</select>
        </div>

        <div className="table-wrap">
          <table><thead><tr><th>INCIDENT</th><th>SERVICE</th><th>SEVERITY</th><th>STATUS</th><th>ASSIGNEE</th><th>REPORTED</th><th>SLA</th><th/></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="8" className="empty">Loading incidents...</td></tr>
              : filtered.length === 0 ? <tr><td colSpan="8" className="empty">No incidents match your filters. Try changing your search or report a new incident.</td></tr>
              : filtered.map(item => <tr key={item._id} onClick={() => setSelected(item)} className="clickable-row">
                <td><div className="incident-title">{item.title}</div><div className="incident-id">INC-{item._id.slice(-6).toUpperCase()}</div></td>
                <td>{item.service}</td><td><Badge>{item.severity}</Badge></td><td><Badge>{item.status}</Badge></td>
                <td><div className="assignee"><span>{item.assignee?.split(" ").map(x => x[0]).join("").slice(0,2) || "UN"}</span>{item.assignee}</div></td>
                <td>{timeAgo(item.createdAt)}</td>
                <td>{item.status === "Resolved" ? <span className="sla-good">Met / Closed</span> : isOverdue(item) ? <span className="sla-bad">Overdue</span> : <span className="sla-good">On track</span>}</td>
                <td><ChevronDown size={16} className="row-chevron"/></td>
              </tr>)}
            </tbody>
          </table>
        </div>

        <div className="bottom-grid">
          <div className="panel"><div className="panel-heading"><div><h3>Severity distribution</h3><p>Unresolved incidents by priority</p></div><AlertTriangle size={18}/></div>
            {severities.map(s => <div className="severity-line" key={s}><span>{s}</span><div className="bar-track"><div className={`bar-fill ${s.toLowerCase()}`} style={{width: `${stats?.total ? Math.min(100, ((stats?.bySeverity?.[s] || 0) / Math.max(1, stats?.open || 1)) * 100) : 0}%`}}/></div><b>{stats?.bySeverity?.[s] || 0}</b></div>)}
          </div>
          <div className="panel"><div className="panel-heading"><div><h3>Operational health</h3><p>Current SLA monitoring</p></div><Server size={18}/></div>
            <div className="health-number">{stats?.overdue || 0}<span> overdue incidents</span></div>
            <p className="health-note">{stats?.overdue ? "Some incidents have exceeded their configured resolution target." : "No unresolved incidents are currently past their SLA target."}</p>
            <div className="health-foot"><span className="online-dot"/> Monitoring active</div>
          </div>
        </div>
        <footer>IncidentHub <span>·</span> Internal IT operations demo <span>·</span> Data refreshes every 10 seconds</footer>
      </section>
    </main>

    {showCreate && <Modal onClose={() => setShowCreate(false)}>
      <div className="modal-heading"><div className="modal-icon"><Plus/></div><h2>Report an incident</h2><p>Provide details so the operations team can investigate.</p></div>
      <form onSubmit={e => { e.preventDefault(); handleCreate(e.currentTarget); }} className="form-grid">
        <label className="full">Incident title<input name="title" required minLength="5" maxLength="120" placeholder="e.g. Production API returning 500 errors"/></label>
        <label className="full">Description<textarea name="description" required minLength="10" maxLength="2000" rows="3" placeholder="Describe the impact and observed behaviour..."/></label>
        <label>Severity<select name="severity" required>{severities.map(s => <option key={s}>{s}</option>)}</select></label>
        <label>Service<input name="service" maxLength="80" defaultValue="General"/></label>
        <label>Assign to<select name="assignee">{engineers.map(s => <option key={s}>{s}</option>)}</select></label>
        <label>Reported by<input name="reportedBy" defaultValue="Demo User" maxLength="80"/></label>
        <label className="full">SLA target<select name="slaHours"><option value="1">1 hour</option><option value="4">4 hours</option><option value="24" selected>24 hours</option><option value="72">72 hours</option></select></label>
        <div className="form-actions full"><button type="button" className="button secondary" onClick={() => setShowCreate(false)}>Cancel</button><button className="button primary" disabled={saving}>{saving ? "Creating..." : "Create incident"}</button></div>
      </form>
    </Modal>}

    {selected && <Modal onClose={() => setSelected(null)}>
      <div className="detail-head"><div><div className="incident-id">INC-{selected._id.slice(-6).toUpperCase()}</div><h2>{selected.title}</h2><div className="detail-badges"><Badge>{selected.severity}</Badge><Badge>{selected.status}</Badge></div></div></div>
      <p className="detail-description">{selected.description}</p>
      <div className="detail-meta"><div><small>SERVICE</small><b>{selected.service}</b></div><div><small>ASSIGNEE</small><b>{selected.assignee}</b></div><div><small>SLA TARGET</small><b>{new Date(selected.dueAt).toLocaleString()}</b></div></div>
      <div className="detail-actions">
        {selected.status === "Open" && <button className="button primary" disabled={saving} onClick={() => handleStatus(selected, "In Progress")}>Start investigation</button>}
        {selected.status === "In Progress" && <button className="button primary" disabled={saving} onClick={() => handleStatus(selected, "Resolved")}>Mark resolved</button>}
        <button className="button danger-outline" onClick={() => handleDelete(selected)}><Trash2 size={15}/> Delete</button>
      </div>
      <div className="timeline-heading"><h3>Activity timeline</h3></div>
      <div className="timeline">{(selected.activities || []).slice().reverse().map((a, i) => <div className="timeline-item" key={a._id || i}><i/><div><b>{a.message}</b><small>{a.actor} · {new Date(a.createdAt).toLocaleString()}</small></div></div>)}</div>
      {selected.status !== "Resolved" && <form className="comment-form" onSubmit={e => { e.preventDefault(); handleComment(e.currentTarget); }}><input name="message" placeholder="Add an investigation note..." minLength="2" maxLength="500" required/><button className="button secondary">Add note</button></form>}
    </Modal>}
  </div>;
}

export default App;
