import React, { useEffect, useState } from 'react';
import { useCompanyStore } from '../state/useCompanyStore';

export const TaskBoard: React.FC = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const { agents } = useCompanyStore();

  useEffect(() => {
    fetch('/api/tasks')
      .then(r => r.json())
      .then(data => setTasks(data));
  }, []);

  const statusColor = (s: string) => {
    switch (s) {
      case 'COMPLETED': return '#00ff88';
      case 'BLOCKED': return '#ff4444';
      case 'IN_PROGRESS': return '#3388ff';
      case 'WAITING': return '#ffaa00';
      default: return '#888';
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '420px', height: '100vh',
      background: '#0b0b0b', color: '#eee', borderRight: '1px solid #222',
      zIndex: 100, padding: '20px', boxSizing: 'border-box', overflowY: 'auto',
      fontFamily: 'system-ui, sans-serif',
    }}>
      <h2 style={{ color: '#00ff88', marginTop: 0 }}>Task Board</h2>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        {["ALL", "NEW", "IN_PROGRESS", "BLOCKED", "COMPLETED"].map(filter => (
          <button key={filter} onClick={() => {}}
            style={{ padding: '4px 10px', background: '#111', border: '1px solid #333', color: '#eee', cursor: 'pointer', fontSize: '12px' }}>
            {filter}
          </button>
        ))}
      </div>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {tasks.map((t: any) => (
          <li key={t.id} style={{ padding: '10px', borderBottom: '1px solid #1a1a1a', background: '#0f0f0f', borderRadius: '6px', marginBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <strong style={{ color: '#00ff88' }}>{t.name}</strong>
                <br/>
                <small style={{ color: '#888' }}>{t.assignee?.name || 'Unassigned'} — {t.assignee?.role}</small>
                <br/>
                <small style={{ color: '#666' }}>{t.department?.name}</small>
              </div>
              <span style={{ color: statusColor(t.status), fontWeight: 'bold', fontSize: '11px' }}>{t.status}</span>
            </div>
            <div style={{ marginTop: '6px', height: '6px', background: '#1a1a1a', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: t.progress + '%', background: statusColor(t.status) }}></div>
            </div>
            <small style={{ color: '#666', marginTop: '4px', display: 'block' }}>Progress: {t.progress}% | Priority: {t.priority}</small>
          </li>
        ))}
      </ul>
      <div style={{ marginTop: '20px', fontSize: '11px', color: '#666' }}>
        Agents online: {agents.filter((a: any) => a.state !== 'IDLE').length} / {agents.length}
      </div>
    </div>
  );
};