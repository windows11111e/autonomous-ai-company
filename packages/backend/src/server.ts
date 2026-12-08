import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';
import { setupCommunication } from './communication-hub';
import { agentRuntime } from './agent-runtime';
import { OrgGraph } from './org-graph';
import { TaskOrchestrator } from './task-orchestrator';
import { CeoCommandCenter } from './ceo-command';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const org = new OrgGraph(prisma);
const orchestrator = new TaskOrchestrator(prisma);
const ceo = new CeoCommandCenter(prisma, orchestrator, org);

setupCommunication(io, prisma);

app.post('/api/ceo/command', async (req, res) => {
  const { command, ceoId } = req.body;
  const result = await ceo.parseAndExecute(command, ceoId);
  res.json(result);
});

app.get('/api/ceo/dashboard', async (req, res) => {
  res.json(await ceo.getDashboard());
});

app.get('/api/agents', async (req, res) => {
  res.json(agentRuntime.listAgents());
});

app.post('/api/agents', async (req, res) => {
  const agent = await org.hireAgent(req.body);
  res.json(agent);
});

app.get('/api/hierarchy', async (req, res) => {
  res.json(await org.getHierarchy());
});

app.post('/api/tasks', async (req, res) => {
  const task = await orchestrator.createTask(req.body);
  res.json(task);
});

app.post('/api/tasks/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status, result } = req.body;
  res.json(await orchestrator.updateTaskStatus(id, status, result));
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Mahmoud's company OS listening on ${PORT}`);
});
