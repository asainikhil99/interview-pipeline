import { useState, useEffect } from 'react';
import './RoleForm.css';

const STATUSES = [
  'Interview Scheduled', 'Moving Forward', 'Availability Sent', 'Client Interview',
  'Screening Scheduled', 'Phone Screen', 'Pre Screen', 'Screen Done',
  'Submitted to Client',
  'Waiting for Reply', 'Assessment Pending', 'Assessment Done',
  'Not Moving Forward', 'Closed',
];

const PRIORITIES = ['High', 'Medium', 'Low'];

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

const EMPTY = {
  id: '', company: '', role: '', recruiter: '', status: 'Screening Scheduled',
  stage: '', next_action: '', next_date: '', priority: 'High', notes: '', link: '',
};

export default function RoleForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const isEdit = !!initial;

  useEffect(() => {
    if (initial) {
      setForm({
        ...EMPTY,
        ...initial,
        next_date: initial.next_date && initial.next_date !== 'ASAP' ? initial.next_date?.slice(0, 10) : '',
      });
    } else {
      setForm(EMPTY);
    }
  }, [initial]);

  const set = (k, v) => setForm(f => ({
    ...f, [k]: v,
    ...(k === 'company' && !isEdit ? { id: slugify(v) } : {}),
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company.trim()) return;
    setSaving(true);
    const payload = {
      ...form,
      id: form.id || slugify(form.company),
      next_date: form.next_date || null,
      recruiter: form.recruiter || null,
      link: form.link || null,
    };
    await onSave(payload);
    setSaving(false);
  };

  return (
    <div className="form-wrap">
      <div className="form-header">
        <h2 className="form-title">{isEdit ? `editing: ${initial.company}` : 'add role'}</h2>
        <button className="form-cancel" onClick={onCancel}>cancel</button>
      </div>

      <form onSubmit={handleSubmit} className="role-form">
        <div className="form-grid">
          <Field label="company *" required>
            <input value={form.company} onChange={e => set('company', e.target.value)} placeholder="Anthropic" required />
          </Field>
          <Field label="role title">
            <input value={form.role} onChange={e => set('role', e.target.value)} placeholder="Senior ML Engineer" />
          </Field>
          <Field label="recruiter">
            <input value={form.recruiter} onChange={e => set('recruiter', e.target.value)} placeholder="Jane Smith" />
          </Field>
          <Field label="status">
            <select value={form.status} onChange={e => set('status', e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="stage">
            <input value={form.stage} onChange={e => set('stage', e.target.value)} placeholder="Phone Screen" />
          </Field>
          <Field label="priority">
            <select value={form.priority} onChange={e => set('priority', e.target.value)}>
              {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </Field>
          <Field label="next date">
            <input type="date" value={form.next_date} onChange={e => set('next_date', e.target.value)} />
          </Field>
          <Field label="job link">
            <input value={form.link} onChange={e => set('link', e.target.value)} placeholder="https://..." />
          </Field>
        </div>

        <Field label="next action">
          <input value={form.next_action} onChange={e => set('next_action', e.target.value)} placeholder="Prep for technical round" style={{ width: '100%' }} />
        </Field>

        <Field label="notes">
          <textarea
            value={form.notes}
            onChange={e => set('notes', e.target.value)}
            placeholder="Any notes about this role..."
            rows={3}
            style={{ width: '100%', resize: 'vertical' }}
          />
        </Field>

        {isEdit && (
          <Field label="role id (readonly)">
            <input value={form.id} readOnly style={{ opacity: 0.5, width: '100%' }} />
          </Field>
        )}

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'saving...' : isEdit ? 'save changes' : 'add to pipeline'}
          </button>
          <button type="button" className="btn-ghost" onClick={onCancel}>cancel</button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children, required }) {
  return (
    <div className="field">
      <label className="field-label">{label}{required && <span style={{ color: '#f56565' }}> *</span>}</label>
      {children}
    </div>
  );
}
