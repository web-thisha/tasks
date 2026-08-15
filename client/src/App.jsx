import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import StatsBar from './components/StatsBar';
import QuickCreateForm from './components/QuickCreateForm';
import FilterBar from './components/FilterBar';
import KanbanBoard from './components/KanbanBoard';
import ListView from './components/ListView';
import LoadingSkeleton from './components/LoadingSkeleton';
import EmptyState from './components/EmptyState';
import TaskModal from './components/TaskModal';
import TaskDetails from './components/TaskDetails';
import ConfirmationModal from './components/ConfirmationModal';
import Toast from './components/Toast';
import { api } from './services/api';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function App() {
  // Theme state
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('teamflow_theme') || 'dark';
  });

  // Data states
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  // View & Filter states
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'list'
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    assignee: 'all',
    search: '',
    sortBy: 'created_desc'
  });

  // Modal states
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultStatusForNew, setDefaultStatusForNew] = useState('pending');
  const [inspectingTask, setInspectingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Toast notifications state
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Theme toggle effect
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('teamflow_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Fetch Team Members
  const fetchMembers = async () => {
    try {
      const res = await api.getMembers();
      if (res.success && res.members) {
        setMembers(res.members);
      }
    } catch (err) {
      console.error('Failed to load team members:', err);
    }
  };

  // Fetch Stats
  const fetchStats = async () => {
    try {
      const res = await api.getStats();
      if (res.success && res.stats) {
        setStats(res.stats);
      }
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  // Fetch Tasks with filters
  const fetchTasks = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    setErrorMessage(null);
    try {
      const res = await api.getTasks(filters);
      const taskList = res.data || res.tasks || [];
      setTasks(taskList);
    } catch (err) {
      console.error('Failed to load tasks:', err);
      setErrorMessage(err.message || 'Unable to connect to backend server. Please verify Express is running on port 5000.');
      addToast('Error loading tasks. Check server connection.', 'error');
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [filters, addToast]);

  // Initial load
  useEffect(() => {
    fetchMembers();
    fetchStats();
    fetchTasks(true);
  }, [fetchTasks]);

  // Filter change handler
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const handleResetFilters = () => {
    setFilters({
      status: 'all',
      priority: 'all',
      assignee: 'all',
      search: '',
      sortBy: 'created_desc'
    });
  };

  // Task creation / update handler
  const handleSaveTask = async (taskData) => {
    if (!taskData.title || !taskData.title.trim()) {
      addToast('Task title cannot be empty.', 'error');
      return;
    }

    try {
      if (taskData.id) {
        // Update
        const res = await api.updateTask(taskData.id, taskData);
        const updated = res.data || res.task || res;
        addToast(`Task #${updated?.id || taskData.id} updated successfully!`, 'success');
        fetchTasks();
        fetchStats();
      } else {
        // Create
        const res = await api.createTask(taskData);
        const created = res.data || res.task || res;
        addToast(`Task #${created?.id || ''} "${created?.title || taskData.title}" created!`, 'success');
        fetchTasks();
        fetchStats();
      }
    } catch (err) {
      console.error('Error saving task:', err);
      addToast(err.message || 'Failed to save task', 'error');
      throw err;
    }
  };

  // Quick status patch (e.g. pending -> completed, or in_progress -> completed)
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      // Optimistic UI update
      setTasks((prevTasks) =>
        prevTasks.map((t) => {
          if (t.id === taskId) {
            let nextProgress = t.progress;
            if (newStatus === 'completed') nextProgress = 100;
            else if (newStatus === 'pending' && t.status === 'completed') nextProgress = 0;
            else if (newStatus === 'in_progress' && t.status === 'pending' && t.progress === 0) nextProgress = 25;
            return { ...t, status: newStatus, progress: nextProgress };
          }
          return t;
        })
      );

      const res = await api.patchTaskStatus(taskId, newStatus);
      const updated = res.data || res.task || res;
      const readableStatus = newStatus.replace('_', ' ');
      addToast(
        newStatus === 'completed'
          ? `Task #${taskId} marked as Completed! 🎉`
          : `Task #${taskId} moved to ${readableStatus}`,
        newStatus === 'completed' ? 'success' : 'info'
      );
      fetchStats();
      // Update inspected task if currently open
      if (inspectingTask && inspectingTask.id === taskId) {
        setInspectingTask(updated);
      }
    } catch (err) {
      console.error('Error changing task status:', err);
      addToast(err.message || 'Failed to update task status.', 'error');
      fetchTasks();
    }
  };

  // Task deletion
  const handleDeleteTaskConfirm = async () => {
    if (!deletingTask) return;
    try {
      const res = await api.deleteTask(deletingTask.id);
      if (res.success) {
        addToast(`Task #${deletingTask.id} deleted.`, 'info');
        setDeletingTask(null);
        if (inspectingTask && inspectingTask.id === deletingTask.id) {
          setInspectingTask(null);
        }
        fetchTasks();
        fetchStats();
      }
    } catch (err) {
      addToast(err.message || 'Failed to delete task.', 'error');
    }
  };

  // Reset demo dataset
  const handleResetDataConfirm = async () => {
    try {
      const res = await api.resetSampleData();
      if (res.success) {
        addToast('Database reset to fresh sample dataset!', 'success');
        setIsResetConfirmOpen(false);
        fetchTasks(true);
        fetchStats();
        fetchMembers();
      }
    } catch (err) {
      addToast(err.message || 'Failed to reset dataset.', 'error');
    }
  };

  // Trigger new task modal
  const handleOpenNewTask = (status = 'pending') => {
    setEditingTask(null);
    setDefaultStatusForNew(status);
    setIsTaskModalOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const hasActiveFilters =
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.assignee !== 'all' ||
    filters.search.trim() !== '';

  return (
    <div className="app-container">
      {/* Navigation Header */}
      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenNewTask={() => handleOpenNewTask('pending')}
        onResetData={() => setIsResetConfirmOpen(true)}
      />

      {/* KPI & Summary Bar */}
      <StatsBar stats={stats} loading={loading} />

      {/* Quick Task Creation Form (Simple Form) */}
      <QuickCreateForm onAddTask={handleSaveTask} members={members} />

      {/* Filter & Toolbar */}
      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        counts={{
          total: stats?.total || tasks.length,
          pending: stats?.pending || 0,
          in_progress: stats?.in_progress || 0,
          completed: stats?.completed || 0
        }}
        members={members}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onResetFilters={handleResetFilters}
      />

      {/* Error State Banner */}
      {errorMessage && (
        <div className="error-banner">
          <div className="error-banner-content">
            <AlertCircle size={20} style={{ color: '#ef4444' }} />
            <div>
              <strong>Error loading tasks:</strong> {errorMessage}
            </div>
          </div>
          <button className="btn btn-secondary" onClick={() => fetchTasks(true)}>
            <RefreshCw size={14} />
            <span>Retry Connection</span>
          </button>
        </div>
      )}

      {/* Main Viewport: Loading, Empty, or Task List/Board */}
      <main>
        {loading ? (
          <LoadingSkeleton viewMode={viewMode} />
        ) : tasks.length === 0 ? (
          <EmptyState
            hasFilters={hasActiveFilters}
            filterStatus={filters.status}
            onClearFilters={handleResetFilters}
            onCreateTask={() => handleOpenNewTask('pending')}
          />
        ) : viewMode === 'kanban' ? (
          <KanbanBoard
            tasks={tasks}
            onEditTask={handleOpenEditTask}
            onDeleteTask={setDeletingTask}
            onStatusChange={handleStatusChange}
            onSelectTask={setInspectingTask}
            onAddNewToStatus={handleOpenNewTask}
          />
        ) : (
          <ListView
            tasks={tasks}
            onEditTask={handleOpenEditTask}
            onDeleteTask={setDeletingTask}
            onStatusChange={handleStatusChange}
            onSelectTask={setInspectingTask}
          />
        )}
      </main>

      {/* Task Create / Edit Modal (Advanced Form) */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleSaveTask}
        initialData={editingTask}
        members={members}
        defaultStatus={defaultStatusForNew}
      />

      {/* Task Deep Detail Drawer / Modal */}
      <TaskDetails
        task={inspectingTask}
        onClose={() => setInspectingTask(null)}
        onEdit={handleOpenEditTask}
        onDelete={setDeletingTask}
        onStatusChange={handleStatusChange}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(deletingTask)}
        title="Delete Task"
        message={`Are you sure you want to permanently delete task #${deletingTask?.id} "${deletingTask?.title}"? This cannot be undone.`}
        confirmText="Delete Task"
        confirmVariant="danger"
        onConfirm={handleDeleteTaskConfirm}
        onCancel={() => setDeletingTask(null)}
      />

      {/* Reset Demo Data Confirmation Modal */}
      <ConfirmationModal
        isOpen={isResetConfirmOpen}
        title="Reset to Sample Data"
        message="This will replace current tasks with standard sample team tasks for demonstration. Continue?"
        confirmText="Reset Dataset"
        confirmVariant="primary"
        onConfirm={handleResetDataConfirm}
        onCancel={() => setIsResetConfirmOpen(false)}
      />

      {/* Floating Toast Notification Stack (Success & Info Feedback) */}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
