import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';
import { setupCommunication } from './communication-hub';
import { agentRuntime } from './agent-runtime';
import { OrgGraph } from './org-graph';
import { TaskOrchestrator } from './task-orchestrator';
import { CeoCommandCenter } from './ceo-command';
import { requireAuth, requireRole } from './middleware';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const org = new OrgGraph(prisma);
const orchestrator = new TaskOrchestrator(prisma);
const ceo = new CeoCommandCenter(prisma, orchestrator, org);

setupCommunication(io, prisma);

app.post('/api/ceo/command', requireAuth, async (req, res) => {
  const { command, ceoId } = req.body;
  const result = await ceo.parseAndExecute(command, ceoId);
  res.json(result);
});

app.get('/api/ceo/dashboard', requireAuth, async (req, res) => {
  res.json(await ceo.getDashboard());
});

app.get('/api/agents', requireAuth, async (req, res) => {
  res.json(agentRuntime.listAgents());
});

app.post('/api/agents', requireAuth, requireRole(['CEO', 'CHRO', 'COO']), async (req, res) => {
  const agent = await org.hireAgent(req.body);
  res.json(agent);
});

app.post('/api/agents/:id/state', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { state, activity, location } = req.body;
  agentRuntime.setState(id, state, activity, location);
  res.json({ ok: true });
});

app.get('/api/hierarchy', requireAuth, async (req, res) => {
  res.json(await org.getHierarchy());
});

app.get('/api/departments', requireAuth, async (req, res) => {
  res.json(await prisma.department.findMany({ include: { agents: true, manager: true } }));
});

app.post('/api/departments', requireAuth, requireRole(['CEO', 'COO']), async (req, res) => {
  const dept = await org.createDepartment(req.body);
  res.json(dept);
});

app.post('/api/tasks', requireAuth, async (req, res) => {
  const task = await orchestrator.createTask(req.body);
  res.json(task);
});

app.get('/api/tasks', requireAuth, async (req, res) => {
  const { status, departmentId, assigneeId } = req.query;
  const where: any = {};
  if (status) where.status = status;
  if (departmentId) where.departmentId = departmentId;
  if (assigneeId) where.assigneeId = assigneeId;
  res.json(await prisma.task.findMany({ where, include: { assignee: true, department: true, project: true } }));
});

app.post('/api/tasks/:id/status', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { status, result } = req.body;
  res.json(await orchestrator.updateTaskStatus(id, status, result));
});

app.get('/api/tasks/blocked', requireAuth, async (req, res) => {
  res.json(await orchestrator.getBlockedTasks());
});

app.post('/api/tasks/:id/escalate', requireAuth, async (req, res) => {
  const manager = await orchestrator.escalate(req.params.id);
  res.json({ escalatedTo: manager });
});

app.get('/api/projects', requireAuth, async (req, res) => {
  res.json(await prisma.project.findMany({ include: { tasks: true, manager: true, channels: true } }));
});

app.post('/api/projects', requireAuth, requireRole(['CEO', 'COO', 'CTO', 'CPO']), async (req, res) => {
  const project = await prisma.project.create({ data: req.body });
  res.json(project);
});

app.get('/api/channels', requireAuth, async (req, res) => {
  res.json(await prisma.channel.findMany({ include: { messages: { orderBy: { createdAt: 'desc' }, take: 50 }, department: true, project: true } }));
});

app.post('/api/channels', requireAuth, async (req, res) => {
  const channel = await prisma.channel.create({ data: req.body });
  res.json(channel);
});

app.get('/api/channels/:id/messages', requireAuth, async (req, res) => {
  res.json(await prisma.message.findMany({ where: { channelId: req.params.id }, orderBy: { createdAt: 'asc' }, include: { sender: true } }));
});

app.get('/api/meetings', requireAuth, async (req, res) => {
  res.json(await prisma.meeting.findMany({ include: { department: true, project: true } }));
});

app.post('/api/meetings', requireAuth, async (req, res) => {
  const meeting = await prisma.meeting.create({ data: req.body });
  io.emit('meeting.created', meeting);
  res.json(meeting);
});

app.get('/api/knowledge', requireAuth, async (req, res) => {
  const { departmentId, accessLevel } = req.query;
  const where: any = {};
  if (departmentId) where.departmentId = departmentId;
  if (accessLevel) where.accessLevel = accessLevel;
  res.json(await prisma.knowledgeBase.findMany({ where }));
});

app.post('/api/knowledge', requireAuth, async (req, res) => {
  const kb = await prisma.knowledgeBase.create({ data: req.body });
  res.json(kb);
});

app.get('/api/budgets', requireAuth, async (req, res) => {
  res.json(await prisma.budget.findMany({ include: { department: true } }));
});

app.post('/api/budgets', requireAuth, requireRole(['CEO', 'CFO']), async (req, res) => {
  const budget = await prisma.budget.create({ data: req.body });
  res.json(budget);
});

app.get('/api/notifications', requireAuth, async (req, res) => {
  const { userId } = req.query;
  const where: any = {};
  if (userId) where.userId = userId;
  res.json(await prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' } }));
});

app.post('/api/notifications', requireAuth, async (req, res) => {
  const notif = await prisma.notification.create({ data: req.body });
  io.to(req.body.userId).emit('notification', notif);
  res.json(notif);
});

app.get('/api/audit', requireAuth, requireRole(['CEO', 'COO', 'CFO']), async (req, res) => {
  res.json(await prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }));
});

app.post('/api/audit', requireAuth, async (req, res) => {
  const log = await prisma.auditLog.create({ data: req.body });
  res.json(log);
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Mahmoud's company OS listening on ${PORT}`);
});