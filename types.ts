export enum Severity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface PortStatus {
  interface: string;
  status: 'UP' | 'DOWN' | 'FLAPPING' | 'UNKNOWN';
  reason: string;
}

export interface Actor {
  identity: string; // IP, MAC, or Username
  action: string;
  count: number;
}

export interface Anomaly {
  type: string;
  description: string;
  severity: Severity;
  timestamp?: string;
}

export interface AnalysisResult {
  summary: string;
  actors: Actor[];
  ports: PortStatus[];
  anomalies: Anomaly[];
  recommendations: string[];
  risks: string;
  rawEventsProcessed: number;
}

export interface AnalysisState {
  isLoading: boolean;
  result: AnalysisResult | null;
  error: string | null;
}