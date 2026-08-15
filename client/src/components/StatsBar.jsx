import React from 'react';
import { Layers, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

export default function StatsBar({ stats, loading }) {
  const total = stats?.total || 0;
  const pending = stats?.pending || 0;
  const completed = stats?.completed || 0;
  const rate = stats?.completion_rate || 0;
  const overdue = stats?.overdue || 0;

  const pendingPct = total > 0 ? Math.round((pending / total) * 100) : 0;

  return (
    <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
      {/* Total Tasks */}
      <div className="stat-card total">
        <div className="stat-icon">
          <Layers size={24} />
        </div>
        <div className="stat-content">
          <div className="stat-label">Total Tasks</div>
          <div className="stat-value-row">
            <span className="stat-value">{loading ? '-' : total}</span>
            {overdue > 0 && (
              <span className="stat-subtext" style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <AlertCircle size={13} /> {overdue} overdue
              </span>
            )}
          </div>
          <div className="stat-progress-bar">
            <div className="stat-progress-fill" style={{ width: '100%', background: '#6366f1' }}></div>
          </div>
        </div>
      </div>

      {/* Pending Tasks */}
      <div className="stat-card pending">
        <div className="stat-icon">
          <Clock size={24} />
        </div>
        <div className="stat-content">
          <div className="stat-label">Pending Tasks</div>
          <div className="stat-value-row">
            <span className="stat-value">{loading ? '-' : pending}</span>
            <span className="stat-subtext">{pendingPct}% remaining</span>
          </div>
          <div className="stat-progress-bar">
            <div className="stat-progress-fill" style={{ width: `${pendingPct}%`, background: 'var(--status-pending)' }}></div>
          </div>
        </div>
      </div>

      {/* Completed Tasks */}
      <div className="stat-card completed">
        <div className="stat-icon">
          <CheckCircle2 size={24} />
        </div>
        <div className="stat-content">
          <div className="stat-label">Completed Tasks</div>
          <div className="stat-value-row">
            <span className="stat-value">{loading ? '-' : completed}</span>
            <span className="stat-subtext" style={{ color: 'var(--status-completed)', fontWeight: 700 }}>
              {rate}% Done
            </span>
          </div>
          <div className="stat-progress-bar">
            <div className="stat-progress-fill" style={{ width: `${rate}%`, background: 'var(--status-completed)' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
