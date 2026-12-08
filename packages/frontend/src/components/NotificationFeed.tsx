import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:4000');

export const NotificationFeed: React.FC = () => {
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/notifications?userId=ceo-1')
      .then(r => r.json())
      .then(data => setNotifications(data));

    socket.on('notification', (n: any) => setNotifications(prev => [n, ...prev]));
    return () => socket.off('notification');
  }, []);

  const priorityColor = (p: string) => p === 'CRITICAL' ? '#ff4444' : p === 'HIGH' ? '#ffaa00' : '#00ff88';

  return (
    <div style={{
      position: 'fixed', bottom: 0, right: 0, width: '340px', maxHeight: '200px',
      background: '#0b0b0b', color: '#eee', border: '1px solid #222', borderTop: 'none', borderLeft: 'none',
      zIndex: 100, padding: '12px', boxSizing: 'border-box', overflowY: 'auto',
      fontFamily: 'system-ui, sans-serif', fontSize: '12px',
    }}>
      <h3 style={{ marginTop: 0, color: '#00ff88', fontSize: '14px' }}>Notifications</h3>
      {notifications.length === 0 && <div style={{ color: '#666' }}>No notifications</div>}
      {notifications.map((n: any) => (
        <div key={n.id} style={{ marginBottom: '8px', padding: '6px', background: '#0f0f0f', borderLeft: `3px solid ${priorityColor(n.priority)}`, borderRadius: '4px' }}>
          <strong>{n.title}</strong><br/>
          {n.body}<br/>
          <small style={{ color: '#666' }}>{new Date(n.createdAt).toLocaleString()}</small>
        </div>
      ))}
    </div>
  );
};