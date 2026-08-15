import React from 'react';
import { Layers, Clock, CheckCircle2 } from 'lucide-react';

export default function StatsBar({ counts, loading }) {
  const total = counts?.total || 0;
  const pending = counts?.pending || 0;
  const completed = counts?.completed || 0;
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const pendingPct = total > 0 ? Math.round((pending / total) * 100) : 0;

  return (
    <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
      {/* Total Tasks */}
      <div className="stat-card total">
        <div className="stat-icon">
          <Layers size={22} />
        </div>
        <div className="stat-content">
          <div className="stat-label">Total Tasks</div>
          <div className="stat-value-row">
            <span className="stat-value">{loading ? '-' : total}</span>
          </div>
          <div className="stat-progress-bar">
            <div className="stat-progress-fill" style={{ width: '100%', background: '#6366f1' }}></div>
          </div>
        </div>
      </div>

      {/* Pending Tasks */}
      <div className="stat-card pending">
        <div className="stat-icon">
          <Clock size={22} />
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
          <CheckCircle2 size={22} />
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
