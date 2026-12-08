import React, { useState } from 'react';
import { useCompanyStore } from '../state/useCompanyStore';

export const CommandCenter: React.FC = () => {
  const [command, setCommand] = useState('');
  const [result, setResult] = useState<any>(null);
  const { agents, selectAgent } = useCompanyStore();

  const sendCommand = async () => {
    const res = await fetch('/api/ceo/command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command, ceoId: 'ceo-1' }),
    });
    const data = await res.json();
    setResult(data);
  };

  return (
    <div style={
      position: 'fixed', top: 0, right: 0, width: '380px', height: '100vh',
      background: '#0b0b0b', color: '#eee', borderLeft: '1px solid #222',
      zIndex: 100, padding: '20px', boxSizing: 'border-box', overflowY: 'auto',
      fontFamily: 'system-ui, sans-serif',
    }}>
      <h2 style={{ color: '#00ff88', marginTop: 0 }}>CEO Command Center</h2>
      <input
        type="text"
        placeholder="COO, organize the company to launch a new product."
        value={command}
        onChange={(e) => setCommand(e.target.value)}
        style={{ width: '100%', padding: '8px', background: '#111', border: '1px solid #333', color: '#fff', marginBottom: '12px' }}
      />
      <button onClick={sendCommand} style={{ width: '100%', padding: '10px', background: '#00ff88', color: '#000', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
        Execute
      </button>
      {result && (
        <div style={{ marginTop: '16px', background: '#111', padding: '12px', borderRadius: '6px', fontSize: '12px', overflowX: 'auto' }}>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
      <h3 style={{ marginTop: '24px', color: '#888' }}>Employees</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {agents.map((a) => (
          <li key={a.id} style={{ padding: '6px 0', borderBottom: '1px solid #1a1a1a', cursor: 'pointer', onClick: () => selectAgent(a) }}>
            <strong>{a.name}</strong> — {a.role} <span style={{ color: a.state === 'WORKING' ? '#00ff88' : a.state === 'BLOCKED' ? '#ff4444' : '#888' }}>[{a.state}]</span>
          </li>
        ))}
      </ul>
    </div>
  );
};