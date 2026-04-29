import { useState, useEffect, useCallback } from 'react';
import Board from './components/Board';
import RoleForm from './components/RoleForm';
import Settings from './components/Settings';
import './App.css';

const DEFAULT_CONFIG = { owner: 'asainikhil99', repo: 'interview-pipeline', branch: 'main', token: '' };

export default function App() {
  const [config, setConfig] = useState(() => {
    try { return { ...DEFAULT_CONFIG, ...JSON.parse(localStorage.getItem('gh_config') || '{}') }; }
    catch { return DEFAULT_CONFIG; }
  });
  const [pipeline, setPipeline] = useState(null);
  const [fileSha, setFileSha] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [view, setView] = useState('board'); // board | add | settings
  const [editRole, setEditRole] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const rawUrl = `https://raw.githubusercontent.com/${config.owner}/${config.repo}/${config.branch}/pipeline.json`;
  const apiUrl = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/pipeline.json`;

  const fetchPipeline = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(rawUrl + '?t=' + Date.now());
      if (!res.ok) throw new Error(`Could not fetch pipeline.json (${res.status}). Check your repo settings.`);
      const data = await res.json();
      setPipeline(data);

      if (config.token) {
        const apiRes = await fetch(apiUrl, { headers: { Authorization: `token ${config.token}`, Accept: 'application/vnd.github.v3+json' } });
        if (apiRes.ok) { const meta = await apiRes.json(); setFileSha(meta.sha); }
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [rawUrl, apiUrl, config.token]);

  useEffect(() => { fetchPipeline(); }, [fetchPipeline]);

  const saveConfig = (newConfig) => {
    setConfig(newConfig);
    localStorage.setItem('gh_config', JSON.stringify(newConfig));
    setView('board');
    setTimeout(() => fetchPipeline(), 100);
  };

  const commitPipeline = async (updated) => {
    if (!config.token) { showToast('No GitHub token set — go to Settings first.', 'error'); return false; }
    const content = btoa(unescape(encodeURIComponent(JSON.stringify(updated, null, 2))));
    const body = { message: `Update pipeline.json — ${new Date().toISOString().slice(0,10)}`, content, branch: config.branch };
    if (fileSha) body.sha = fileSha;
    try {
      const res = await fetch(apiUrl, {
        method: 'PUT',
        headers: { Authorization: `token ${config.token}`, Accept: 'application/vnd.github.v3+json', 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message || 'GitHub API error'); }
      const data = await res.json();
      setFileSha(data.content.sha);
      setPipeline(updated);
      return true;
    } catch (e) {
      showToast('Save failed: ' + e.message, 'error');
      return false;
    }
  };

  const handleSaveRole = async (roleData) => {
    const current = pipeline || { last_updated: '', roles: [] };
    const roles = [...(current.roles || [])];
    const idx = roles.findIndex(r => r.id === roleData.id || r.company.toLowerCase() === roleData.company.toLowerCase());
    const now = new Date().toISOString().slice(0, 10);

    if (idx >= 0) {
      const existing = roles[idx];
      const history = [...(existing.history || [])];
      if (existing.status !== roleData.status || existing.stage !== roleData.stage) {
        history.push({ date: now, event: `Status updated: ${roleData.status} — ${roleData.stage}` });
      }
      if (roleData.notes && roleData.notes !== existing.notes) {
        history.push({ date: now, event: `Notes updated.` });
      }
      roles[idx] = { ...existing, ...roleData, history };
    } else {
      const history = [{ date: now, event: 'Role added to pipeline.' }];
      roles.push({ ...roleData, history });
    }

    const updated = { last_updated: now, roles };
    const ok = await commitPipeline(updated);
    if (ok) {
      showToast(idx >= 0 ? `Updated ${roleData.company}` : `Added ${roleData.company}`);
      setView('board');
      setEditRole(null);
    }
  };

  const handleDeleteRole = async (id) => {
    if (!window.confirm('Remove this role from the pipeline?')) return;
    const updated = { ...pipeline, last_updated: new Date().toISOString().slice(0,10), roles: pipeline.roles.filter(r => r.id !== id) };
    const ok = await commitPipeline(updated);
    if (ok) showToast('Role removed');
  };

  const handleEdit = (role) => { setEditRole(role); setView('add'); };

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <span className="header-logo">pipeline<span className="header-dot">.</span>json</span>
          {pipeline && <span className="header-meta">updated {pipeline.last_updated} · {pipeline.roles?.length || 0} roles</span>}
        </div>
        <nav className="header-nav">
          <button className={`nav-btn ${view === 'board' ? 'active' : ''}`} onClick={() => { setView('board'); setEditRole(null); }}>board</button>
          <button className={`nav-btn ${view === 'add' ? 'active' : ''}`} onClick={() => { setEditRole(null); setView('add'); }}>+ add role</button>
          <button className="nav-btn icon-btn" onClick={fetchPipeline} title="Refresh">↻</button>
          <button className={`nav-btn ${view === 'settings' ? 'active' : ''}`} onClick={() => setView('settings')}>settings</button>
        </nav>
      </header>

      <main className="main">
        {loading && <div className="status-bar">Loading pipeline...</div>}
        {error && <div className="status-bar error">{error} — <button className="inline-btn" onClick={() => setView('settings')}>check settings</button></div>}

        {view === 'board' && pipeline && <Board pipeline={pipeline} onEdit={handleEdit} onDelete={handleDeleteRole} />}
        {view === 'add' && <RoleForm initial={editRole} onSave={handleSaveRole} onCancel={() => { setView('board'); setEditRole(null); }} />}
        {view === 'settings' && <Settings config={config} onSave={saveConfig} onCancel={() => setView('board')} />}
      </main>

      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}
