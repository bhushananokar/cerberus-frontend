
import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Scanner from './components/Scanner';
import Dashboard from './components/Dashboard';
import AnalysisResult from './components/AnalysisResult';

const App: React.FC = () => {
  return (
    <HashRouter>
      <div className="min-h-screen bg-bg-deep flex flex-col">
        <Header />
        <main className="flex-1 overflow-x-hidden relative">
          <Routes>
            <Route path="/" element={<Scanner />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/analysis/:id" element={<AnalysisResult />} />
          </Routes>
        </main>
        
        {/* Background decorative elements */}
        <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(0,229,255,0.03),transparent)]"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(255,23,68,0.03),transparent)]"></div>
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.5)_1px,transparent_1px)] bg-[size:40px_40px] opacity-[0.1]"></div>
        </div>
      </div>
    </HashRouter>
  );
};

export default App;
