
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAnalysisByDecisionId, type AnalysisResponse, type CouncilDecision } from '../src/api';

const AnalysisResult: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState<CouncilDecision | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalysis = async () => {
      if (!id) {
        setError('No analysis ID provided');
        setLoading(false);
        return;
      }

      try {
        // Try to get from sessionStorage first (from recent scan)
        const stored = sessionStorage.getItem('latestAnalysis');
        if (stored) {
          try {
            const data: AnalysisResponse = JSON.parse(stored);
            if (data.decision.decision_id === id) {
              setAnalysis(data.decision);
              setLoading(false);
              return;
            }
          } catch (e) {
            console.error('Failed to parse stored analysis', e);
          }
        }
        
        // Fetch from API by decision ID
        const data = await getAnalysisByDecisionId(id);
        setAnalysis(data);
      } catch (err: any) {
        console.error('Failed to fetch analysis:', err);
        setError(err.message || 'Failed to load analysis');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="text-center text-slate-500">Loading analysis...</div>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6 text-yellow-400">
          <div className="font-bold mb-2">Analysis Not Found</div>
          <div>{error || 'The requested analysis could not be found.'}</div>
          <button 
            onClick={() => navigate('/dashboard')}
            className="mt-4 px-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 rounded-lg text-sm font-bold transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const getThreatColor = (score: number) => {
    if (score > 70) return 'text-red-neon';
    if (score > 30) return 'text-yellow-500';
    return 'text-green-500';
  };

  const getThreatBg = (score: number) => {
    if (score > 70) return 'bg-red-neon/[0.03]';
    if (score > 30) return 'bg-yellow-500/[0.03]';
    return 'bg-green-500/[0.03]';
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <div className="flex gap-4">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors group text-sm font-bold border border-white/5 px-3 py-1.5 rounded-md hover:bg-white/5"
          >
            <span className="material-symbols-outlined text-lg">home</span>
            Scanner
          </button>
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors group text-sm font-bold border border-white/5 px-3 py-1.5 rounded-md hover:bg-white/5"
          >
            <span className="material-symbols-outlined text-lg">history</span>
            History
          </button>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 tracking-widest uppercase italic">
          <span className="material-symbols-outlined text-sm">verified_user</span> 
          Cerberus Threat Analysis v4.2
        </div>
      </div>

      <section className="bg-card-dark rounded-xl border border-border-dark p-8 mb-8 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-4">
            <h1 className="text-5xl font-black text-white tracking-tight font-display">{analysis.package_name}</h1>
            <span className="px-3 py-1 bg-cyan-neon/10 text-cyan-neon text-xs font-bold rounded border border-cyan-neon/30">{analysis.package_version}</span>
            <span className="px-3 py-1 bg-white/5 text-slate-400 text-xs font-bold rounded border border-white/10 uppercase">{analysis.registry}</span>
          </div>
          <div className={`text-2xl font-bold mb-6 uppercase tracking-wider ${getThreatColor(analysis.final_risk_score)}`}>
            {analysis.verdict}
          </div>
          <div className="flex flex-wrap gap-6 text-sm">
            <div className="flex items-center gap-2 text-slate-400">
              <span className="material-symbols-outlined text-lg text-slate-600">schedule</span>
              <span>{new Date(analysis.decision_timestamp).toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <span className="material-symbols-outlined text-lg text-slate-600">psychology</span>
              <span>{analysis.agent_responses.length} Agents Analyzed</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <span className="material-symbols-outlined text-lg text-slate-600">timer</span>
              <span>{analysis.analysis_duration_seconds.toFixed(2)}s</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col items-center">
          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90">
              <circle cx="80" cy="80" fill="transparent" r="70" stroke="rgba(255,255,255,0.05)" strokeWidth="8"></circle>
              <circle 
                className={getThreatColor(analysis.final_risk_score)} 
                cx="80" cy="80" fill="transparent" r="70" stroke="currentColor" 
                strokeDasharray="439.8" 
                strokeDashoffset={439.8 - (439.8 * analysis.final_risk_score / 100)} 
                strokeLinecap="butt" strokeWidth="10"
              ></circle>
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-5xl font-black text-white font-display">{Math.round(analysis.final_risk_score)}</span>
              <span className={`text-[10px] font-black tracking-widest uppercase ${getThreatColor(analysis.final_risk_score)}`}>
                {analysis.threat_level}
              </span>
            </div>
          </div>
          <div className="mt-4 text-[11px] font-bold text-slate-500 tracking-[0.2em] uppercase">Threat Score</div>
        </div>
      </section>

      {/* Consensus Result */}
      <section className={`mb-10 ${getThreatBg(analysis.final_risk_score)} rounded-xl border ${analysis.final_risk_score > 70 ? 'border-red-neon/30' : analysis.final_risk_score > 30 ? 'border-yellow-500/30' : 'border-green-500/30'} p-6`}>
        <div className="flex items-center gap-3 mb-4">
          <span className="material-symbols-outlined">verified</span>
          <h2 className="text-xl font-bold text-white uppercase tracking-wider font-display">Council Consensus</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Agreement Level</div>
            <div className="text-lg font-bold text-white">
              {analysis.consensus_result?.agreement_level || (analysis as any).consensus_type || 'N/A'}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Confidence</div>
            <div className="text-lg font-bold text-white">{analysis.final_confidence.toFixed(1)}%</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Debate Conducted</div>
            <div className="text-lg font-bold text-white">
              {(() => {
                const debateConducted = analysis.consensus_result?.debate_conducted ?? (analysis as any).debate_conducted;
                return debateConducted !== undefined ? (debateConducted ? 'Yes' : 'No') : 'N/A';
              })()}
            </div>
          </div>
        </div>
        <div className="mt-4">
          <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">Explanation</div>
          <p className="text-slate-300">
            {analysis.consensus_result?.explanation || (analysis as any).explanation || 'No explanation available'}
          </p>
        </div>
      </section>

      {/* Agent Responses */}
      <section className="mb-10">
        <div className="flex items-center gap-3 mb-6">
          <span className="material-symbols-outlined">groups</span>
          <h2 className="text-xl font-bold text-white uppercase tracking-wider font-display">Agent Analyses</h2>
        </div>
        <div className="space-y-4">
          {analysis.agent_responses.map((agent, idx) => (
            <div key={idx} className="bg-card-dark border border-border-dark rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="font-bold text-white text-lg">{agent.agent_name}</div>
                  <div className="text-xs text-slate-500">{agent.model_name}</div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[10px] text-slate-500 uppercase tracking-widest">Risk Score</div>
                    <div className={`text-2xl font-bold ${getThreatColor(agent.risk_score)}`}>{Math.round(agent.risk_score)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-500 uppercase tracking-widest">Confidence</div>
                    <div className="text-2xl font-bold text-white">{agent.confidence.toFixed(0)}%</div>
                  </div>
                  <span className={`px-3 py-1 text-xs font-bold uppercase rounded ${
                    agent.verdict.toUpperCase().includes('MALICIOUS') ? 'bg-red-500/20 text-red-400' :
                    agent.verdict.toUpperCase().includes('BENIGN') ? 'bg-green-500/20 text-green-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {agent.verdict}
                  </span>
                </div>
              </div>
              <div className="text-slate-300 mb-3">{agent.explanation}</div>
              <div className="text-[10px] text-slate-500">Tokens: {agent.tokens_used}</div>
            </div>
          ))}
        </div>
      </section>


      {/* Cost and Metadata */}
      <section className="bg-card-dark rounded-xl border border-border-dark p-6 mb-8">
        <div className="flex items-center gap-3 mb-4">
          <span className="material-symbols-outlined text-cyan-neon">analytics</span>
          <h3 className="text-md font-bold text-white uppercase tracking-wider font-display">Analysis Metadata</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Total Tokens</div>
            <div className="text-lg font-bold text-white">{analysis.total_tokens_used.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Est. Cost</div>
            <div className="text-lg font-bold text-white">${analysis.estimated_cost_usd.toFixed(4)}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Duration</div>
            <div className="text-lg font-bold text-white">{analysis.analysis_duration_seconds.toFixed(2)}s</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Decision ID</div>
            <div className="text-sm font-mono text-slate-400 truncate">{analysis.decision_id.substring(0, 12)}...</div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AnalysisResult;
