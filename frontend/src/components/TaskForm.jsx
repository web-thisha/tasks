import React, { useState } from 'react';
import { Plus, Sparkles, AlertCircle } from 'lucide-react';

export default function TaskForm({ onTaskCreated }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();

    // Friendly validation feedback
    if (!trimmedTitle) {
      setError('Please enter a task title to create a task.');
      return;
    }

    if (trimmedTitle.length > 200) {
      setError('Task title cannot exceed 200 characters.');
      return;
    }

    if (!priority) {
      setError('Please select a priority (High, Medium, or Low).');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      await onTaskCreated({
        title: trimmedTitle,
        priority: priority.toLowerCase()
      });

      // Clear input on success
      setTitle('');
      setPriority('medium');
    } catch (err) {
      setError(err.message || 'Failed to create task. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="quick-create-card">
      <form onSubmit={handleSubmit} className="quick-create-form">
        {/* Title Field */}
        <div className="quick-input-wrap">
          <Sparkles size={18} className="quick-input-icon" />
          <input
            id="task-title-input"
            type="text"
            className={`quick-input ${error ? 'has-error' : ''}`}
            placeholder="Add a new task... (e.g. Prepare weekly report)"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            disabled={isSubmitting}
            maxLength={200}
            autoComplete="off"
          />
        </div>

        {/* Priority & Submit Controls */}
        <div className="quick-controls">
          {/* Priority Field: low, medium, high */}
          <select
            id="task-priority-select"
            className="filter-select quick-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            title="Select Priority"
            disabled={isSubmitting}
          >
            <option value="high">⚡ High Priority</option>
            <option value="medium">🔹 Medium Priority</option>
            <option value="low">☕ Low Priority</option>
          </select>

          {/* Submit Button - Always clickable so user gets instant error feedback if title is empty */}
          <button
            type="submit"
            className="btn btn-primary quick-submit-btn"
            disabled={isSubmitting}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>{isSubmitting ? 'Creating...' : 'Create Task'}</span>
          </button>
        </div>
      </form>

      {/* Validation / Error message */}
      {error && (
        <div className="quick-form-error">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
