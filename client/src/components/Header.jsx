import React from 'react';
import { CheckSquare, Plus, RotateCcw, Sun, Moon } from 'lucide-react';

export default function Header({ theme, toggleTheme, onOpenNewTask, onResetData }) {
  return (
    <header className="app-header">
      <div className="brand-section">
        <div className="brand-icon-wrapper">
          <CheckSquare size={26} strokeWidth={2.4} />
        </div>
        <div className="brand-info">
          <h1>TeamFlow</h1>
          <p>Team Task Tracker & Daily Work Board</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          className="btn btn-outline"
          onClick={onResetData}
          title="Reset tasks to sample demo dataset"
          style={{ fontSize: '0.85rem' }}
        >
          <RotateCcw size={15} />
          <span>Reset Demo</span>
        </button>

        <button
          className="btn-icon"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button className="btn btn-primary" onClick={onOpenNewTask}>
          <Plus size={18} strokeWidth={2.5} />
          <span>New Task</span>
        </button>
      </div>
    </header>
  );
}
