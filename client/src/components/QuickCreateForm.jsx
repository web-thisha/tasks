import React, { useState } from 'react';
import { Plus, Sparkles, AlertCircle } from 'lucide-react';

export default function QuickCreateForm({ onAddTask, members = [] }) {
  const [title, setTitle] = useState('');
  const [assigneeName, setAssigneeName] = useState('Unassigned');
  const [priority, setPriority] = useState('medium');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = title.trim();

    if (!trimmed) {
      setError('Title is required');
      return;
    }

    if (trimmed.length > 200) {
      setError('Title cannot exceed 200 characters');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      const member = members.find((m) => m.name === assigneeName);
      const assigneeAvatar = member ? member.avatar_color : '#64748B';

      // Business Rules: title and priority required, status starts with pending
      await onAddTask({
        title: trimmed,
        priority: priority.toLowerCase(),
        assignee_name: assigneeName,
        assignee_avatar: assigneeAvatar,
        status: 'pending',
        tags: []
      });

      setTitle('');
    } catch (err) {
      setError(err.message || 'Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="quick-create-card">
      <form onSubmit={handleSubmit} className="quick-create-form">
        <div className="quick-input-wrap">
          <Sparkles size={18} className="quick-input-icon" />
          <input
            type="text"
            className={`quick-input ${error ? 'has-error' : ''}`}
            placeholder="Add a new task... (Type title and press Enter)"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            disabled={isSubmitting}
            maxLength={200}
          />
        </div>

        <div className="quick-controls">
          {/* Priority dropdown per Business Rules: low, medium, high */}
          <select
            className="filter-select quick-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            title="Priority (low, medium, high)"
            disabled={isSubmitting}
          >
            <option value="high">⚡ High Priority</option>
            <option value="medium">🔹 Medium Priority</option>
            <option value="low">☕ Low Priority</option>
          </select>

          {/* Assignee */}
          <select
            className="filter-select quick-select"
            value={assigneeName}
            onChange={(e) => setAssigneeName(e.target.value)}
            title="Assignee"
            disabled={isSubmitting}
          >
            <option value="Unassigned">👤 Unassigned</option>
            {members.map((m) => (
              <option key={m.id || m.name} value={m.name}>
                👤 {m.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="btn btn-primary quick-submit-btn"
            disabled={isSubmitting || !title.trim()}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>{isSubmitting ? 'Adding...' : 'Add Task'}</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="quick-form-error">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
