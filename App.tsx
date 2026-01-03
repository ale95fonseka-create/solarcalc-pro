//app.tsx//
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SimulationMenu from './components/SimulationMenu';
import HardwareDatabase from './components/HardwareDatabase';
import PresetDatabase from './components/PresetDatabase';
import { getPresetCatalog } from './components/presetCatalog';

import { 
  SimulationInput, Inverter, Battery, PVModule, SavedSimulation, ModoOperacao, InstallationType, ChargePreset, Equipment 
} from './types';
import { INITIAL_INVERTERS, INITIAL_BATTERIES, INITIAL_MODULES, EQUIPMENT_DATABASE } from './constants';

type Menu = 'SIMULATIONS' | 'PRESETS' | 'HARDWARE';
type HardwareSubMenu = 'INVERTERS' | 'BATTERIES' | 'MODULES';

const makeId = () => {
  const c = (globalThis as any).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return Math.random().toString(36).slice(2, 11);
};

const nowLabel = () => new Date().toLocaleString();

const App: React.FC = () => {
  const [activeMenu, setActiveMenu] = useState<Menu>('SIMULATIONS');
  const [activeHardwareSub, setActiveHardwareSub] = useState<HardwareSubMenu>('INVERTERS');
  
  const [inverters, setInverters] = useState<Inverter[]>(() => {
    const saved = localStorage.getItem('db_inverters');
    return saved ? JSON.parse(saved) : INITIAL_INVERTERS;
  });

  const [batteries, setBatteries] = useState<Battery[]>(() => {
    const saved = localStorage.getItem('db_batteries');
    return saved ? JSON.parse(saved) : INITIAL_BATTERIES;
  });

  const [modules, setModules] = useState<PVModule[]>(() => {
    const saved = localStorage.getItem('db_modules');
    return saved ? JSON.parse(saved) : INITIAL_MODULES;
  });

  const [presets, setPresets] = useState<ChargePreset[]>(() => {
    const saved = localStorage.getItem('db_presets');
    return saved ? JSON.parse(saved) : [];
  });

  const [simulations, setSimulations] = useState<SavedSimulation[]>(() => {
    const saved = localStorage.getItem('db_simulations');
    const raw: any[] = saved ? JSON.parse(saved) : [];
    const migrated = raw.map((s) => ({
      ...s,
      id: String(s?.id || makeId()),
      data: String(s?.data || nowLabel())
    }));
    return migrated as SavedSimulation[];
  });

  const [equipmentDb, setEquipmentDb] = useState<Partial<Equipment>[]>(() => {
    const saved = localStorage.getItem('db_equipment');
    return saved ? JSON.parse(saved) : EQUIPMENT_DATABASE;
  });

  useEffect(() => localStorage.setItem('db_inverters', JSON.stringify(inverters)), [inverters]);
  useEffect(() => localStorage.setItem('db_batteries', JSON.stringify(batteries)), [batteries]);
  useEffect(() => localStorage.setItem('db_modules', JSON.stringify(modules)), [modules]);
  useEffect(() => localStorage.setItem('db_presets', JSON.stringify(presets)), [presets]);
  useEffect(() => localStorage.setItem('db_simulations', JSON.stringify(simulations)), [simulations]);
  useEffect(() => localStorage.setItem('db_equipment', JSON.stringify(equipmentDb)), [equipmentDb]);

  const handleAddEquipmentToDb = (newEq: Partial<Equipment>) => {
    if (equipmentDb.some(e => e.nome?.toLowerCase() === newEq.nome?.toLowerCase())) return;
    setEquipmentDb(prev => [...prev, newEq]);
  };

  const NavItem = ({ id, label, icon }: { id: Menu, label: string, icon: React.ReactNode }) => (
    <button 
      onClick={() => setActiveMenu(id)}
      className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 px-2 md:px-4 py-2 md:py-3 rounded-xl font-bold text-[10px] md:text-sm transition-all flex-1 md:flex-none ${
        activeMenu === id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 md:text-slate-600 hover:bg-slate-100'
      }`}
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans pb-24 md:pb-0">
      <Header />
      <div className="flex flex-grow max-w-[1600px] mx-auto w-full">
        <nav className="w-64 bg-white border-r border-slate-200 p-4 space-y-2 hidden md:block no-print">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4 mb-4">Operações</p>
          <NavItem id="SIMULATIONS" label="Simulações" icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>} />
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4 mb-2 mt-6">Configurações</p>
          <NavItem id="PRESETS" label="Presets de Carga" icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M4 19h16"/><path d="M4 15h16"/><path d="M4 11h16"/><path d="M4 7h16"/></svg>} />
          <NavItem id="HARDWARE" label="Catálogo Hardware" icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/></svg>} />
        </nav>
        <main className="flex-grow p-4 md:p-8 overflow-y-auto print:overflow-visible print:p-0 print:m-0">
          {activeMenu === 'SIMULATIONS' && (
            <SimulationMenu 
              simulations={simulations} 
              setSimulations={setSimulations}
              inverters={inverters}
              batteries={batteries}
              modules={modules}
              presets={presets}
              equipmentDb={equipmentDb}
              onAddEquipmentToDb={handleAddEquipmentToDb}
            />
          )}
          {activeMenu === 'PRESETS' && (
            <PresetDatabase 
              presets={presets}
              setPresets={setPresets}
              equipmentDb={equipmentDb}
              onAddEquipmentToDb={handleAddEquipmentToDb}
            />
          )}
          {activeMenu === 'HARDWARE' && (
            <div className="space-y-6">
               <div className="flex gap-2 p-1 bg-slate-200 rounded-xl w-full md:w-fit mb-4">
                  {(['INVERTERS', 'BATTERIES', 'MODULES'] as HardwareSubMenu[]).map(sub => (
                    <button 
                      key={sub} 
                      onClick={() => setActiveHardwareSub(sub)}
                      className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeHardwareSub === sub ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
                    >
                      {sub.replace('S', '')}
                    </button>
                  ))}
               </div>
               {activeHardwareSub === 'INVERTERS' && <HardwareDatabase title="Inversores" type="INVERTER" items={inverters} setItems={setInverters} />}
               {activeHardwareSub === 'BATTERIES' && <HardwareDatabase title="Baterias" type="BATTERY" items={batteries} setItems={setBatteries} />}
               {activeHardwareSub === 'MODULES' && <HardwareDatabase title="Módulos" type="MODULE" items={modules} setItems={setModules} />}
            </div>
          )}
        </main>
      </div>
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-2 py-2 flex md:hidden justify-between items-center gap-1 z-[60] no-print shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
          <NavItem id="SIMULATIONS" label="Simular" icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>} />
          <NavItem id="PRESETS" label="Presets" icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M4 19h16"/><path d="M4 15h16"/><path d="M4 11h16"/><path d="M4 7h16"/></svg>} />
          <NavItem id="HARDWARE" label="Hardware" icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/></svg>} />
      </nav>
    </div>
  );
};

export default App;
