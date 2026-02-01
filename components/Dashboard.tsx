
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRecentAnalyses, getAnalysisStats, type RecentAnalysis } from '../src/api';
import { Verdict } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState<RecentAnalysis[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [verdictFilter, setVerdictFilter] = useState<string>('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [analysesData, statsData] = await Promise.all([
        getRecentAnalyses(50, 0),
        getAnalysisStats()
      ]);
      setAnalyses(analysesData.analyses);
      setStats(statsData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const mapVerdict = (verdict: string): Verdict => {
    const v = verdict.toUpperCase();
    if (v.includes('MALICIOUS')) return Verdict.MALICIOUS;
    if (v.includes('SUSPICIOUS') || v.includes('UNCERTAIN')) return Verdict.SUSPICIOUS;
    return Verdict.SAFE;
  };

  const getVerdictStyle = (verdict: Verdict) => {
    switch (verdict) {
      case Verdict.MALICIOUS:
        return 'text-danger border-danger/30 bg-danger/5';
      case Verdict.SUSPICIOUS:
        return 'text-yellow-500 border-yellow-500/30 bg-yellow-500/5';
      case Verdict.SAFE:
        return 'text-green-500 border-green-500/30 bg-green-500/5';
    }
  };

  const getRiskDotStyle = (score: number) => {
    if (score > 70) return 'bg-danger shadow-[0_0_8px_rgba(255,23,68,0.8)]';
    if (score > 30) return 'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.8)]';
    return 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]';
  };

  const filteredAnalyses = analyses.filter(analysis => {
    const matchesSearch = searchQuery === '' || 
      analysis.package_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      analysis.package_version.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesVerdict = verdictFilter === 'all' || 
      analysis.verdict.toLowerCase().includes(verdictFilter.toLowerCase());
    
    return matchesSearch && matchesVerdict;
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="text-center text-slate-500">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-red-400">
          <div className="font-bold mb-2">Error Loading Data</div>
          <div>{error}</div>
          <button 
            onClick={fetchData}
            className="mt-4 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-sm font-bold transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const formatTimestamp = (timestamp: string) => {
    try {
      return new Date(timestamp).toLocaleString();
    } catch {
      return timestamp;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8 animate-in fade-in duration-700">
      {/* Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Analyses" 
          value={stats?.total_analyses?.toString() || '0'} 
          change="+12%" 
          color="primary" 
          progress={66} 
          icon="query_stats" 
        />
        <StatCard 
          title="Avg. Risk Score" 
          value={stats?.avg_risk_score?.toFixed(1) || '0'} 
          change="-2.4" 
          color="yellow-500" 
          progress={stats?.avg_risk_score || 0} 
          icon="speed" 
        />
        <StatCard 
          title="Malicious Detected" 
          value={stats?.verdicts?.malicious?.toString() || '0'} 
          trend="L30D" 
          color="danger" 
          progress={25} 
          icon="security_update_warning" 
        />
        <StatCard 
          title="Critical Threats" 
          value={stats?.threat_levels?.critical?.toString() || '0'} 
          status="PRIO_HI" 
          color="primary" 
          progress={20} 
          icon="history_edu" 
        />
      </section>

      {/* Main Table Section */}
      <section className="bg-card-dark rounded-sm border border-border-dark overflow-hidden">
        <div className="p-6 border-b border-border-dark flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-white font-mono flex items-center gap-3">
              <span className="w-1 h-4 bg-primary inline-block"></span>
              Recent System Logs
            </h2>
            <button 
              onClick={fetchData}
              className="p-1.5 rounded hover:bg-white/5 transition-colors text-slate-500"
            >
              <span className="material-symbols-outlined text-sm">refresh</span>
            </button>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative w-full md:w-80">
              <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-500 text-sm">search</span>
              <input 
                className="w-full bg-bg-deep border border-border-dark rounded-sm pl-10 pr-4 py-2 text-xs text-white focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none font-mono" 
                placeholder="QUERY_STRING..." 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-bg-deep p-1 border border-border-dark flex rounded-sm">
                <button 
                  onClick={() => setVerdictFilter('all')}
                  className={`px-3 py-1 text-[10px] font-bold uppercase tracking-tighter ${verdictFilter === 'all' ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:text-white'}`}
                >
                  Verdict_All
                </button>
                <button 
                  onClick={() => setVerdictFilter('malicious')}
                  className={`px-3 py-1 text-[10px] font-bold uppercase tracking-tighter ${verdictFilter === 'malicious' ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:text-white'}`}
                >
                  Malicious
                </button>
                <button 
                  onClick={() => setVerdictFilter('benign')}
                  className={`px-3 py-1 text-[10px] font-bold uppercase tracking-tighter ${verdictFilter === 'benign' ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:text-white'}`}
                >
                  Safe
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse font-mono">
            <thead>
              <tr className="bg-white/[0.02] text-[10px] uppercase font-bold tracking-[0.2em] text-slate-500">
                <th className="px-6 py-4 border-b border-border-dark">Package_Identifier</th>
                <th className="px-6 py-4 border-b border-border-dark">Registry</th>
                <th className="px-6 py-4 border-b border-border-dark">Risk_Score</th>
                <th className="px-6 py-4 border-b border-border-dark">Verdict</th>
                <th className="px-6 py-4 border-b border-border-dark">Timestamp</th>
                <th className="px-6 py-4 border-b border-border-dark text-right">Operation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-dark/50">
              {filteredAnalyses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500 text-sm">
                    No analyses found
                  </td>
                </tr>
              ) : (
                filteredAnalyses.map((analysis) => {
                  const verdict = mapVerdict(analysis.verdict);
                  return (
                    <tr key={analysis._id} className="hover:bg-white/[0.03] transition-colors group">
                      <td className="px-6 py-5">
                        <div className="font-bold text-sm text-white">{analysis.package_name}</div>
                        <div className="text-[10px] text-slate-500">{analysis.package_version}</div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="px-2 py-0.5 bg-slate-800 text-[9px] font-bold rounded-sm text-slate-400">{analysis.registry}</span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <span className={`size-1.5 rounded-full ${getRiskDotStyle(analysis.final_risk_score)}`}></span>
                          <span className={`font-bold text-sm ${analysis.final_risk_score > 70 ? 'text-danger' : analysis.final_risk_score > 30 ? 'text-yellow-500' : 'text-green-500'}`}>
                            {Math.round(analysis.final_risk_score)}/100
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`text-[10px] font-bold border px-2 py-0.5 rounded-sm uppercase ${getVerdictStyle(verdict)}`}>
                          {verdict}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-[10px] text-slate-500">{formatTimestamp(analysis.created_at)}</td>
                      <td className="px-6 py-5 text-right">
                        <button 
                          onClick={() => navigate(`/analysis/${analysis.decision_id}`)}
                          className="px-3 py-1.5 border border-primary/40 text-primary text-[10px] font-bold uppercase hover:bg-primary/10 transition-all ml-auto rounded-sm"
                        >
                          [ EXEC_ANALYSIS ]
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="p-6 border-t border-border-dark flex items-center justify-between bg-white/[0.01]">
          <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">SCAN_RESULTS: {filteredAnalyses.length}_RECORDS</span>
        </div>
      </section>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: string;
  change?: string;
  trend?: string;
  status?: string;
  color: string;
  progress: number;
  icon: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, trend, status, color, progress, icon }) => {
  const getProgressColor = () => {
    if (color === 'primary') return 'bg-primary shadow-[0_0_8px_rgba(0,229,255,0.5)]';
    if (color === 'danger') return 'bg-danger shadow-[0_0_8px_rgba(255,23,68,0.5)]';
    if (color === 'yellow-500') return 'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.5)]';
    return 'bg-slate-500';
  };

  const getTextColor = () => {
    if (color === 'primary') return 'text-primary';
    if (color === 'danger') return 'text-danger';
    if (color === 'yellow-500') return 'text-yellow-500';
    return 'text-slate-500';
  };

  return (
    <div className="bg-card-dark p-6 rounded-sm border border-border-dark relative overflow-hidden group hover:border-primary/30 transition-all">
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-8 -mt-8 blur-2xl group-hover:bg-primary/10 transition-colors"></div>
      <div className="flex items-center justify-between mb-6">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.1em] font-mono">{title}</span>
        <span className={`material-symbols-outlined opacity-40 text-xl ${getTextColor()}`}>{icon}</span>
      </div>
      <div className="flex items-baseline justify-between">
        <span className="text-3xl font-light text-white font-mono">{value}</span>
        {change && (
          <span className={`${change.startsWith('+') ? 'text-green-500' : 'text-danger'} text-[10px] font-bold flex items-center gap-1 font-mono`}>
            <span className="material-symbols-outlined text-xs">{change.startsWith('+') ? 'arrow_upward' : 'arrow_downward'}</span>
            {change.replace(/[+-]/, '')}
          </span>
        )}
        {trend && <span className="text-slate-600 text-[10px] font-medium font-mono">{trend}</span>}
        {status && <span className="text-primary text-[10px] font-bold font-mono">{status}</span>}
      </div>
      <div className="mt-4 h-1 bg-slate-800 rounded-full overflow-hidden">
        <div className={`h-full ${getProgressColor()}`} style={{ width: `${progress}%` }}></div>
      </div>
    </div>
  );
};

export default Dashboard;
