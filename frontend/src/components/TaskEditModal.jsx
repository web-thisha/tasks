import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle, Edit3 } from 'lucide-react';

export default function TaskEditModal({ task, isOpen, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('pending');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setPriority(task.priority || 'medium');
      setStatus(task.status || 'pending');
      setDescription(task.description || '');
      setError('');
    }
  }, [task]);

  if (!isOpen || !task) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError('Title is required and cannot be empty');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      await onSave(task.id, {
        title: trimmedTitle,
        priority: priority.toLowerCase(),
        status: status.toLowerCase(),
        description: description.trim()
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update task');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div className="avatar-circle" style={{ background: 'var(--primary)' }}>
              <Edit3 size={14} />
            </div>
            <h2>Edit Task <span className="task-id-badge">{task.id}</span></h2>
          </div>
          <button className="btn-icon" onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="quick-form-error" style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '0.65rem 1rem', borderRadius: '8px' }}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {/* Title */}
            <div className="form-group">
              <label className="form-label" htmlFor="edit-task-title">
                Task Title <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input
                id="edit-task-title"
                type="text"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter task title"
                required
                maxLength={200}
                disabled={isSubmitting}
              />
            </div>

            <div className="form-row">
              {/* Priority */}
              <div className="form-group">
                <label className="form-label" htmlFor="edit-task-priority">
                  Priority <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <select
                  id="edit-task-priority"
                  className="form-select"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="high">⚡ High Priority</option>
                  <option value="medium">🔹 Medium Priority</option>
                  <option value="low">☕ Low Priority</option>
                </select>
              </div>

              {/* Status */}
              <div className="form-group">
                <label className="form-label" htmlFor="edit-task-status">
                  Status <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <select
                  id="edit-task-status"
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="pending">⏳ Pending</option>
                  <option value="completed">✓ Completed</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label" htmlFor="edit-task-desc">
                Description (Optional)
              </label>
              <textarea
                id="edit-task-desc"
                className="form-textarea"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add more details or context..."
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || !title.trim()}
            >
              <Save size={16} />
              <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
