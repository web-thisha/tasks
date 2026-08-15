import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import StatsBar from './components/StatsBar';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import TaskEditModal from './components/TaskEditModal';
import Toast from './components/Toast';
import { taskApi } from './services/taskApi';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('teamflow_theme') || 'dark';
  });

  // Apply theme to document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('teamflow_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Toast confirmation helper
  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch tasks with current status filter
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const res = await taskApi.getTasks({
        status: statusFilter !== 'all' ? statusFilter : undefined
      });
      const taskList = res?.data || res?.tasks || (Array.isArray(res) ? res : []);
      setTasks(taskList);
    } catch (err) {
      console.error('Failed to load tasks:', err);
      const msg = err.message || 'Unable to connect to the backend server';
      setErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  // Initial load and reload when statusFilter changes
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Task creation handler with immediate optimistic addition & filter auto-switch
  const handleTaskCreated = async ({ title, priority }) => {
    try {
      const res = await taskApi.createTask({
        title: title.trim(),
        priority: priority.toLowerCase()
      });

      const newTask = res?.data || res?.task || res;
      if (newTask && newTask.id) {
        // If current filter is 'completed', auto-switch to 'all' so user immediately sees the task
        if (statusFilter === 'completed') {
          setStatusFilter('all');
        }
        // Prepend task immediately
        setTasks((prev) => [newTask, ...prev.filter((t) => t.id !== newTask.id)]);
        showToast(`✓ Task ${newTask.id} "${newTask.title}" created (Status: Pending)!`, 'success');
      } else {
        showToast('✓ Task created successfully!', 'success');
      }

      // Re-fetch to ensure database synchronization
      await fetchTasks();
    } catch (err) {
      console.error('Task creation error:', err);
      showToast(err.message || 'Failed to create task', 'error');
      throw err;
    }
  };

  // Task status update handler
  const handleStatusToggle = async (taskId, nextStatus) => {
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t))
    );

    try {
      const res = await taskApi.updateTaskStatus(taskId, nextStatus);
      const updated = res?.data || res?.task || res;
      showToast(
        nextStatus === 'completed'
          ? `✓ Task ${taskId} marked as completed!`
          : `↺ Task ${taskId} reopened as pending!`,
        'success'
      );
      fetchTasks();
    } catch (err) {
      console.error('Status update error:', err);
      showToast(err.message || 'Failed to update task status', 'error');
      fetchTasks();
    }
  };

  // Task editing handler
  const handleEditTask = (task) => {
    setEditingTask(task);
  };

  const handleSaveTaskEdit = async (taskId, updatedData) => {
    try {
      const res = await taskApi.updateTask(taskId, updatedData);
      const updated = res?.data || res?.task || res;
      showToast(`✓ Task ${taskId} updated successfully!`, 'success');
      fetchTasks();
    } catch (err) {
      console.error('Task edit error:', err);
      showToast(err.message || 'Failed to update task', 'error');
      throw err;
    }
  };

  // Task deletion handler
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm(`Are you sure you want to delete task ${taskId}? This cannot be undone.`)) {
      return;
    }

    try {
      await taskApi.deleteTask(taskId);
      showToast(`🗑️ Task ${taskId} deleted successfully`, 'info');
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      fetchTasks();
    } catch (err) {
      console.error('Task delete error:', err);
      showToast(err.message || 'Failed to delete task', 'error');
    }
  };

  // Reset demo sample data
  const handleResetData = async () => {
    try {
      await taskApi.resetDemoData();
      showToast('Database reset to clean state', 'info');
      setStatusFilter('all');
      fetchTasks();
    } catch (err) {
      console.error('Reset error:', err);
      showToast('Failed to reset data', 'error');
    }
  };

  // Calculate live counts
  const allTasksCount = tasks.length;
  const pendingCount = tasks.filter((t) => t.status === 'pending').length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  const counts = {
    total: allTasksCount,
    pending: pendingCount,
    completed: completedCount
  };

  return (
    <div className="app-layout">
      {/* Toast Alerts */}
      <Toast toasts={toasts} onDismiss={dismissToast} />

      {/* Edit Task Modal */}
      <TaskEditModal
        task={editingTask}
        isOpen={Boolean(editingTask)}
        onClose={() => setEditingTask(null)}
        onSave={handleSaveTaskEdit}
      />

      {/* Main Container */}
      <div className="app-container">
        {/* Header */}
        <Header
          theme={theme}
          onToggleTheme={toggleTheme}
          onResetData={handleResetData}
        />

        {/* Main Content Area */}
        <main className="main-content" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Top KPI Metrics Bar */}
          <StatsBar counts={counts} loading={loading} />

          {/* Inline Quick Task Creation Form */}
          <TaskForm onTaskCreated={handleTaskCreated} />

          {/* Task List with Status Filter & State Handlers */}
          <TaskList
            tasks={tasks}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            counts={counts}
            loading={loading}
            error={errorMessage}
            onRetry={fetchTasks}
            onStatusToggle={handleStatusToggle}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
          />
        </main>
      </div>
    </div>
  );
}
