import React, { useState } from 'react';
import { Plus, CheckCircle2, Clock, Inbox } from 'lucide-react';
import TaskCard from './TaskCard';

export default function KanbanBoard({
  tasks,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onSelectTask,
  onAddNewToStatus
}) {
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  // Business Rules: Allowed statuses are pending and completed
  const columns = [
    {
      id: 'pending',
      title: 'Pending',
      icon: Clock,
      dotClass: 'pending',
      tasks: tasks.filter((t) => t.status === 'pending'),
      emptyMsg: 'No pending tasks. Great job!'
    },
    {
      id: 'completed',
      title: 'Completed',
      icon: CheckCircle2,
      dotClass: 'completed',
      tasks: tasks.filter((t) => t.status === 'completed'),
      emptyMsg: 'No tasks completed yet.'
    }
  ];

  const handleDragStart = (e, taskId) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId.toString());
  };

  const handleDragOver = (e, columnId) => {
    e.preventDefault();
    if (dragOverColumn !== columnId) {
      setDragOverColumn(columnId);
    }
  };

  const handleDragLeave = (e, columnId) => {
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setDragOverColumn(null);
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    setDragOverColumn(null);
    const taskIdStr = e.dataTransfer.getData('text/plain') || (draggedTaskId ? draggedTaskId.toString() : null);
    if (!taskIdStr) return;

    const taskId = taskIdStr;
    const task = tasks.find((t) => t.id === taskId);
    if (task && task.status !== targetStatus) {
      onStatusChange(taskId, targetStatus);
    }
    setDraggedTaskId(null);
  };

  return (
    <div className="kanban-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
      {columns.map((col) => {
        const isOver = dragOverColumn === col.id;

        return (
          <div
            key={col.id}
            className={`kanban-column ${isOver ? 'drag-over' : ''}`}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={(e) => handleDragLeave(e, col.id)}
            onDrop={(e) => handleDrop(e, col.id)}
          >
            {/* Column Header */}
            <div className="column-header">
              <div className="column-title-wrap">
                <span className={`column-dot ${col.dotClass}`}></span>
                <span className="column-title">{col.title} Tasks</span>
                <span className="column-count">{col.tasks.length}</span>
              </div>

              {col.id === 'pending' && (
                <button
                  className="column-add-btn"
                  onClick={() => onAddNewToStatus('pending')}
                  title="Add new pending task"
                >
                  <Plus size={16} />
                </button>
              )}
            </div>

            {/* Cards List */}
            <div className="column-cards-list">
              {col.tasks.length === 0 ? (
                <div className="empty-column">
                  <Inbox size={28} strokeWidth={1.5} />
                  <span>{col.emptyMsg}</span>
                  {col.id === 'pending' && (
                    <button
                      className="btn btn-outline"
                      style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', marginTop: '0.25rem' }}
                      onClick={() => onAddNewToStatus('pending')}
                    >
                      + Add Task
                    </button>
                  )}
                </div>
              ) : (
                col.tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                    onStatusChange={onStatusChange}
                    onSelectTask={onSelectTask}
                    onDragStart={handleDragStart}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
