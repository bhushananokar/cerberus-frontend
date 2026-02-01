
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Header: React.FC = () => {
  const location = useLocation();
  
  return (
    <header className="sticky top-0 z-50 bg-bg-deep/40 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-4 group">
            <div className="size-10 bg-primary/20 rounded-xl border border-primary/40 flex items-center justify-center shadow-lg shadow-primary/10">
              <span className="material-symbols-outlined text-primary text-2xl group-hover:scale-110 transition-transform">shield_with_heart</span>
            </div>
            <div>
              <div className="text-xl font-black tracking-tight text-white leading-none font-display">LLM COUNCIL</div>
            </div>
          </Link>
          
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-black/40 border border-white/10 rounded-full">
            <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-[9px] uppercase font-black text-green-500 tracking-[0.1em]">API STATUS: ONLINE</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all">
            <span className="material-symbols-outlined">settings</span>
          </button>
          <button className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all">
            <span className="material-symbols-outlined">dark_mode</span>
          </button>
          <div className="size-9 rounded-full bg-gradient-to-br from-primary/40 to-cyan-600/40 border border-white/10 flex items-center justify-center overflow-hidden cursor-pointer">
             <span className="material-symbols-outlined text-white/50">person</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
