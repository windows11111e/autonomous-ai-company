export type AgentState = 'IDLE' | 'THINKING' | 'WORKING' | 'COMMUNICATING' | 'IN_MEETING' | 'WAITING' | 'BLOCKED' | 'COMPLETED' | 'ERROR';
export type TaskStatus = 'NEW' | 'ASSIGNED' | 'ACCEPTED' | 'IN_PROGRESS' | 'WAITING' | 'BLOCKED' | 'UNDER_REVIEW' | 'AWAITING_APPROVAL' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
export type ChannelType = 'DEPARTMENT' | 'PROJECT' | 'EXECUTIVE' | 'DIRECT';

export interface AgentDto {
  id: string;
  name: string;
  avatar: string;
  role: string;
  departmentId: string;
  managerId?: string;
  state: AgentState;
  location: string;
  activity: string;
  currentTaskId?: string;
  performance: number;
}

export interface TaskDto {
  id: string;
  name: string;
  description: string;
  assigneeId: string;
  departmentId: string;
  projectId?: string;
  status: TaskStatus;
  progress: number;
  approvalRequired: boolean;
}

export interface CompanyEvent {
  type: 'TASK_ASSIGNED' | 'TASK_STARTED' | 'TASK_COMPLETED' | 'TASK_BLOCKED' | 'AGENT_STATE_CHANGED' | 'MESSAGE_SENT' | 'MEETING_STARTED' | 'NOTIFICATION';
  agentId?: string;
  taskId?: string;
  projectId?: string;
  payload: any;
  timestamp: Date;
}
