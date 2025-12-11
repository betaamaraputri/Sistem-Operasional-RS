export enum Role {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system',
}

export enum AgentType {
  ORCHESTRATOR = 'Manage_Hospital_Operations',
  PATIENT = 'Patient_Management',
  SCHEDULING = 'Appointment_Scheduling',
  RECORDS = 'Medical_Records',
  BILLING = 'Billing_and_Insurance',
}

export interface ChatMessage {
  id: string;
  role: Role;
  text: string;
  timestamp: Date;
  relatedAgent?: AgentType; // To visualize which agent handled the request
  isToolOutput?: boolean;
}

export interface ToolCallLog {
  toolName: string;
  args: Record<string, any>;
  result: string;
}

export type ProcessingState = 'idle' | 'thinking' | 'routing' | 'executing' | 'responding';