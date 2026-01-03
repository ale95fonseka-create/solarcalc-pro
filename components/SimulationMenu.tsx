import React, { useState } from 'react';
import {
  SimulationInput,
  SavedSimulation,
  Inverter,
  Battery,
  PVModule,
  ChargePreset,
  Equipment,
} from '../types';
import SizingForm from './SizingForm';
import { calculateSizing } from '../logic/sizingEngine';
import { getPresetCatalog } from './presetCatalog';
import { subscribePresetsChanged } from './presetCatalog';


interface Props {
  simulations: SavedSimulation[];
  setSimulations: React.Dispatch<React.SetStateAction<SavedSimulation[]>>;
  inverters: Inverter[];
  batteries: Battery[];
  modules: PVModule[];
  presets: ChargePreset[];
  equipmentDb: Partial<Equipment>[];
  onAddEquipmentToDb: (newEq: Partial<Equipment>) => void;
  
}

const makeId = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c = (globalThis as any).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return Math.random().toString(36).slice(2, 11);
};

const nowLabel = () => new Date().toLocaleString();

const SimulationMenu: React.FC<Props> = ({
  simulations,
  setSimulations,
  inverters,
  batteries,
  modules,
  presets,
  equipmentDb,
  onAddEquipmentToDb,
}) => {
  // ✅ agora só existe LIST e FORM. Step 6 vive dentro do SizingForm.
  const [view, setView] = useState<'LIST' | 'FORM'>('LIST');

  const [editingSim, setEditingSim] = useState<SavedSimulation | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRunSimulation = async (input: SimulationInput) => {
    console.log('[MENU] handleRunSimulation START', input);
    setLoading(true);

    const sizingData = calculateSizing(input, inverters, batteries, modules);

    if (typeof sizingData === 'string') {
      alert(sizingData);
      setLoading(false);
      return;
    }

    const { sizingResult, selectedHardware } = sizingData;

    // ✅ mantém id/data quando edita; cria quando é novo
    const id = String((editingSim as any)?.id || (input as any)?.id || makeId());
    const data = String((editingSim as any)?.data || (input as any)?.data || nowLabel());

    const newSim: SavedSimulation = {
      ...(input as any),
      id,
      data,

      inversor_id: selectedHardware.inverter.id,
      inversores_lista: selectedHardware.inversores_lista,
      bateria_id: selectedHardware.battery.id,
      modulo_id: selectedHardware.module.id,
      num_baterias: selectedHardware.numBaterias,
      num_modulos: selectedHardware.numModulos,

      resultado: sizingResult,
    };

    // ✅ salva/atualiza no banco
    setSimulations(prev => {
      const exists = prev.some(s => String((s as any).id) === id);
      return exists
        ? prev.map(s => (String((s as any).id) === id ? newSim : s))
        : [newSim, ...prev];
    });

    // ✅ NÃO VAI PRA "REPORT" (não existe mais)
    // ✅ mantém em FORM e re-hidrata o SizingForm com resultado -> cai no Step 6
    setEditingSim(newSim);
    setView('FORM');

    setLoading(false);
    console.log('[MENU] handleRunSimulation END -> stays in FORM (Step6 inside SizingForm)');
  };

  const handleNew = () => {
    setEditingSim(null);
    setView('FORM');
  };

  const handleEdit = (sim: SavedSimulation) => {
    setEditingSim(sim);
    setView('FORM');
  };

  const handleDuplicate = (e: React.MouseEvent, sim: SavedSimulation) => {
    e.preventDefault();
    e.stopPropagation();

    const duplicated: SavedSimulation = {
      ...sim,
      id: makeId(),
      nome_cliente: `${sim.nome_cliente || 'Projeto'} (Cópia)`,
      data: nowLabel(),
    };

    setEditingSim(duplicated);
    setView('FORM');
  };

  const handleRemoveSim = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();

    const sid = String(id || '');
    if (!sid || sid === 'undefined' || sid === 'null') {
      alert('Essa simulação está sem ID (registro antigo). Duplique e apague o antigo.');
      return;
    }

    if (!window.confirm('Deseja excluir permanentemente este registro?')) return;

    setSimulations(prev => prev.filter(s => String((s as any).id) !== sid));
  };

  // =========================
  // VIEW: FORM
  // =========================
  if (view === 'FORM') {
    return (
      <div className="space-y-6">
        <div className="animate-in fade-in slide-in-from-top-4 duration-300">
          <SizingForm
            inverters={inverters}
            batteries={batteries}
            modules={modules}
            presets={presets}
            equipmentDb={equipmentDb}
            onAddEquipmentToDb={onAddEquipmentToDb}
            initialData={editingSim}
            onCancel={() => {
              setEditingSim(null);
              setView('LIST');
            }}
            onRun={handleRunSimulation}
            onDone={() => {
              setEditingSim(null);
              setView('LIST');
            }}
            loading={loading}
          />
        </div>
      </div>
    );
  }

  // =========================
  // VIEW: LIST
  // =========================
  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">
            Simulações Realizadas
          </h2>

          <button
            type="button"
            onClick={handleNew}
            className="shrink-0 bg-blue-600 text-white px-4 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg flex items-center gap-2"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Novo Projeto
          </button>
        </div>
      </div>

      {/* LISTA */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {simulations.map(sim => (
          <div
            key={String((sim as any).id || sim.data || makeId())}
            onClick={() => handleEdit(sim)}
            className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:border-blue-300 cursor-pointer transition-all group hover:shadow-md"
          >
            <div className="flex justify-between items-start mb-4">
              <span
                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                  sim.resultado?.status === 'APROVADO'
                    ? 'bg-green-50 text-green-700 border-green-100'
                    : 'bg-red-50 text-red-700 border-red-100'
                }`}
              >
                {sim.resultado?.status || 'N/A'}
              </span>

              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                <button
                  type="button"
                  onClick={e => handleDuplicate(e, sim)}
                  className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-400 hover:text-blue-600 transition-colors"
                  title="Duplicar"
                  aria-label="Duplicar"
                >
                  📄
                </button>

                <button
                  type="button"
                  onClick={e => handleRemoveSim(e, String((sim as any).id))}
                  className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                  title="Excluir"
                  aria-label="Excluir"
                >
                  🗑
                </button>
              </div>
            </div>

            <h3 className="font-black text-slate-800 uppercase truncate">
              {sim.nome_cliente || 'Projeto Sem Nome'}
            </h3>

            <p className="text-[9px] font-bold text-slate-400 mt-2">{sim.data}</p>
          </div>
        ))}

        {simulations.length === 0 && (
          <div className="col-span-full py-24 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
            <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">
              Crie seu primeiro projeto híbrido em menos de 3 minutos
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimulationMenu;
