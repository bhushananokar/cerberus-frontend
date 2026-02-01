// API client for LLM Council
const API_URL = import.meta.env.VITE_API_URL || 'https://llm-council-964328640388.asia-south1.run.app';

export interface AnalyzeRequest {
  package_data: {
    package_name: string;
    version: string;
    registry: string;
    description?: string;
    author?: string;
    downloads_last_month?: number;
    package_age_days?: number;
    repository_url?: string;
    homepage?: string;
    code_segments?: any[];
    static_analysis?: any;
    behavioral_analysis?: any;
    dependency_analysis?: any;
  };
  force_reanalysis?: boolean;
  skip_cache?: boolean;
}

export interface AgentResponse {
  agent_name: string;
  model_name: string;
  risk_score: number;
  confidence: number;
  verdict: string;
  explanation: string;
  details: any;
  tokens_used: number;
}

export interface ConsensusResult {
  final_risk_score: number;
  final_confidence: number;
  final_verdict: string;
  threat_level: string;
  agreement_level: string;
  variance: number;
  agent_scores: Record<string, number>;
  agent_verdicts: Record<string, string>;
  debate_conducted: boolean;
  debate_result: any;
  flag_for_review: boolean;
  explanation: string;
  total_tokens_used: number;
}

export interface CouncilDecision {
  decision_id: string;
  package_name: string;
  package_version: string;
  registry: string;
  final_risk_score: number;
  final_confidence: number;
  verdict: string;
  threat_level: string;
  consensus_result: ConsensusResult;
  agent_responses: AgentResponse[];
  recommended_actions: string[];
  requires_human_review: boolean;
  decision_timestamp: string;
  analysis_duration_seconds: number;
  total_tokens_used: number;
  estimated_cost_usd: number;
}

export interface AnalysisResponse {
  success: boolean;
  decision: CouncilDecision;
  cached: boolean;
  processing_time_seconds: number;
}

export interface RecentAnalysis {
  _id: string;
  decision_id: string;
  package_name: string;
  package_version: string;
  registry: string;
  verdict: string;
  final_risk_score: number;
  final_confidence: number;
  threat_level: string;
  created_at: string;
}

export interface AnalysesListResponse {
  analyses: RecentAnalysis[];
  count: number;
}

export interface StatsResponse {
  total_analyses: number;
  verdicts: {
    malicious: number;
    benign: number;
    uncertain: number;
  };
  avg_risk_score: number;
  threat_levels: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

// Analyze a package
export async function analyzePackage(request: AnalyzeRequest): Promise<AnalysisResponse> {
  const response = await fetch(`${API_URL}/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    let errorMessage = 'Analysis failed';
    try {
      const error = await response.json();
      if (typeof error.detail === 'string') {
        errorMessage = error.detail;
      } else if (Array.isArray(error.detail)) {
        // Pydantic validation errors
        errorMessage = error.detail.map((e: any) => 
          `${e.loc?.join('.') || 'Field'}: ${e.msg}`
        ).join('; ');
      } else if (error.message) {
        errorMessage = error.message;
      }
    } catch (e) {
      errorMessage = `HTTP ${response.status}: ${response.statusText}`;
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

// Get recent analyses
export async function getRecentAnalyses(limit: number = 20, skip: number = 0): Promise<AnalysesListResponse> {
  const response = await fetch(`${API_URL}/api/v1/council/analyses?limit=${limit}&skip=${skip}`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch analyses');
  }

  return response.json();
}

// Get analysis by decision ID
export async function getAnalysisByDecisionId(decisionId: string): Promise<CouncilDecision> {
  const response = await fetch(`${API_URL}/api/v1/council/analyses/decision/${decisionId}`);
  
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Analysis not found');
    }
    throw new Error('Failed to fetch analysis');
  }

  return response.json();
}

// Get analysis statistics
export async function getAnalysisStats(): Promise<StatsResponse> {
  const response = await fetch(`${API_URL}/api/v1/council/analyses/stats`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch stats');
  }

  return response.json();
}

// Health check
export async function healthCheck() {
  const response = await fetch(`${API_URL}/health`);
  return response.json();
}
