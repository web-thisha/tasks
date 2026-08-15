import React from 'react';
import { Calendar, Clock, Edit3, Trash2, AlertCircle, Circle, Check } from 'lucide-react';

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onSelectTask,
  onDragStart
}) {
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

  const formatDate = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return isoString.split('T')[0] || isoString;
    }
  };

  const handleToggleCompleted = (e) => {
    e.stopPropagation();
    onStatusChange(task.id, isCompleted ? 'pending' : 'completed');
  };

  return (
    <div
      className={`task-card ${isCompleted ? 'is-completed' : ''}`}
      draggable
      onDragStart={(e) => onDragStart && onDragStart(e, task.id)}
    >
      {/* Card Top: ID Badge, Priority & Status */}
      <div className="card-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          {/* Button/Control to mark pending task as completed */}
          <button
            type="button"
            className={`card-check-toggle ${isCompleted ? 'checked' : ''}`}
            onClick={handleToggleCompleted}
            title={isCompleted ? 'Mark as Pending' : 'Mark as Completed'}
            aria-label="Toggle task completion status"
          >
            {isCompleted ? <Check size={13} strokeWidth={3} /> : <Circle size={13} />}
          </button>

          <span className="task-id-badge">{task.id}</span>

          {/* Priority */}
          <span className={`priority-badge ${task.priority}`}>
            {task.priority === 'high' && '⚡ High'}
            {task.priority === 'medium' && '🔹 Medium'}
            {task.priority === 'low' && '☕ Low'}
          </span>
        </div>

        {/* Status Badge */}
        <span className={`status-chip ${task.status}`} style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem' }}>
          {isCompleted ? 'Completed' : 'Pending'}
        </span>
      </div>

      {/* Title */}
      <h3
        className={`card-title ${isCompleted ? 'completed-text' : ''}`}
        onClick={() => onSelectTask(task)}
        title="Click to view details"
      >
        {task.title}
      </h3>

      {/* Description */}
      {task.description && (
        <p className="card-description">{task.description}</p>
      )}

      {/* Footer Info: Created Date & Assignee */}
      <div className="card-footer">
        <div className="card-assignee" title={`Assigned to: ${task.assignee_name}`}>
          <div
            className="avatar-circle"
            style={{ backgroundColor: task.assignee_avatar || '#6366f1' }}
          >
            {getInitials(task.assignee_name)}
          </div>
          <span style={{ maxWidth: '95px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {task.assignee_name}
          </span>
        </div>

        {/* Created Date requirement */}
        <div className="card-due-date" title={`Created on: ${task.createdAt || 'N/A'}`}>
          <Clock size={13} style={{ color: 'var(--text-subtle)' }} />
          <span>{formatDate(task.createdAt)}</span>
        </div>
      </div>

      {/* Action Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.25rem' }}>
        <button
          className={`quick-action-btn ${isCompleted ? '' : 'btn-mark-complete'}`}
          onClick={() => onStatusChange(task.id, isCompleted ? 'pending' : 'completed')}
          title={isCompleted ? 'Move back to Pending' : 'Mark as Completed'}
        >
          {isCompleted ? '↺ Reopen' : '✓ Mark Completed'}
        </button>

        <div style={{ display: 'flex', gap: '0.35rem' }}>
          <button
            className="btn-icon"
            style={{ width: '28px', height: '28px' }}
            onClick={() => onEdit(task)}
            title="Edit Task"
          >
            <Edit3 size={13} />
          </button>
          <button
            className="btn-icon"
            style={{ width: '28px', height: '28px', color: '#ef4444' }}
            onClick={() => onDelete(task)}
            title="Delete Task"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
