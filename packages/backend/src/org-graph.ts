import { PrismaClient, Department, Agent, Prisma } from '@prisma/client';
import { agentRuntime } from './agent-runtime';

export class OrgGraph {
  constructor(private prisma: PrismaClient) {}

  async createDepartment(data: { name: string; floor: number; visualId: string; managerId?: string }) {
    return this.prisma.department.create({ data });
  }

  async hireAgent(data: {
    name: string;
    avatar: string;
    role: string;
    departmentId: string;
    managerId?: string;
    personality?: any;
    skills?: string[];
    location?: string;
  }) {
    const agent = await this.prisma.agent.create({
      data: {
        name: data.name,
        avatar: data.avatar,
        role: data.role,
        departmentId: data.departmentId,
        managerId: data.managerId,
        personality: data.personality ?? {},
        skills: data.skills ?? [],
        location: data.location ?? 'reception',
      },
    });
    agentRuntime.register({
      id: agent.id,
      name: agent.name,
      avatar: agent.avatar,
      role: agent.role,
      departmentId: agent.departmentId,
      managerId: agent.managerId,
      state: 'IDLE',
      location: agent.location,
      activity: 'idle',
      performance: agent.performance,
    });
    return agent;
  }

  async promoteAgent(agentId: string, newRole: string, newDepartmentId?: string, newManagerId?: string) {
    return this.prisma.agent.update({
      where: { id: agentId },
      data: { role: newRole, ...(newDepartmentId ? { departmentId: newDepartmentId } : {}), ...(newManagerId ? { managerId: newManagerId } : {}) },
    });
  }

  async getHierarchy() {
    const agents = await this.prisma.agent.findMany({ include: { department: true, reports: true } });
    const departments = await this.prisma.department.findMany({ include: { agents: true, manager: true } });
    return { agents, departments };
  }

  async getAgentTree(ceoId: string) {
    const agent = await this.prisma.agent.findUnique({ where: { id: ceoId }, include: { reports: true } });
    return agent;
  }
}
