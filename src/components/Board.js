import './Board.css';

const LANES = [
  { key: 'active', label: 'Interview', color: '#3dd68c', bg: '#0d2d1e', statuses: ['Interview Scheduled', 'Moving Forward', 'Availability Sent', 'Client Interview'] },
  { key: 'screen', label: 'Screening', color: '#5ba4f5', bg: '#0d1e35', statuses: ['Screening Scheduled', 'Phone Screen', 'Pre Screen', 'Screen Done'] },
  { key: 'submitted', label: 'Submitted', color: '#f5a623', bg: '#2d1e0a', statuses: ['Submitted to Client'] },
  { key: 'waiting', label: 'Waiting', color: '#a78bfa', bg: '#1a1030', statuses: ['Waiting for Reply', 'Assessment Pending', 'Assessment Done'] },
  { key: 'closed', label: 'Closed', color: '#f56565', bg: '#2d0e0e', statuses: ['Not Moving Forward', 'Closed'] },
];

function fmtDate(d) {
  if (!d || d === 'ASAP') return d || '—';
  try {
    const dt = new Date(d);
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch { return d; }
}

function isUrgent(d) {
  if (!d || d === 'ASAP') return false;
  try { return new Date(d) <= new Date(Date.now() + 2 * 86400000); } catch { return false; }
}

function getLane(role) {
  const s = role.status || '';
  const st = role.stage || '';
  for (const lane of LANES) {
    if (lane.statuses.some(ls => s.includes(ls) || st.includes(ls))) return lane;
  }
  return LANES[3];
}

export default function Board({ pipeline, onEdit, onDelete }) {
  const roles = pipeline?.roles || [];

  const stats = {
    total: roles.length,
    active: roles.filter(r => getLane(r).key === 'active').length,
    upcoming: roles.filter(r => r.next_date && r.next_date !== 'ASAP').length,
    closed: roles.filter(r => getLane(r).key === 'closed').length,
  };

  return (
    <div>
      <div className="stats-row">
        {[
          { label: 'total', val: stats.total, color: 'var(--text)' },
          { label: 'active', val: stats.active, color: '#3dd68c' },
          { label: 'upcoming', val: stats.upcoming, color: '#5ba4f5' },
          { label: 'closed', val: stats.closed, color: '#f56565' },
        ].map(s => (
          <div key={s.label} className="stat">
            <div className="stat-label">{s.label}</div>
            <div className="stat-num" style={{ color: s.color }}>{s.val}</div>
          </div>
        ))}
      </div>

      <div className="board">
        {LANES.map(lane => {
          const cards = roles.filter(r => getLane(r).key === lane.key);
          return (
            <div key={lane.key} className="lane">
              <div className="lane-header">
                <span className="lane-dot" style={{ background: lane.color }} />
                <span>{lane.label}</span>
                <span className="lane-count">{cards.length}</span>
              </div>
              {cards.length === 0
                ? <div className="lane-empty">—</div>
                : cards.map(role => (
                  <RoleCard key={role.id} role={role} lane={lane} onEdit={onEdit} onDelete={onDelete} />
                ))
              }
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RoleCard({ role, lane, onEdit, onDelete }) {
  const urgent = isUrgent(role.next_date);
  return (
    <div className="card">
      <div className="card-badge" style={{ background: lane.bg, color: lane.color }}>{role.stage || role.status}</div>
      <div className="card-company">{role.company}</div>
      <div className="card-role">{role.role}</div>
      {role.recruiter && <div className="card-recruiter">↳ {role.recruiter}</div>}
      {role.next_action && <div className="card-action">{role.next_action}</div>}
      <div className="card-footer">
        <span className="card-date" style={{ color: urgent ? '#f5a623' : 'var(--text3)' }}>
          {urgent ? '⚡ ' : ''}{fmtDate(role.next_date)}
        </span>
        <div className="card-actions">
          <button className="card-btn" onClick={() => onEdit(role)}>edit</button>
          <button className="card-btn danger" onClick={() => onDelete(role.id)}>del</button>
        </div>
      </div>
      {role.history?.length > 0 && (
        <details className="card-history">
          <summary>history ({role.history.length})</summary>
          {[...role.history].reverse().map((h, i) => (
            <div key={i} className="hist-item">
              <span className="hist-date">{h.date}</span>
              <span className="hist-event">{h.event}</span>
            </div>
          ))}
        </details>
      )}
    </div>
  );
}
