import { create } from 'zustand';
import type { AgentDto } from '../../../packages/backend/src/types';

interface CompanyState {
  agents: AgentDto[];
  selectedAgent: AgentDto | null;
  setAgents: (agents: AgentDto[]) => void;
  selectAgent: (agent: AgentDto | null) => void;
  updateAgentState: (id: string, partial: Partial<AgentDto>) => void;
}

export const useCompanyStore = create<CompanyState>((set) => ({
  agents: [],
  selectedAgent: null,
  setAgents: (agents) => set({ agents }),
  selectAgent: (agent) => set({ selectedAgent: agent }),
  updateAgentState: (id, partial) =>
    set((state) => ({
      agents: state.agents.map((a) => (a.id === id ? { ...a, ...partial } : a)),
    })),
}));