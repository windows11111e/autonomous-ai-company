import { PrismaClient, TaskStatus, Prisma } from '@prisma/client';
import { agentRuntime } from './agent-runtime';
import { eventBus, CompanyEvent } from './events';

export class TaskOrchestrator {
  constructor(private prisma: PrismaClient) {}

  async createTask(data: {
    name: string;
    description: string;
    assigneeId: string;
    departmentId: string;
    projectId?: string;
    priority?: number;
    deadline?: Date;
    dependencies?: string[];
    requiredSkills?: string[];
    deliverables?: string[];
    approvalRequired?: boolean;
  }) {
    const task = await this.prisma.task.create({
      data: {
        name: data.name,
        description: data.description,
        assigneeId: data.assigneeId,
        departmentId: data.departmentId,
        projectId: data.projectId,
        priority: data.priority ?? 1,
        deadline: data.deadline,
        dependencies: data.dependencies ?? [],
        requiredSkills: data.requiredSkills ?? [],
        deliverables: data.deliverables ?? [],
        approvalRequired: data.approvalRequired ?? false,
      },
    });
    agentRuntime.assignTask(data.assigneeId, {
      id: task.id,
      name: task.name,
      description: task.description,
      assigneeId: task.assigneeId,
      departmentId: task.departmentId,
      projectId: task.projectId,
      status: 'NEW',
      progress: 0,
      approvalRequired: task.approvalRequired,
    });
    return task;
  }

  async delegateToDepartment(departmentId: string, projectName: string, objective: string, prisma: PrismaClient) {
    const dept = await prisma.department.findUnique({ where: { id: departmentId }, include: { manager: true, agents: true } });
    if (!dept?.manager) throw new Error('Department has no manager');
    const project = await prisma.project.create({
      data: { name: projectName, description: objective, managerId: dept.manager.id },
    });
    const subtasks = [
      { name: `Analyze requirements: ${objective}`, roleHint: 'manager' },
      { name: `Design solution: ${objective}`, roleHint: 'architect' },
      { name: `Implement: ${objective}`, roleHint: 'developer' },
      { name: `QA and validate: ${objective}`, roleHint: 'qa' },
    ];
    for (const st of subtasks) {
      const assignee = dept.agents.find(a => a.role.toLowerCase().includes(st.roleHint)) || dept.manager;
      await this.createTask({
        name: st.name,
        description: objective,
        assigneeId: assignee.id,
        departmentId,
        projectId: project.id,
        priority: 2,
      });
    }
    return project;
  }

  async updateTaskStatus(taskId: string, status: TaskStatus, result?: string) {
    const task = await this.prisma.task.update({
      where: { id: taskId },
      data: { status, ...(result ? { result } : {}), ...(status === 'COMPLETED' ? { completedAt: new Date() } : {}) },
      include: { assignee: true },
    });
    if (status === 'COMPLETED') {
      agentRuntime.completeTask(task.assigneeId, taskId, result);
    } else if (status === 'BLOCKED') {
      agentRuntime.blockTask(task.assigneeId, taskId, result || 'blocked by orchestrator');
    }
    return task;
  }

  async getBlockedTasks() {
    return this.prisma.task.findMany({ where: { status: 'BLOCKED' }, include: { assignee: true, department: true } });
  }

  async escalate(taskId: string) {
    const task = await this.prisma.task.findUnique({ where: { id: taskId }, include: { assignee: { include: { manager: true } } } });
    if (!task || !task.assignee?.manager) throw new Error('No manager to escalate to');
    await this.createTask({
      name: `Escalation: ${task.name}`,
      description: `Escalated from ${task.assignee.name}: ${task.description}`,
      assigneeId: task.assignee.managerId,
      departmentId: task.departmentId,
      projectId: task.projectId,
      priority: 3,
      approvalRequired: true,
    });
    return task.assignee.manager;
  }
}
