import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:4000');

export const CommunicationPanel: React.FC = () => {
  const [channelId, setChannelId] = useState<string>('general');
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    fetch(`/api/channels/${channelId}/messages`)
      .then(r => r.json())
      .then(data => setMessages(data));

    socket.on('message.received', (msg: any) => {
      setMessages(prev => [...prev, msg]);
    });
    return () => socket.off('message.received');
  }, [channelId]);

  const send = async () => {
    if (!input.trim()) return;
    await fetch('/api/send.message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channelId, senderId: 'ceo-1', content: input }),
    });
    setInput('');
  };

  return (
    <div style={{
      position: 'fixed', bottom: 320, left: 0, width: '420px', height: '300px',
      background: '#0b0b0b', color: '#eee', border: '1px solid #222', borderTop: 'none',
      zIndex: 100, padding: '12px', boxSizing: 'border-box', fontFamily: 'system-ui, sans-serif',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
        <select value={channelId} onChange={e => setChannelId(e.target.value)}
          style={{ background: '#111', color: '#eee', border: '1px solid #333', padding: '4px' }}>
          <option value="general">General</option>
          <option value="engineering">Engineering</option>
          <option value="marketing">Marketing</option>
          <option value="executive">Executive</option>
        </select>
        <button onClick={send} style={{ padding: '4px 10px', background: '#00ff88', color: '#000', border: 'none', cursor: 'pointer' }}>Send</button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', border: '1px solid #1a1a1a', borderRadius: '4px', padding: '8px', marginBottom: '8px', fontSize: '12px' }}>
        {messages.map((m: any) => (
          <div key={m.id} style={{ marginBottom: '6px' }}>
            <strong style={{ color: '#00ff88' }}>{m.sender?.name || 'Unknown'}</strong> <small style={{ color: '#666' }}>{new Date(m.createdAt).toLocaleTimeString()}</small><br/>
            {m.content}
          </div>
        ))}
      </div>
      <input
        type="text"
        placeholder="Type a message..."
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyPress={e => e.key === 'Enter' && send()}
        style={{ width: '100%', padding: '6px', background: '#111', border: '1px solid #333', color: '#fff' }}
      />
    </div>
  );
};