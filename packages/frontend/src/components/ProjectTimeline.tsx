import React, { useEffect, useState } from 'react';

export const ProjectTimeline: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/projects')
      .then(r => r.json())
      .then(data => setProjects(data));
  }, []);

  return (
    <div style={{
      position: 'fixed', top: 0, right: 0, width: '420px', height: '50vh',
      background: '#0b0b0b', color: '#eee', borderLeft: '1px solid #222', borderBottom: '1px solid #222',
      zIndex: 100, padding: '20px', boxSizing: 'border-box', overflowY: 'auto',
      fontFamily: 'system-ui, sans-serif',
    }}>
      <h2 style={{ color: '#00ff88', marginTop: 0 }}>Project Timeline</h2>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {projects.map((p: any) => (
          <li key={p.id} style={{ padding: '12px', borderBottom: '1px solid #1a1a1a', background: '#0f0f0f', borderRadius: '6px', marginBottom: '10px' }}>
            <strong style={{ color: '#00ff88' }}>{p.name}</strong>
            <br/>
            <small style={{ color: '#888' }}>{p.description}</small>
            <br/>
            <span style={{ color: '#3388ff', fontWeight: 'bold' }}>Manager: {p.manager?.name}</span>
            <br/>
            <span style={{ color: p.status === 'ACTIVE' ? '#00ff88' : '#888' }}>Status: {p.status}</span>
            <div style={{ marginTop: '8px', height: '4px', background: '#1a1a1a', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: '60%', background: '#3388ff' }}></div>
            </div>
            <small style={{ color: '#666', marginTop: '4px', display: 'block' }}>{p.tasks?.length || 0} tasks</small>
          </li>
        ))}
      </ul>
    </div>
  );
};