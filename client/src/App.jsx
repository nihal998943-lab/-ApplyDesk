import { useState, useEffect, useMemo, useRef } from 'react';
import { BriefcaseBusiness, LayoutDashboard, ClipboardList, CalendarDays, Plus, Search, ChevronDown, ArrowUpRight, Pencil, Trash2, X, CheckCircle2, AlertCircle, Clock3, CircleCheck, FolderOpen, ExternalLink } from 'lucide-react';
import { api } from './api';
import { statuses, modes, active, localDate, formatDate, initials, companyColor, statusClass, emptyApplication, editableData } from './utils';

function ApplicationForm({ item, onClose, onSave }) {
  const [form, setForm] = useState(() => item ? editableData(item) : emptyApplication());
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dialog = useRef(null);
  useEffect(() => { dialog.current.showModal(); }, []);
  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError(''); setErrors({});
    try { await onSave(form, item?._id); }
    catch (err) { setError(err.message); setErrors(err.fields || {}); }
    finally { setBusy(false); }
  }
  const field = (name, label, config = {}) => (
    <label className="field" key={name}>
      <span>{label}{config.required && <span className="required"> *</span>}</span>
      {config.options ? (
        <select aria-label={label} value={form[name]} onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}>
          {config.options.map(option => <option key={option}>{option}</option>)}
        </select>
      ) : config.textarea ? (
        <textarea aria-label={label} value={form[name]} onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))} rows="3" maxLength={1000} placeholder={config.placeholder} />
      ) : (
        <input aria-label={label} value={form[name]} onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))} type={config.type || 'text'}
          placeholder={config.placeholder} required={config.required} maxLength={config.maxLength} min={config.min} autoFocus={name === 'company'} />
      )}
      {errors[name] && <small className="error-text">{String(errors[name])}</small>}
    </label>
  );
  return (
    <dialog ref={dialog} aria-labelledby="application-form-title" className="modal" onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}>
      <div className="modal-heading">
        <div><h2 id="application-form-title">{item ? 'Edit application' : 'Add application'}</h2><p>Keep the important details in one place.</p></div>
        <button className="icon-btn" type="button" onClick={onClose} disabled={busy} aria-label="Close form"><X size={21} /></button>
      </div>
      <form onSubmit={submit}>
        <div className="form-grid">
          {field('company', 'Company', { required: true, maxLength: 80, placeholder: 'e.g. BlueOrbit Labs' })}
          {field('role', 'Job role', { required: true, maxLength: 100, placeholder: 'e.g. Software Developer Intern' })}
          {field('location', 'Location', { maxLength: 100, placeholder: 'e.g. Hyderabad' })}
          {field('mode', 'Work mode', { options: modes })}
          {field('status', 'Status', { options: statuses })}
          {field('appliedDate', 'Applied date', { required: true, type: 'date' })}
          {field('followUpDate', 'Follow-up date', { type: 'date', min: form.appliedDate })}
          {field('url', 'Job link', { type: 'url', maxLength: 500, placeholder: 'https://...' })}
          <div className="full-width">{field('notes', 'Notes', { textarea: true, placeholder: 'Interview preparation, recruiter details, next steps...' })}</div>
        </div>
        {error && <div className="alert" role="alert"><AlertCircle size={18} />{error}</div>}
        <div className="modal-actions"><button className="secondary-button" type="button" onClick={onClose} disabled={busy}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : item ? 'Save changes' : 'Add application'}</button></div>
      </form>
    </dialog>
  );
}

function ConfirmDelete({ item, onCancel, onDelete }) {
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { dialog.current.showModal(); }, []);
  async function confirm() {
    setBusy(true);
    try { await onDelete(item._id); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <dialog ref={dialog} aria-labelledby="delete-title" className="modal confirm" onCancel={e => { e.preventDefault(); if (!busy) onCancel(); }}>
    <div className="delete-icon"><Trash2 size={24} /></div>
    <h2 id="delete-title">Delete application?</h2>
    <p>The record for {item.role} at {item.company} will be permanently removed.</p>
    {error && <div className="alert" role="alert">{error}</div>}
    <div className="modal-actions"><button className="secondary-button" disabled={busy} onClick={onCancel}>Cancel</button><button className="danger-button" disabled={busy} onClick={confirm}>{busy ? 'Deleting…' : 'Delete application'}</button></div>
  </dialog>;
}

function Status({ value }) { return <span className={'status ' + statusClass(value)}><i />{value}</span>; }

export default function App() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState('overview');
  const [modal, setModal] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [message, setMessage] = useState('');
  const requestId = useRef(0);
  async function load() {
    const id = ++requestId.current;
    setLoading(true); setLoadError('');
    try {
      const data = await api.list();
      if (id === requestId.current) setRecords(data);
    } catch (err) {
      if (id === requestId.current) setLoadError(err.message);
    } finally { if (id === requestId.current) setLoading(false); }
  }
  useEffect(() => { load(); return () => { requestId.current++; }; }, []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 3500);
    return () => clearTimeout(timer);
  }, [message]);
  const counts = useMemo(() => Object.fromEntries(statuses.map(status => [status, records.filter(r => r.status === status).length])), [records]);
  const followups = useMemo(() => records.filter(r => active(r) && r.followUpDate).sort((a,b) => a.followUpDate.localeCompare(b.followUpDate)), [records]);
  const today = localDate();
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter(r => (page !== 'followups' || (active(r) && r.followUpDate)) &&
      (filter === 'All' || r.status === filter) && (!q || [r.company, r.role, r.location, r.notes].some(v => (v || '').toLowerCase().includes(q))))
      .sort((a,b) => sort === 'oldest' ? a.appliedDate.localeCompare(b.appliedDate) : sort === 'company' ? a.company.localeCompare(b.company) :
        sort === 'followup' ? (a.followUpDate || '9999-12-31').localeCompare(b.followUpDate || '9999-12-31') : b.appliedDate.localeCompare(a.appliedDate));
  }, [records, page, filter, query, sort]);

  async function save(data, id) {
    const result = id ? await api.update(id, data) : await api.create(data);
    setRecords(prev => id ? prev.map(r => r._id === id ? result : r) : [result, ...prev]);
    setModal(null);
    setMessage(id ? 'Application updated' : 'Application added');
    if (!id) { setQuery(''); setFilter('All'); setSort('newest'); setPage('applications'); }
  }
  async function remove(id) {
    await api.remove(id);
    setRecords(prev => prev.filter(r => r._id !== id));
    setDeleting(null); setMessage('Application deleted');
  }
  function navigate(next) {
    setPage(next); setQuery(''); setFilter('All'); setSort(next === 'followups' ? 'followup' : 'newest');
  }
  const nav = [{ id: 'overview', title: 'Overview', icon: LayoutDashboard }, { id: 'applications', title: 'Applications', icon: ClipboardList }, { id: 'followups', title: 'Follow-ups', icon: CalendarDays }];
  const statItems = [{ label: 'Total applications', number: records.length, icon: BriefcaseBusiness, color: 'purple', sub: 'All opportunities' },
    { label: 'In progress', number: counts.Applied + counts.Interview, icon: Clock3, color: 'blue', sub: 'Applied & interview' },
    { label: 'Interviews', number: counts.Interview, icon: CalendarDays, color: 'orange', sub: 'Interview stage' },
    { label: 'Offers received', number: counts.Offer, icon: CircleCheck, color: 'green', sub: 'Successful outcomes' }];
  return (
    <div className="shell">
      <aside className="sidebar">
        <a href="/" className="brand" aria-label="ApplyDesk home"><span className="brand-icon"><BriefcaseBusiness size={21} strokeWidth={2.3} /></span><span>Apply<span className="brand-accent">Desk</span><small>CAREER TRACKER</small></span></a>
        <nav aria-label="Main navigation">{nav.map(({ id, title, icon: Icon }) => <button key={id} className={'nav-link ' + (page === id ? 'selected' : '')} aria-current={page === id ? 'page' : undefined} onClick={() => navigate(id)}><Icon size={19} />{title}{id === 'followups' && followups.length > 0 && <span className="nav-count">{followups.length}</span>}</button>)}</nav>
        <div className="sidebar-bottom"><div className="avatar">AD</div><div><strong>Personal workspace</strong><small>Application organiser</small></div></div>
      </aside>
      <main className="workspace">
        <header className="topbar"><div className="crumb">Workspace <span>/</span> {nav.find(n => n.id === page).title}</div><span className="today"><CalendarDays size={16} />{formatDate(today)}</span></header>
        <div className="content">
          <section className="heading"><div><h1>{page === 'overview' ? 'Your career overview' : page === 'applications' ? 'Applications' : 'Follow-ups'}</h1><p>{page === 'overview' ? 'Stay organised and move closer to your next opportunity.' : page === 'applications' ? 'Manage and track every opportunity in your pipeline.' : 'Keep track of the next actions for your active applications.'}</p></div><button className="primary-button add-button" onClick={() => setModal({})} disabled={loading || !!loadError}><Plus size={20} /> Add application</button></section>
          {loading && <div className="info-banner" role="status">Loading applications…</div>}
          {loadError && <div role="alert" className="alert"><AlertCircle size={19} /><span>{loadError} Check that the MERN server and MongoDB are running.</span><button className="secondary-button" onClick={load}>Retry</button></div>}
          {!loading && !loadError && <>
          {page === 'overview' && <>
            <section className="stats-grid" aria-label="Application statistics">
              {statItems.map(({ label, number, icon: Icon, color, sub }) => <article className="stat-card" key={label}><div className="stat-top"><span>{label}</span><span className={'stat-icon ' + color}><Icon size={19} /></span></div><strong>{number}</strong><small>{sub}</small></article>)}
            </section>
            <section className="overview-grid">
              <article className="panel pipeline"><div className="panel-head"><div><h2>Application pipeline</h2><p>Distribution across all stages</p></div><span className="panel-total">{records.length} total</span></div><div className="stacked-bar" aria-label="Application status distribution">{statuses.map(s => counts[s] > 0 && <span key={s} className={'segment ' + statusClass(s)} style={{ flex: counts[s] }} title={s + ': ' + counts[s]} />)}{records.length === 0 && <span className="empty-segment" />}</div>
              <div className="legend">{statuses.map(s => <div key={s}><span className={'dot ' + statusClass(s)} /><span>{s}</span><b>{counts[s]}</b></div>)}</div></article>
              <article className="panel follow-card"><div className="panel-head"><div><h2>Next follow-ups</h2><p>Stay on top of upcoming actions</p></div><button className="text-button" onClick={() => navigate('followups')}>View all <ArrowUpRight size={15} /></button></div>
              {followups.length ? <div className="follow-list">{followups.slice(0, 3).map(r => <button key={r._id} className="follow-item" onClick={() => setModal({ item:r })}><span className={'company-icon ' + companyColor(r.company)}>{initials(r.company)}</span><span className="follow-name"><strong>{r.company}</strong><small>{r.role}</small></span><span className={'follow-date ' + (r.followUpDate < today ? 'overdue' : '')}>{r.followUpDate < today ? 'Overdue · ' : ''}{formatDate(r.followUpDate)}</span></button>)}</div> : <p className="empty-mini">No follow-ups scheduled.</p>}</article>
            </section>
          </>}
          <section className="panel table-panel">
            <div className="panel-head table-head"><div><h2>{page === 'followups' ? 'Scheduled follow-ups' : 'All applications'}</h2><p>{visible.length} of {page === 'followups' ? followups.length : records.length} records</p></div>{page === 'overview' && <button className="text-button" onClick={() => navigate('applications')}>View applications <ArrowUpRight size={15} /></button>}</div>
            <div className="toolbar"><label className="search-field"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search company, role, location..." aria-label="Search applications" />{query && <button className="icon-btn" onClick={() => setQuery('')} aria-label="Clear search"><X size={16}/></button>}</label><div className="filters"><label className="select-wrap"><select aria-label="Filter by status" value={filter} onChange={e => setFilter(e.target.value)}><option value="All">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</select><ChevronDown size={15}/></label><label className="select-wrap"><select aria-label="Sort applications" value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="company">Company A–Z</option><option value="followup">Follow-up date</option></select><ChevronDown size={15}/></label></div></div>
            {visible.length ? <div className="table-scroll"><table><thead><tr><th>Company / role</th><th>Status</th><th>Work mode</th><th>Applied date</th><th>Follow-up</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{visible.map(r => <tr key={r._id}><td><div className="company-cell"><span className={'company-icon ' + companyColor(r.company)}>{initials(r.company)}</span><span><strong>{r.company}{r.url && <a className="job-link" href={r.url} target="_blank" rel="noreferrer" aria-label={'Open job link for ' + r.company}><ExternalLink size={12}/></a>}</strong><small>{r.role}</small></span></div></td><td><Status value={r.status}/></td><td><span>{r.mode}</span><small className="location">{r.location || 'Not specified'}</small></td><td>{formatDate(r.appliedDate)}</td><td className={active(r) && r.followUpDate && r.followUpDate < today ? 'overdue' : ''}>{formatDate(r.followUpDate)}</td><td><div className="actions"><button className="icon-btn edit" aria-label={'Edit ' + r.company} onClick={() => setModal({ item:r })}><Pencil size={16}/></button><button className="icon-btn delete" aria-label={'Delete ' + r.company} onClick={() => setDeleting(r)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div> : <div className="empty-state"><FolderOpen size={35}/><h3>{records.length ? 'No matching applications' : 'No applications yet'}</h3><p>{records.length ? 'Try a different search or filter, or schedule a follow-up.' : 'Add your first application to start building your pipeline.'}</p><button className="secondary-button" onClick={() => records.length ? (setQuery(''),setFilter('All'),navigate('applications')) : setModal({})}>{records.length ? 'Show all applications' : 'Add first application'}</button></div>}
          </section>
          </>}
          <footer>ApplyDesk · Personal application tracker</footer>
        </div>
      </main>
      {modal && <ApplicationForm item={modal.item} onClose={() => setModal(null)} onSave={save}/>}
      {deleting && <ConfirmDelete item={deleting} onCancel={() => setDeleting(null)} onDelete={remove}/>}
      {message && <div className="toast" role="status"><CheckCircle2 size={20}/>{message}<button className="icon-btn" aria-label="Dismiss notification" onClick={() => setMessage('')}><X size={16}/></button></div>}
    </div>
  );
}
