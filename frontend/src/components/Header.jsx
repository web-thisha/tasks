import React from 'react';
import { CheckSquare, Moon, Sun, RotateCcw } from 'lucide-react';

export default function Header({ theme, onToggleTheme, onResetData }) {
  return (
    <header className="app-header">
      <div className="header-left">
        <div className="logo-icon-wrapper">
          <CheckSquare size={22} className="logo-icon" />
        </div>
        <div className="app-title-group">
          <div className="brand-badge">Agile Sprint v2.0</div>
          <h1 className="app-title">TeamFlow</h1>
          <span className="app-subtitle">Simple Team Task Tracker</span>
        </div>
      </div>

      <div className="header-actions">
        {/* Reset Sample Data */}
        <button
          className="btn-icon"
          onClick={onResetData}
          title="Reset sample database tasks"
        >
          <RotateCcw size={16} />
        </button>

        {/* Theme Toggle */}
        <button
          className="theme-toggle-btn"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
      </div>
    </header>
  );
}
