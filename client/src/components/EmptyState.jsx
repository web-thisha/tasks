import React from 'react';
import { ClipboardList, Plus, Search, FilterX } from 'lucide-react';

export default function EmptyState({
  hasFilters,
  filterStatus,
  onClearFilters,
  onCreateTask
}) {
  return (
    <div className="empty-state-card">
      <div className="empty-state-icon-wrapper">
        {hasFilters ? (
          <FilterX size={36} strokeWidth={1.8} />
        ) : (
          <ClipboardList size={36} strokeWidth={1.8} />
        )}
      </div>

      <h3 className="empty-state-title">
        {hasFilters
          ? `No ${filterStatus !== 'all' ? filterStatus.replace('_', ' ') : ''} tasks match your filters`
          : 'No tasks on your board yet'}
      </h3>

      <p className="empty-state-description">
        {hasFilters
          ? 'Try adjusting your search query, priority filter, or assignee selection to see more tasks.'
          : 'Get started by creating your team\'s first task using the simple form above or clicking the button below.'}
      </p>

      <div className="empty-state-actions">
        {hasFilters ? (
          <button className="btn btn-secondary" onClick={onClearFilters}>
            Clear All Filters
          </button>
        ) : (
          <button className="btn btn-primary" onClick={onCreateTask}>
            <Plus size={16} strokeWidth={2.5} />
            <span>Create First Task</span>
          </button>
        )}
      </div>
    </div>
  );
}
