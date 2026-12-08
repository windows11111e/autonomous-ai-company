import { PrismaClient } from '@prisma/client';
import { TaskOrchestrator } from './task-orchestrator';
import { OrgGraph } from './org-graph';
import { agentRuntime } from './agent-runtime';

export class CeoCommandCenter {
  constructor(private prisma: PrismaClient, private orchestrator: TaskOrchestrator, private org: OrgGraph) {}

  async parseAndExecute(command: string, ceoId: string) {
    const c = command.toLowerCase();
    if (c.includes('organize') && c.includes('launch') && c.includes('product')) {
      const eng = await this.prisma.department.findFirst({ where: { name: { contains: 'Engineering' } } });
      if (!eng) throw new Error('Engineering department not found');
      return this.orchestrator.delegateToDepartment(eng.id, 'New Product Launch', command, this.prisma);
    }
    if (c.includes('blocked') && c.includes('task')) {
      return this.orchestrator.getBlockedTasks();
    }
    if (c.includes('meeting') && c.includes('executive')) {
      return this.prisma.meeting.create({
        data: { title: 'Executive Strategy Meeting', agenda: command, startTime: new Date(), participants: [ceoId] },
      });
    }
    if (c.includes('report') && c.includes('today')) {
      const agents = await this.prisma.agent.findMany();
      const tasks = await this.prisma.task.findMany({ where: { createdAt: { gte: new Date(Date.now() - 86400000) } } });
      return { agents: agents.length, tasks: tasks.length, completed: tasks.filter(t => t.status === 'COMPLETED').length };
    }
    if (c.includes('hire')) {
      return { status: 'requires_department_and_role' };
    }
    return { status: 'command_received', command };
  }

  async getDashboard() {
    const [agents, tasks, projects, departments] = await Promise.all([
      this.prisma.agent.findMany(),
      this.prisma.task.findMany(),
      this.prisma.project.findMany(),
      this.prisma.department.findMany(),
    ]);
    return {
      totalEmployees: agents.length,
      activeAgents: agents.filter(a => a.state !== 'IDLE').length,
      idleAgents: agents.filter(a => a.state === 'IDLE').length,
      workingAgents: agents.filter(a => a.state === 'WORKING').length,
      activeProjects: projects.filter(p => p.status === 'ACTIVE').length,
      pendingTasks: tasks.filter(t => t.status === 'NEW' || t.status === 'ASSIGNED').length,
      overdueTasks: tasks.filter(t => t.deadline && t.deadline < new Date() && t.status !== 'COMPLETED').length,
      departments: departments.length,
    };
  }
}
