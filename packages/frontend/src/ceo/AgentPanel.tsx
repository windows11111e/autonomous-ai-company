import React from 'react';
import { useCompanyStore } from '../state/useCompanyStore';

export const AgentPanel: React.FC = () => {
  const { selectedAgent } = useCompanyStore();
  if (!selectedAgent) return null;

  return (
    <div style={
      position: 'fixed', bottom: 0, left: 0, width: '340px', height: '300px',
      background: '#0b0b0b', color: '#eee', borderTop: '1px solid #222', borderRight: '1px solid #222',
      zIndex: 100, padding: '16px', boxSizing: 'border-box', fontFamily: 'system-ui, sans-serif',
    }}>
      <h3 style={{ marginTop: 0, color: '#00ff88' }}>{selectedAgent.name}</h3>
      <p><strong>Role:</strong> {selectedAgent.role}</p>
      <p><strong>Department:</strong> {selectedAgent.departmentId}</p>
      <p><strong>Location:</strong> {selectedAgent.location}</p>
      <p><strong>Activity:</strong> {selectedAgent.activity}</p>
      <p><strong>State:</strong> <span style={{ color: selectedAgent.state === 'WORKING' ? '#00ff88' : selectedAgent.state === 'BLOCKED' ? '#ff4444' : '#888' }}>{selectedAgent.state}</span></p>
      <p><strong>Performance:</strong> {selectedAgent.performance}</p>
      <p><strong>Current Task:</strong> {selectedAgent.currentTaskId || 'None'}</p>
    </div>
  );
};