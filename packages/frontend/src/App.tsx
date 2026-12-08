import React, { useEffect, useState } from 'react';
import { OfficeScene } from './office/OfficeScene';
import { CommandCenter } from './ceo/CommandCenter';
import { AgentPanel } from './ceo/AgentPanel';
import { TaskBoard } from './components/TaskBoard';
import { CommunicationPanel } from './components/CommunicationPanel';
import { ProjectTimeline } from './components/ProjectTimeline';
import { NotificationFeed } from './components/NotificationFeed';
import { useCompanyStore } from './state/useCompanyStore';
import { io } from 'socket.io-client';

const socket = io('http://localhost:4000');

export const App: React.FC = () => {
  const [connected, setConnected] = useState(false);
  const { setAgents, updateAgentState } = useCompanyStore();

  useEffect(() => {
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('office.state', (agents: any[]) => setAgents(agents));
    socket.on('agent.state.changed', (data: any) => updateAgentState(data.agentId, data));
    socket.on('company.event', (ev: any) => {
      console.log('Company event:', ev);
    });
    return () => socket.disconnect();
  }, []);

  return (
    <div style={{ margin: 0, height: '100vh', background: '#050505' }}>
      <OfficeScene />
      <CommandCenter />
      <AgentPanel />
      <TaskBoard />
      <CommunicationPanel />
      <ProjectTimeline />
      <NotificationFeed />
      <div style={{
        position: 'fixed', bottom: 20, left: 20, color: '#666', fontSize: '12px',
        fontFamily: 'monospace',
      }}>
        {connected ? '● Backend Connected' : '○ Backend Disconnected'}
      </div>
    </div>
  );
};