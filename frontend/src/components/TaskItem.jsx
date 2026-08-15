import React from 'react';
import { Clock, Trash2, Check, Circle, Edit3 } from 'lucide-react';

export default function TaskItem({ task, onStatusToggle, onEdit, onDelete }) {
  const isCompleted = task.status === 'completed';

  const formatDate = (isoString) => {
    if (!isoString) return '-';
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

  const handleToggle = (e) => {
    e.stopPropagation();
    onStatusToggle(task.id, isCompleted ? 'pending' : 'completed');
  };

  return (
    <div className={`task-card ${isCompleted ? 'is-completed' : ''}`}>
      {/* Top Header: Checkbox, ID, Priority, Status */}
      <div className="card-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          {/* Button/control to mark a pending task as completed */}
          <button
            type="button"
            className={`card-check-toggle ${isCompleted ? 'checked' : ''}`}
            onClick={handleToggle}
            title={isCompleted ? 'Mark as Pending' : 'Mark as Completed'}
            aria-label="Toggle task status"
          >
            {isCompleted ? <Check size={13} strokeWidth={3} /> : <Circle size={13} />}
          </button>

          {/* Task ID */}
          <span className="task-id-badge">{task.id}</span>

          {/* Task Priority */}
          <span className={`priority-badge ${task.priority}`}>
            {task.priority === 'high' && '⚡ High'}
            {task.priority === 'medium' && '🔹 Medium'}
            {task.priority === 'low' && '☕ Low'}
          </span>
        </div>

        {/* Task Status */}
        <span className={`status-chip ${task.status}`}>
          {isCompleted ? '✓ Completed' : '⏳ Pending'}
        </span>
      </div>

      {/* Task Title */}
      <h3 className={`card-title ${isCompleted ? 'completed-text' : ''}`}>
        {task.title}
      </h3>

      {/* Task Description */}
      {task.description && (
        <p className="card-description">{task.description}</p>
      )}

      {/* Footer: Created Date & Actions */}
      <div className="card-footer">
        {/* Created Date */}
        <div className="card-due-date" title={`Created at: ${task.createdAt || 'N/A'}`}>
          <Clock size={13} style={{ color: 'var(--text-subtle)' }} />
          <span>Created: {formatDate(task.createdAt)}</span>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <button
            className="quick-action-btn"
            onClick={handleToggle}
            title={isCompleted ? 'Reopen task' : 'Mark task completed'}
          >
            {isCompleted ? '↺ Reopen' : '✓ Complete'}
          </button>

          {/* Edit Button (Optional Extension) */}
          <button
            className="btn-icon"
            style={{ width: '28px', height: '28px' }}
            onClick={() => onEdit(task)}
            title="Edit task"
          >
            <Edit3 size={13} />
          </button>

          {/* Delete Button (Optional Extension) */}
          <button
            className="btn-icon"
            style={{ width: '28px', height: '28px', color: '#ef4444' }}
            onClick={() => onDelete(task.id)}
            title="Delete task"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
