export type ActionType = 'navigate' | 'click' | 'type' | 'wait' | 'screenshot' | 'evaluate' | 'select' | 'scroll';

export interface Action {
  type: ActionType;
  target?: string;
  value?: string;
  timeout?: number;
  metadata?: Record<string, any>;
}

export interface Plan {
  actions: Action[];
  risks: string[];
  estimatedTime: number;
  confidence: number;
}

export interface ValidationResult {
  safe: boolean;
  blockedActions: number[];
  warnings: string[];
  approvedActions: Action[];
  reasons: string[];
}

export interface ExecutionLog {
  action: ActionType;
  status: 'success' | 'error' | 'skipped';
  timestamp: number;
  duration?: number;
  error?: string;
  result?: any;
}

export interface ExecutionResult {
  success: boolean;
  completed: number;
  total: number;
  logs: ExecutionLog[];
  screenshots: string[];
  finalState?: any;
  error?: string;
}

export interface AutomationRequest {
  request: string;
  options?: {
    maxRetries?: number;
    timeout?: number;
    captureScreenshots?: boolean;
  };
}

export interface AutomationResponse {
  success: boolean;
  plan: Plan;
  validation: ValidationResult;
  execution: ExecutionResult;
  duration: number;
}
