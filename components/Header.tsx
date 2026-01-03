
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 no-print">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v3.5M20 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM20 18v2"/></svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">SolarCalc <span className="text-blue-600">Pro</span></h1>
            <p className="text-xs text-slate-500 font-medium">Expertise Fox ESS & WEG Solar</p>
          </div>
        </div>
        <div className="hidden md:flex gap-4 items-center">
            <span className="text-sm font-medium text-slate-600">Engenharia de Pré-Vendas</span>
            <div className="h-4 w-px bg-slate-200"></div>
            <img src="https://picsum.photos/seed/weg/40/40" className="w-8 h-8 rounded-full border border-slate-200" alt="Partner" />
        </div>
      </div>
    </header>
  );
};

export default Header;
