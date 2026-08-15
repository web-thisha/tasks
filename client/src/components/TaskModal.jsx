import React, { useState, useEffect } from 'react';
import { X, Plus, AlertCircle } from 'lucide-react';

const PRESET_TAGS = ['Frontend', 'Backend', 'UI/UX', 'Design', 'API', 'Bug', 'Feature', 'DevOps', 'Security', 'QA'];

export default function TaskModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  members = []
}) {
  const isEditing = Boolean(initialData && initialData.id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('pending');
  const [priority, setPriority] = useState('medium');
  const [assigneeName, setAssigneeName] = useState('Unassigned');
  const [assigneeAvatar, setAssigneeAvatar] = useState('#64748B');
  const [dueDate, setDueDate] = useState('');
  const [progress, setProgress] = useState(0);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setTitle(initialData.title || '');
        setDescription(initialData.description || '');
        setStatus(initialData.status === 'completed' ? 'completed' : 'pending');
        setPriority(['low', 'medium', 'high'].includes(initialData.priority) ? initialData.priority : 'medium');
        setAssigneeName(initialData.assignee_name || 'Unassigned');
        setAssigneeAvatar(initialData.assignee_avatar || '#64748B');
        setDueDate(initialData.due_date || '');
        setProgress(initialData.progress !== undefined ? initialData.progress : (initialData.status === 'completed' ? 100 : 0));
        setTags(Array.isArray(initialData.tags) ? initialData.tags : []);
      } else {
        setTitle('');
        setDescription('');
        // Business Rule 3: Every new task must start with status pending
        setStatus('pending');
        setPriority('medium');
        setAssigneeName('Unassigned');
        setAssigneeAvatar('#64748B');
        setDueDate('');
        setProgress(0);
        setTags([]);
      }
      setError('');
      setTagInput('');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleAssigneeSelect = (e) => {
    const selectedName = e.target.value;
    setAssigneeName(selectedName);
    const member = members.find((m) => m.name === selectedName);
    if (member) {
      setAssigneeAvatar(member.avatar_color || '#3B82F6');
    } else {
      setAssigneeAvatar('#64748B');
    }
  };

  const handleAddTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const trimmed = tagInput.trim().replace(/^#/, '');
      if (trimmed && !tags.includes(trimmed)) {
        setTags([...tags, trimmed]);
      }
      setTagInput('');
    }
  };

  const handleAddPresetTag = (tag) => {
    if (!tags.includes(tag)) {
      setTags([...tags, tag]);
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleStatusChange = (newStatus) => {
    setStatus(newStatus);
    if (newStatus === 'completed') {
      setProgress(100);
    } else {
      setProgress(0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    if (!priority) {
      setError('Priority is required.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await onSubmit({
        ...(initialData ? { id: initialData.id } : {}),
        title: title.trim(),
        description: description.trim(),
        priority,
        status: isEditing ? status : 'pending',
        assignee_name: assigneeName,
        assignee_avatar: assigneeAvatar,
        due_date: dueDate || null,
        progress: status === 'completed' ? 100 : Number(progress),
        tags
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h2>{isEditing ? `Edit Task ${initialData?.id || ''}` : 'Create New Task'}</h2>
          <button className="btn-icon" onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} id="task-form">
          <div className="modal-body">
            {error && (
              <div style={{ padding: '0.75rem 1rem', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', color: '#ef4444', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {/* Title */}
            <div className="form-group">
              <label className="form-label" htmlFor="task-title">
                Task Title <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input
                id="task-title"
                type="text"
                className="form-input"
                placeholder="e.g. Prepare weekly report..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
                maxLength={200}
              />
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label" htmlFor="task-desc">Description</label>
              <textarea
                id="task-desc"
                className="form-textarea"
                rows="3"
                placeholder="Add context, acceptance criteria, or details for the team..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              ></textarea>
            </div>

            {/* Row: Priority & Status */}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="task-priority">
                  Priority <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <select
                  id="task-priority"
                  className="form-select"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="high">⚡ High</option>
                  <option value="medium">🔹 Medium</option>
                  <option value="low">☕ Low</option>
                </select>
              </div>

              {isEditing && (
                <div className="form-group">
                  <label className="form-label" htmlFor="task-status">Status</label>
                  <select
                    id="task-status"
                    className="form-select"
                    value={status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                  >
                    <option value="pending">⏳ Pending</option>
                    <option value="completed">✓ Completed</option>
                  </select>
                </div>
              )}
            </div>

            {/* Row: Assignee & Due Date */}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="task-assignee">Assignee</label>
                <select
                  id="task-assignee"
                  className="form-select"
                  value={assigneeName}
                  onChange={handleAssigneeSelect}
                >
                  <option value="Unassigned">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.id || m.name} value={m.name}>
                      {m.name} ({m.role || 'Member'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-due-date">Due Date</label>
                <input
                  id="task-due-date"
                  type="date"
                  className="form-input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>

            {/* Tags section */}
            <div className="form-group">
              <label className="form-label">Tags & Categories</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.4rem' }}>
                {tags.map((tag) => (
                  <span key={tag} className="tag-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    #{tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-subtle)', cursor: 'pointer', display: 'flex' }}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                className="form-input"
                placeholder="Type a tag name and press Enter..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.4rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.725rem', color: 'var(--text-subtle)' }}>Quick suggestions:</span>
                {PRESET_TAGS.filter((pt) => !tags.includes(pt)).slice(0, 6).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => handleAddPresetTag(pt)}
                    style={{
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '4px',
                      color: 'var(--text-muted)',
                      fontSize: '0.7rem',
                      padding: '2px 6px',
                      cursor: 'pointer'
                    }}
                  >
                    +{pt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
