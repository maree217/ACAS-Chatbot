export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
}

export interface ChatResponse {
  response: string;
  sources: string[];
  confidence: number;
}

export interface SidebarMeta {
  sources: string[];
  confidence: number;
  lastTopic?: string;
}

export enum ConfidenceLevel {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low'
}