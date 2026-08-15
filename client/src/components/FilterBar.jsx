import React from 'react';
import { Search, X, Kanban, List, Filter } from 'lucide-react';

export default function FilterBar({
  filters,
  onFilterChange,
  counts,
  members,
  viewMode,
  onViewModeChange,
  onResetFilters
}) {
  const hasActiveFilters =
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.assignee !== 'all' ||
    filters.search.trim() !== '';

  return (
    <div className="filter-toolbar">
      <div className="filter-main-row">
        {/* Status Filter Tabs per Business Rules: pending and completed */}
        <div className="status-tabs">
          <button
            className={`tab-btn ${filters.status === 'all' ? 'active' : ''}`}
            onClick={() => onFilterChange('status', 'all')}
          >
            All
            <span className="tab-badge">{counts.total || 0}</span>
          </button>
          <button
            className={`tab-btn ${filters.status === 'pending' ? 'active' : ''}`}
            onClick={() => onFilterChange('status', 'pending')}
          >
            Pending
            <span className="tab-badge">{counts.pending || 0}</span>
          </button>
          <button
            className={`tab-btn ${filters.status === 'completed' ? 'active' : ''}`}
            onClick={() => onFilterChange('status', 'completed')}
          >
            Completed
            <span className="tab-badge">{counts.completed || 0}</span>
          </button>
        </div>

        {/* View Switcher */}
        <div className="view-switcher">
          <button
            className={`view-btn ${viewMode === 'kanban' ? 'active' : ''}`}
            onClick={() => onViewModeChange('kanban')}
            title="Board View"
          >
            <Kanban size={15} />
            <span>Board</span>
          </button>
          <button
            className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => onViewModeChange('list')}
            title="List View"
          >
            <List size={15} />
            <span>List</span>
          </button>
        </div>
      </div>

      <div className="filter-main-row">
        <div className="filter-controls-group" style={{ flex: 1 }}>
          {/* Search Box */}
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="search-input"
              placeholder="Search by title, tag, or ID..."
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
            />
            {filters.search && (
              <button
                className="clear-search-btn"
                onClick={() => onFilterChange('search', '')}
                title="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Priority Select per Business Rules: low, medium, high */}
          <select
            className="filter-select"
            value={filters.priority}
            onChange={(e) => onFilterChange('priority', e.target.value)}
            title="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="high">⚡ High</option>
            <option value="medium">🔹 Medium</option>
            <option value="low">☕ Low</option>
          </select>

          {/* Assignee Select */}
          <select
            className="filter-select"
            value={filters.assignee}
            onChange={(e) => onFilterChange('assignee', e.target.value)}
            title="Filter by assignee"
          >
            <option value="all">All Assignees</option>
            <option value="Unassigned">Unassigned</option>
            {members.map((m) => (
              <option key={m.id || m.name} value={m.name}>
                {m.name} ({m.role || 'Member'})
              </option>
            ))}
          </select>

          {/* Sort By Select */}
          <select
            className="filter-select"
            value={filters.sortBy}
            onChange={(e) => onFilterChange('sortBy', e.target.value)}
            title="Sort tasks"
          >
            <option value="created_desc">⏱️ Newest First</option>
            <option value="created_asc">⏳ Oldest First</option>
            <option value="priority_desc">🎯 Priority (High to Low)</option>
            <option value="due_date_asc">📅 Due Date (Earliest)</option>
            <option value="title_asc">🔤 Title (A - Z)</option>
          </select>
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            className="btn btn-outline"
            onClick={onResetFilters}
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
          >
            <X size={14} />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="active-filters-chips">
          <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Filter size={12} /> Active Filters:
          </span>
          {filters.status !== 'all' && (
            <span className="filter-chip">
              Status: <strong>{filters.status}</strong>
              <button className="filter-chip-remove" onClick={() => onFilterChange('status', 'all')}>
                <X size={12} />
              </button>
            </span>
          )}
          {filters.priority !== 'all' && (
            <span className="filter-chip">
              Priority: <strong>{filters.priority}</strong>
              <button className="filter-chip-remove" onClick={() => onFilterChange('priority', 'all')}>
                <X size={12} />
              </button>
            </span>
          )}
          {filters.assignee !== 'all' && (
            <span className="filter-chip">
              Assignee: <strong>{filters.assignee}</strong>
              <button className="filter-chip-remove" onClick={() => onFilterChange('assignee', 'all')}>
                <X size={12} />
              </button>
            </span>
          )}
          {filters.search.trim() !== '' && (
            <span className="filter-chip">
              Search: <strong>"{filters.search}"</strong>
              <button className="filter-chip-remove" onClick={() => onFilterChange('search', '')}>
                <X size={12} />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
