import React from 'react';
import TaskItem from './TaskItem';
import { ClipboardList, FilterX, Loader2, RefreshCw, AlertCircle } from 'lucide-react';

export default function TaskList({
  tasks,
  statusFilter,
  onStatusFilterChange,
  counts,
  loading,
  error,
  onRetry,
  onStatusToggle,
  onEdit,
  onDelete
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Status Filter Bar */}
      <div className="filter-toolbar">
        <div className="filter-main-row">
          <div className="status-tabs">
            <button
              className={`tab-btn ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => onStatusFilterChange('all')}
            >
              All Tasks
              <span className="tab-badge">{counts.total || 0}</span>
            </button>
            <button
              className={`tab-btn ${statusFilter === 'pending' ? 'active' : ''}`}
              onClick={() => onStatusFilterChange('pending')}
            >
              Pending
              <span className="tab-badge">{counts.pending || 0}</span>
            </button>
            <button
              className={`tab-btn ${statusFilter === 'completed' ? 'active' : ''}`}
              onClick={() => onStatusFilterChange('completed')}
            >
              Completed
              <span className="tab-badge">{counts.completed || 0}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="error-banner">
          <div className="error-banner-content">
            <AlertCircle size={20} style={{ color: '#ef4444' }} />
            <div>
              <strong>Error:</strong> {error}
            </div>
          </div>
          <button className="btn btn-secondary" onClick={onRetry}>
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Loading state with message */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem', color: 'var(--primary)', padding: '1.25rem', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <Loader2 size={20} className="loading-spinner" />
            <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>Loading tasks from server...</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
            {[1, 2, 3].map((n) => (
              <div key={n} className="task-card" style={{ opacity: 0.7, gap: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div className="skeleton" style={{ height: '18px', width: '70px', borderRadius: '4px' }}></div>
                  <div className="skeleton" style={{ height: '18px', width: '60px', borderRadius: '10px' }}></div>
                </div>
                <div className="skeleton" style={{ height: '20px', width: '80%', borderRadius: '4px' }}></div>
                <div className="skeleton" style={{ height: '14px', width: '60%', borderRadius: '4px' }}></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                  <div className="skeleton" style={{ height: '16px', width: '100px', borderRadius: '4px' }}></div>
                  <div className="skeleton" style={{ height: '24px', width: '70px', borderRadius: '4px' }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : tasks.length === 0 ? (
        /* Empty state */
        <div className="empty-state-card">
          <div className="empty-state-icon-wrapper">
            {statusFilter !== 'all' ? (
              <FilterX size={36} strokeWidth={1.8} />
            ) : (
              <ClipboardList size={36} strokeWidth={1.8} />
            )}
          </div>
          <h3 className="empty-state-title">
            {statusFilter !== 'all'
              ? `No ${statusFilter} tasks found`
              : 'No tasks found'}
          </h3>
          <p className="empty-state-description">
            {statusFilter !== 'all'
              ? `There are currently no tasks with status "${statusFilter}". Try switching to another filter or create a new task above.`
              : 'Your task list is empty. Add a new task using the simple form above!'}
          </p>
          {statusFilter !== 'all' && (
            <div className="empty-state-actions">
              <button className="btn btn-secondary" onClick={() => onStatusFilterChange('all')}>
                Show All Tasks
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Tasks Grid (Responsive for Desktop & Mobile) */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onStatusToggle={onStatusToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
