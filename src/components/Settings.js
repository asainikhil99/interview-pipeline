import { useState } from 'react';
import './Settings.css';

export default function Settings({ config, onSave, onCancel }) {
  const [form, setForm] = useState(config);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="settings-wrap">
      <div className="settings-header">
        <h2 className="settings-title">settings</h2>
        <button className="form-cancel" onClick={onCancel}>cancel</button>
      </div>

      <div className="settings-section">
        <div className="section-label">github repository</div>
        <div className="settings-grid">
          <div className="field">
            <label className="field-label">owner / username</label>
            <input value={form.owner} onChange={e => set('owner', e.target.value)} placeholder="asainikhil99" />
          </div>
          <div className="field">
            <label className="field-label">repo name</label>
            <input value={form.repo} onChange={e => set('repo', e.target.value)} placeholder="interview-pipeline" />
          </div>
          <div className="field">
            <label className="field-label">branch</label>
            <input value={form.branch} onChange={e => set('branch', e.target.value)} placeholder="main" />
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="section-label">github personal access token</div>
        <p className="section-desc">
          Required for saving changes back to GitHub. Generate one at <a href="https://github.com/settings/tokens" target="_blank" rel="noreferrer">github.com/settings/tokens</a> with <code>repo</code> scope. Stored only in your browser's localStorage.
        </p>
        <div className="field" style={{ maxWidth: 480 }}>
          <label className="field-label">token</label>
          <input
            type="password"
            value={form.token}
            onChange={e => set('token', e.target.value)}
            placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
            style={{ fontFamily: 'var(--mono)', letterSpacing: form.token ? '0.05em' : 'normal' }}
          />
        </div>
      </div>

      <div className="settings-section">
        <div className="section-label">pipeline.json path</div>
        <div className="path-preview">
          https://raw.githubusercontent.com/<strong>{form.owner || 'owner'}</strong>/<strong>{form.repo || 'repo'}</strong>/<strong>{form.branch || 'main'}</strong>/pipeline.json
        </div>
      </div>

      <div className="settings-actions">
        <button className="btn-primary" onClick={() => onSave(form)}>save settings</button>
        <button className="btn-ghost" onClick={onCancel}>cancel</button>
      </div>
    </div>
  );
}
