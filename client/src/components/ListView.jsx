import React from 'react';
import { Clock, Edit3, Trash2, Check, Circle } from 'lucide-react';

export default function ListView({
  tasks,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onSelectTask
}) {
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

  return (
    <div className="list-view-container">
      <div style={{ overflowX: 'auto' }}>
        <table className="task-table">
          <thead>
            <tr>
              <th style={{ width: '45px' }}>Done</th>
              <th style={{ width: '95px' }}>ID</th>
              <th style={{ width: '35%' }}>Title</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Created Date</th>
              <th>Assignee</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => {
              const isCompleted = task.status === 'completed';

              return (
                <tr key={task.id} className={isCompleted ? 'row-completed' : ''}>
                  {/* Control to mark a pending task as completed */}
                  <td>
                    <button
                      type="button"
                      className={`card-check-toggle ${isCompleted ? 'checked' : ''}`}
                      onClick={() => onStatusChange(task.id, isCompleted ? 'pending' : 'completed')}
                      title={isCompleted ? 'Mark as Pending' : 'Mark as Completed'}
                      aria-label="Toggle task status"
                    >
                      {isCompleted ? <Check size={13} strokeWidth={3} /> : <Circle size={13} />}
                    </button>
                  </td>

                  {/* ID */}
                  <td>
                    <span className="task-id-badge">{task.id}</span>
                  </td>

                  {/* Title */}
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <span
                        className={`list-task-title ${isCompleted ? 'completed-text' : ''}`}
                        onClick={() => onSelectTask(task)}
                        title="Click to view details"
                      >
                        {task.title}
                      </span>
                      {task.description && (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '380px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {task.description}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Priority */}
                  <td>
                    <span className={`priority-badge ${task.priority}`}>
                      {task.priority === 'high' && '⚡ High'}
                      {task.priority === 'medium' && '🔹 Medium'}
                      {task.priority === 'low' && '☕ Low'}
                    </span>
                  </td>

                  {/* Status Dropdown/Chip */}
                  <td>
                    <select
                      className="filter-select"
                      style={{
                        padding: '0.35rem 1.8rem 0.35rem 0.65rem',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        backgroundColor:
                          task.status === 'completed'
                            ? 'var(--status-completed-bg)'
                            : 'var(--status-pending-bg)',
                        color:
                          task.status === 'completed'
                            ? 'var(--status-completed)'
                            : 'var(--status-pending)',
                        border: `1px solid ${
                          task.status === 'completed'
                            ? 'var(--status-completed-border)'
                            : 'var(--status-pending-border)'
                        }`
                      }}
                      value={task.status}
                      onChange={(e) => onStatusChange(task.id, e.target.value)}
                    >
                      <option value="pending">⏳ Pending</option>
                      <option value="completed">✓ Completed</option>
                    </select>
                  </td>

                  {/* Created Date */}
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                      <Clock size={13} style={{ color: 'var(--text-subtle)' }} />
                      <span>{formatDate(task.createdAt)}</span>
                    </div>
                  </td>

                  {/* Assignee */}
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <div
                        className="avatar-circle"
                        style={{ backgroundColor: task.assignee_avatar || '#6366f1' }}
                      >
                        {getInitials(task.assignee_name)}
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                        {task.assignee_name}
                      </span>
                    </div>
                  </td>

                  {/* Action Buttons */}
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                      <button
                        className="btn-icon"
                        style={{ width: '30px', height: '30px' }}
                        onClick={() => onEditTask(task)}
                        title="Edit Task"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        className="btn-icon"
                        style={{ width: '30px', height: '30px', color: '#ef4444' }}
                        onClick={() => onDeleteTask(task)}
                        title="Delete Task"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
