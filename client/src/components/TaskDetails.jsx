import React from 'react';
import { X, Calendar, CheckCircle, Clock, Edit3, Trash2, AlertCircle } from 'lucide-react';

export default function TaskDetails({
  task,
  onClose,
  onEdit,
  onDelete,
  onStatusChange
}) {
  if (!task) return null;

  const isCompleted = task.status === 'completed';
  const isOverdue =
    !isCompleted &&
    task.due_date &&
    task.due_date < new Date().toISOString().split('T')[0];

  const getInitials = (name) => {
    if (!name || name === 'Unassigned') return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span className="task-id-badge">{task.id}</span>
            <span className={`priority-badge ${task.priority}`}>
              {task.priority === 'high' && '⚡ High'}
              {task.priority === 'medium' && '🔹 Medium'}
              {task.priority === 'low' && '☕ Low'}
            </span>
            <span className={`status-chip ${task.status}`}>
              {task.status === 'completed' ? '✓ Completed' : '⏳ Pending'}
            </span>
          </div>

          <button className="btn-icon" onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          <h2 style={{ fontSize: '1.35rem', lineHeight: 1.3 }}>{task.title}</h2>

          {task.description ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.95rem', whiteSpace: 'pre-wrap', lineHeight: 1.6, background: 'var(--bg-input)', padding: '1rem', borderRadius: '8px' }}>
              {task.description}
            </div>
          ) : (
            <p style={{ color: 'var(--text-subtle)', fontStyle: 'italic' }}>No description provided for this task.</p>
          )}

          {/* Quick Status Toggle per Business Rules */}
          <div style={{ background: 'var(--bg-tertiary)', padding: '1rem', borderRadius: '10px' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.6rem', textTransform: 'uppercase' }}>
              Task Status
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <button
                className={`btn ${task.status === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.85rem', padding: '0.6rem' }}
                onClick={() => onStatusChange(task.id, 'pending')}
              >
                <Clock size={16} /> Pending
              </button>
              <button
                className={`btn ${task.status === 'completed' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.85rem', padding: '0.6rem' }}
                onClick={() => onStatusChange(task.id, 'completed')}
              >
                <CheckCircle size={16} /> Completed
              </button>
            </div>
          </div>

          {/* Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {/* Assignee */}
            <div className="stat-card" style={{ padding: '0.85rem' }}>
              <div
                className="avatar-circle"
                style={{ width: '36px', height: '36px', fontSize: '0.85rem', backgroundColor: task.assignee_avatar || '#6366f1' }}
              >
                {getInitials(task.assignee_name)}
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600 }}>Assignee</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>{task.assignee_name}</div>
              </div>
            </div>

            {/* Due Date */}
            <div className="stat-card" style={{ padding: '0.85rem' }}>
              <div className="stat-icon" style={{ width: '36px', height: '36px', background: isOverdue ? 'rgba(239, 68, 68, 0.15)' : 'var(--bg-tertiary)', color: isOverdue ? '#ef4444' : 'var(--text-muted)' }}>
                {isOverdue ? <AlertCircle size={18} /> : <Calendar size={18} />}
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600 }}>
                  {isOverdue ? 'Overdue Deadline' : 'Due Date'}
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: isOverdue ? '#ef4444' : 'var(--text-main)' }}>
                  {task.due_date || 'No due date'}
                </div>
              </div>
            </div>
          </div>

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                Tags & Categories
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {task.tags.map((t, i) => (
                  <span key={i} className="tag-badge" style={{ fontSize: '0.8rem', padding: '0.25rem 0.65rem' }}>
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Metadata timestamps */}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-subtle)', paddingTop: '0.5rem', borderTop: '1px solid var(--border-subtle)' }}>
            <span>Created: {task.createdAt || 'Just now'}</span>
            <span>Updated: {task.updatedAt || 'Just now'}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <button
            className="btn btn-danger"
            onClick={() => {
              onClose();
              onDelete(task);
            }}
          >
            <Trash2 size={16} />
            <span>Delete</span>
          </button>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                onClose();
                onEdit(task);
              }}
            >
              <Edit3 size={16} />
              <span>Edit Task</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
