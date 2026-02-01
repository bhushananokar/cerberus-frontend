
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzePackage, type AnalyzeRequest } from '../src/api';

const Scanner: React.FC = () => {
  const [tab, setTab] = useState<'form' | 'json'>('json');
  const [packageName, setPackageName] = useState('');
  const [version, setVersion] = useState('3.3.6');
  const [registry, setRegistry] = useState('npm');
  const [repoUrl, setRepoUrl] = useState('');
  const [author, setAuthor] = useState('');
  const [downloads, setDownloads] = useState('');
  const [jsonValue, setJsonValue] = useState(`{
  "package_data": {
    "package_name": "lodash",
    "version": "4.17.21",
    "registry": "npm",
    "author": "John-David Dalton",
    "downloads_last_month": 35000000,
    "repository_url": "https://github.com/lodash/lodash"
  }
}`);
  
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const logEndRef = useRef<HTMLDivElement>(null);

  const scanSteps = [
    "INITIALIZING_LLM_COUNCIL_ENGINE...",
    "ESTABLISHING_SECURE_CONNECTION...",
    "QUERYING_REGISTRY_METADATA...",
    "PULLING_MANIFEST_DATA...",
    "EXECUTING_HEURISTIC_SCAN...",
    "ANALYZING_DEPENDENCY_INJECTIONS...",
    "DETECTING_STEALTH_PATTERNS...",
    "CALCULATING_COUNCIL_CONSENSUS...",
    "FINALIZING_THREAT_SCORE..."
  ];

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const performActualAnalysis = async (packageData: any) => {
    try {
      // Check if JSON already has package_data wrapper
      let request: AnalyzeRequest;
      if (packageData.package_data) {
        // JSON input with full structure
        request = packageData;
      } else {
        // Form input or simple JSON - wrap it
        request = {
          package_data: {
            package_name: packageData.name || packageData.package_name,
            version: packageData.version,
            registry: packageData.registry,
            repository_url: packageData.repository || packageData.repository_url,
            author: packageData.author,
            downloads_last_month: packageData.downloads ? parseInt(packageData.downloads.replace(/,/g, '')) : undefined,
          },
          force_reanalysis: packageData.force_reanalysis || false,
          skip_cache: packageData.skip_cache || false
        };
      }

      const result = await analyzePackage(request);
      
      // Store result in sessionStorage for access on analysis page
      sessionStorage.setItem('latestAnalysis', JSON.stringify(result));
      
      return result;
    } catch (err) {
      console.error('Analysis failed:', err);
      throw err;
    }
  };

  const handleStartScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsScanning(true);
    setError(null);
    setLogs([`[${new Date().toLocaleTimeString()}] INITIATING_THREAT_ANALYSIS_REQUEST`]);

    // Prepare package data from form or JSON
    let packageData: any;
    if (tab === 'json') {
      try {
        packageData = JSON.parse(jsonValue);
      } catch (err) {
        setError('Invalid JSON format');
        setIsScanning(false);
        return;
      }
    } else {
      packageData = {
        name: packageName,
        version: version,
        registry: registry,
        repository: repoUrl,
        author: author,
        downloads: downloads,
      };
    }

    // Simulate progress while actual API call is made
    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < scanSteps.length - 1) {
        setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${scanSteps[currentStep]}`]);
        setScanProgress((currentStep + 1) * (100 / scanSteps.length));
        currentStep++;
      }
    }, 400);

    try {
      const result = await performActualAnalysis(packageData);
      
      clearInterval(interval);
      setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${scanSteps[scanSteps.length - 1]}`]);
      setScanProgress(100);
      
      setTimeout(() => {
        navigate('/analysis/' + result.decision.decision_id);
      }, 800);
    } catch (err: any) {
      clearInterval(interval);
      setError(err.message || 'Analysis failed. Please try again.');
      setIsScanning(false);
      setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ERROR: ${err.message || 'Analysis failed'}`]);
    }
  };

  const prettifyJson = () => {
    try {
      const parsed = JSON.parse(jsonValue);
      setJsonValue(JSON.stringify(parsed, null, 2));
    } catch (e) {
      alert("Invalid JSON format");
    }
  };

  if (isScanning) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center px-6">
        <div className="max-w-2xl w-full animate-in fade-in slide-in-from-bottom-8 duration-500">
          <div className="bg-card-dark border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="size-2.5 rounded-full bg-red-500/40"></div>
                  <div className="size-2.5 rounded-full bg-yellow-500/40"></div>
                  <div className="size-2.5 rounded-full bg-green-500/40"></div>
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-[0.2em] ml-4">
                  COUNCIL_TERMINAL — {tab === 'form' ? (packageName || 'Package') : 'JSON_DATA'}
                </span>
              </div>
              <div className="text-[9px] font-mono text-primary animate-pulse font-black tracking-widest">ANALYZING...</div>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="flex items-center gap-6">
                <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary shadow-[0_0_15px_rgba(56,189,248,0.8)] transition-all duration-300" 
                    style={{ width: `${scanProgress}%` }}
                  ></div>
                </div>
                <span className="text-lg font-black text-white font-mono w-12 text-right">{Math.round(scanProgress)}%</span>
              </div>

              <div className="bg-black/60 rounded-xl p-6 h-64 overflow-y-auto font-mono text-[11px] space-y-1.5 custom-scrollbar border border-white/5">
                {logs.map((log, i) => (
                  <div key={i} className={`${log.includes('ERROR') ? 'text-red-500' : i === logs.length - 1 ? 'text-primary' : 'text-slate-600'}`}>
                    <span className="opacity-30 mr-3">[{i.toString().padStart(2, '0')}]</span>
                    <span>{log}</span>
                  </div>
                ))}
                <div ref={logEndRef} />
              </div>
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm">
                  <div className="font-bold mb-1">Analysis Failed</div>
                  <div>{error}</div>
                  <button 
                    onClick={() => { setIsScanning(false); setError(null); setScanProgress(0); setLogs([]); }}
                    className="mt-3 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-xs font-bold transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-12 flex flex-col items-center">
      {/* Tab Switcher - Segmented Control Styling */}
      <div className="w-full max-w-sm bg-black/40 border border-white/10 p-1.5 rounded-2xl flex mb-10 shadow-2xl">
        <button 
          onClick={() => setTab('form')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl text-[11px] font-black uppercase tracking-[0.2em] transition-all ${tab === 'form' ? 'bg-[#38bdf8] text-black shadow-[0_8px_20px_rgba(56,189,248,0.3)]' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <span className="material-symbols-outlined text-lg">description</span>
          Form Input
        </button>
        <button 
          onClick={() => setTab('json')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl text-[11px] font-black uppercase tracking-[0.2em] transition-all ${tab === 'json' ? 'bg-[#38bdf8] text-black shadow-[0_8px_20px_rgba(56,189,248,0.3)]' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <span className="material-symbols-outlined text-lg">code</span>
          JSON Paste
        </button>
      </div>

      <div className={`w-full bg-card-dark/80 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-10 relative overflow-hidden shadow-[0_30px_60px_-12px_rgba(0,0,0,0.5)] transition-all duration-500 ${tab === 'json' ? 'ring-1 ring-primary/20' : ''}`}>
        {/* Dynamic Background Decoration */}
        <div className="absolute top-10 right-8 opacity-[0.04] pointer-events-none transition-all duration-700 transform">
            <span className={`material-symbols-outlined text-[180px] ${tab === 'form' ? 'rotate-0 scale-100' : 'rotate-12 scale-110'}`}>
              {tab === 'form' ? 'search' : 'data_object'}
            </span>
        </div>

        <form onSubmit={handleStartScan} className="space-y-6 relative z-10">
          {tab === 'form' ? (
            <div className="space-y-5 animate-in fade-in duration-500">
              <div>
                <label>Package Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. event-stream" 
                  className="w-full"
                  value={packageName}
                  onChange={(e) => setPackageName(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label>Version</label>
                  <input 
                    type="text" 
                    placeholder="3.3.6" 
                    className="w-full" 
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                  />
                </div>
                <div>
                  <label>Registry</label>
                  <div className="relative">
                    <select 
                      className="w-full appearance-none pr-10"
                      value={registry}
                      onChange={(e) => setRegistry(e.target.value)}
                    >
                      <option value="npm">npm</option>
                      <option value="pypi">pypi</option>
                      <option value="rubygems">rubygems</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">expand_more</span>
                  </div>
                </div>
              </div>

              <div>
                <label>Repository URL</label>
                <input 
                  type="text" 
                  placeholder="https://github.com/user/repo" 
                  className="w-full"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                />
              </div>

              <div>
                <label>Author</label>
                <input 
                  type="text" 
                  placeholder="Enter maintainer name" 
                  className="w-full"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                />
              </div>

              <div>
                <label>Weekly Downloads</label>
                <input 
                  type="text" 
                  placeholder="e.g. 1,500,000" 
                  className="w-full"
                  value={downloads}
                  onChange={(e) => setDownloads(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center justify-between">
                <label className="mb-0">Manifest JSON</label>
                <button 
                  type="button"
                  onClick={prettifyJson}
                  className="text-[10px] font-black text-primary bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-all flex items-center gap-1.5 tracking-widest"
                >
                  <span className="material-symbols-outlined text-sm">auto_fix</span>
                  PRETTIFY
                </button>
              </div>
              <div className="relative group">
                <div className="absolute -inset-[1px] bg-gradient-to-br from-primary/30 to-transparent rounded-2xl blur-sm opacity-0 group-focus-within:opacity-100 transition duration-700"></div>
                <div className="relative bg-black/60 rounded-2xl border border-white/5 overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-10 bg-white/[0.02] border-r border-white/5 hidden sm:block"></div>
                  <textarea 
                    className="w-full h-80 bg-transparent px-6 py-6 sm:pl-14 text-primary font-mono text-[13px] leading-relaxed focus:ring-0 border-none outline-none transition-all custom-scrollbar resize-none"
                    placeholder='{ "name": "example", "version": "1.0.0" }'
                    value={jsonValue}
                    onChange={(e) => setJsonValue(e.target.value)}
                    spellCheck={false}
                  />
                </div>
              </div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.1em] opacity-60">
                💡 Tip: Use test_benign_package.json or test_malicious_package.json from the repository to test the LLM Council's decision-making abilities
              </p>
            </div>
          )}

          <button 
            type="submit"
            className="w-full bg-gradient-to-r from-[#38bdf8] to-[#0ea5e9] text-black font-black py-4.5 rounded-[1.25rem] flex items-center justify-center gap-3 uppercase tracking-[0.2em] text-[13px] shadow-[0_15px_35px_-5px_rgba(56,189,248,0.4)] hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed group"
            disabled={tab === 'form' ? !packageName : !jsonValue.trim()}
          >
            <span className="material-symbols-outlined font-black text-xl group-hover:scale-110 transition-transform">analytics</span>
            Analyze Package
          </button>
        </form>
      </div>

      <div className="mt-12 flex flex-col items-center gap-2">
        <button 
          onClick={() => navigate('/dashboard')}
          className="group flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.5em] text-slate-600 hover:text-primary transition-all duration-300"
        >
          <span className="w-8 h-px bg-slate-800 group-hover:w-12 group-hover:bg-primary transition-all"></span>
          View Analysis History
          <span className="w-8 h-px bg-slate-800 group-hover:w-12 group-hover:bg-primary transition-all"></span>
        </button>
      </div>
    </div>
  );
};

export default Scanner;
