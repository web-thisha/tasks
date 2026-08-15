import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSkeleton({ viewMode = 'kanban' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Loading message & indicator */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem', color: 'var(--primary)', padding: '1rem', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
        <Loader2 size={18} className="loading-spinner" />
        <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Loading tasks from server...</span>
      </div>

      {viewMode === 'list' ? (
        <div className="list-view-container" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div className="skeleton" style={{ width: '24px', height: '24px', borderRadius: '50%' }}></div>
                <div className="skeleton" style={{ height: '20px', flex: 2, borderRadius: '6px' }}></div>
                <div className="skeleton" style={{ height: '24px', width: '90px', borderRadius: '12px' }}></div>
                <div className="skeleton" style={{ height: '24px', width: '70px', borderRadius: '12px' }}></div>
                <div className="skeleton" style={{ height: '20px', width: '120px', borderRadius: '6px' }}></div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="kanban-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
          {[1, 2].map((col) => (
            <div key={col} className="kanban-column" style={{ opacity: 0.8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                <div className="skeleton" style={{ height: '22px', width: '110px', borderRadius: '6px' }}></div>
                <div className="skeleton" style={{ height: '22px', width: '28px', borderRadius: '12px' }}></div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[1, 2].map((card) => (
                  <div
                    key={card}
                    className="task-card"
                    style={{ cursor: 'default', background: 'var(--bg-secondary)', gap: '0.75rem' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div className="skeleton" style={{ height: '18px', width: '60px', borderRadius: '10px' }}></div>
                      <div className="skeleton" style={{ height: '18px', width: '50px', borderRadius: '6px' }}></div>
                    </div>
                    <div className="skeleton" style={{ height: '20px', width: '85%', borderRadius: '4px' }}></div>
                    <div className="skeleton" style={{ height: '14px', width: '60%', borderRadius: '4px' }}></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                      <div className="skeleton" style={{ height: '22px', width: '80px', borderRadius: '11px' }}></div>
                      <div className="skeleton" style={{ height: '16px', width: '70px', borderRadius: '4px' }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
