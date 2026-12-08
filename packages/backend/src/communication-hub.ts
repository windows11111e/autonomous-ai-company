import { Server, Socket } from 'socket.io';
import { PrismaClient } from '@prisma/client';
import { agentRuntime } from './agent-runtime';
import { eventBus, CompanyEvent } from './events';

export function setupCommunication(io: Server, prisma: PrismaClient) {
  io.on('connection', (socket: Socket) => {
    socket.on('join.channel', (channelId: string) => {
      socket.join(channelId);
    });

    socket.on('send.message', async ({ channelId, senderId, content }: { channelId: string; senderId: string; content: string }) => {
      const msg = await prisma.message.create({ data: { senderId, channelId, content }, include: { sender: true } });
      io.to(channelId).emit('message.received', msg);
      eventBus.emitEvent({ type: 'MESSAGE_SENT', agentId: senderId, payload: msg, timestamp: new Date() });
    });

    socket.on('agent.state.update', ({ agentId, state, activity, location }: { agentId: string; state: string; activity?: string; location?: string }) => {
      agentRuntime.setState(agentId, state as any, activity, location);
      io.emit('agent.state.changed', { agentId, state, activity, location });
    });

    socket.on('get.office.state', () => {
      const agents = agentRuntime.listAgents();
      socket.emit('office.state', agents);
    });
  });

  eventBus.onEvent((ev: CompanyEvent) => {
    io.emit('company.event', ev);
  });
}
