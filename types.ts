
export enum Verdict {
  MALICIOUS = 'MALICIOUS',
  SUSPICIOUS = 'SUSPICIOUS',
  SAFE = 'SAFE'
}

export enum ThreatLevel {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW'
}

export interface PackageLog {
  id: string;
  name: string;
  version: string;
  registry: string;
  riskScore: number;
  verdict: Verdict;
  threatLevel: ThreatLevel;
  timestamp: string;
  author: string;
  age: string;
  description: string;
  downloadsPerWeek: string;
  lastAnalysis: string;
}

export interface ThreatIssue {
  id: string;
  file: string;
  line: number;
  title: string;
  type: string;
  code: string;
}
