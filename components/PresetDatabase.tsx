
import React, { useState } from 'react';
import { ChargePreset, Equipment } from '../types';
import EquipmentItem from './EquipmentItem';
import { SCENARIO_PRESETS, EQUIPMENT_CATEGORIES } from '../constants';
import { notifyPresetsChanged } from './presetCatalog';
import { getPresetCatalog } from './presetCatalog';




interface Props {
  presets: ChargePreset[];
  setPresets: React.Dispatch<React.SetStateAction<ChargePreset[]>>;
  equipmentDb: Partial<Equipment>[];
  onAddEquipmentToDb: (newEq: Partial<Equipment>) => void;
}

const PresetDatabase: React.FC<Props> = ({ presets, setPresets, equipmentDb, onAddEquipmentToDb }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingPreset, setEditingPreset] = useState<ChargePreset | null>(null);
  const [activeTab, setActiveTab] = useState<'USER' | 'ENGINEERING'>('USER');
  
  const [formData, setFormData] = useState<{nome: string, descricao: string, equipamentos: Equipment[]}>({
    nome: '',
    descricao: '',
    equipamentos: []
  });

const handleSave = () => {
  if (!formData.nome || formData.equipamentos.length === 0) {
    alert("Defina um nome e adicione pelo menos uma carga.");
    return;
  }

  if (editingPreset) {
    setPresets(prev =>
      prev.map(p => (p.id === editingPreset.id ? { ...p, ...formData } : p))
    );
  } else {
    const newPreset: ChargePreset = {
      id: Math.random().toString(36).slice(2, 11),
      ...formData
    };
    setPresets(prev => [...prev, newPreset]);
  }

  // força Step 2 atualizar catálogo sem reload
  notifyPresetsChanged();

  setIsAdding(false);
  setEditingPreset(null);
  setFormData({ nome: '', descricao: '', equipamentos: [] });
  setActiveTab('USER');
};


  const cloneEngineeringPreset = (key: string, items: Partial<Equipment>[]) => {
    const newEquipments: Equipment[] = items.map(eq => ({
      ...eq,
      id: Math.random().toString(36).substr(2, 9),
      quantidade: eq.quantidade || 1,
      fd: eq.fd || 1,
      fp: eq.fp || 1,
      horas_uso: eq.horas_uso || 1,
      ip_in: eq.ip_in || 1
    } as Equipment));

    setFormData({
      nome: `Cópia de ${key.replace('_', ' ')}`,
      descricao: `Baseado no modelo de engenharia ${key}`,
      equipamentos: newEquipments
    });
    setEditingPreset(null);
    setIsAdding(true);
  };

  const addEquipment = () => {
    const newItem: Equipment = {
      id: Math.random().toString(36).substr(2, 9),
      nome: '', 
      watts: 0, 
      ip_in: 1, 
      fp: 1, 
      fd: 1, 
      quantidade: 1, 
      horas_uso: 1, 
      tipo: 'ELELT', 
      categoria: 'ELELT'
    };
    setFormData(prev => ({ ...prev, equipamentos: [...prev.equipamentos, newItem] }));
  };

  const removeEquipment = (id: string) => {
    setFormData(prev => ({ ...prev, equipamentos: prev.equipamentos.filter(e => e.id !== id) }));
  };

  const updateEquipment = (id: string, field: keyof Equipment, value: any) => {
    setFormData(prev => ({
      ...prev,
      equipamentos: prev.equipamentos.map(e => e.id === id ? { ...e, [field]: value } : e)
    }));
  };

  const startEdit = (p: ChargePreset) => {
    setEditingPreset(p);
    setFormData({ nome: p.nome, descricao: p.descricao, equipamentos: p.equipamentos });
    setIsAdding(true);
  };

  const removePreset = (id: string) => {
    if (confirm('Deseja excluir este preset personalizado?')) {
      setPresets(prev => prev.filter(p => p.id !== id));
    }
  };

  const engineeringFamilies = {
    RESIDENCIAL: Object.keys(SCENARIO_PRESETS).filter(k => k.startsWith('RESIDENCIAL')),
    COMERCIAL: Object.keys(SCENARIO_PRESETS).filter(k => k.startsWith('COMERCIAL')),
    RURAL: Object.keys(SCENARIO_PRESETS).filter(k => k.startsWith('RURAL'))
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200 gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Base de Presets</h2>
          <p className="text-sm text-slate-500 font-medium">Gestão de famílias de carga e modelos de engenharia</p>
        </div>
        {!isAdding && (
          <div className="flex gap-2 w-full md:w-auto p-1 bg-slate-100 rounded-2xl">
              <button 
                onClick={() => setActiveTab('USER')}
                className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'USER' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
              >Meus Presets</button>
              <button 
                onClick={() => setActiveTab('ENGINEERING')}
                className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'ENGINEERING' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
              >Modelos de Engenharia</button>
          </div>
        )}
      </div>

      {isAdding ? (
        <div className="bg-white p-8 rounded-[40px] border-2 border-blue-100 shadow-2xl animate-in zoom-in-95 duration-300 space-y-8">
          <div className="flex justify-between items-center border-b border-slate-100 pb-6">
            <div>
              <h3 className="text-xl font-black text-slate-800 uppercase">{editingPreset ? 'Editar Configuração' : 'Novo Preset Personalizado'}</h3>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Definição técnica de equipamentos e fatores de uso</p>
            </div>
            <button onClick={() => setIsAdding(false)} className="p-3 bg-slate-50 rounded-xl text-slate-300 hover:text-red-500 transition-all">
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nome do Cenário</label>
              <input 
                className="w-full border-2 p-4 rounded-2xl font-black text-slate-700 outline-none focus:border-blue-500 transition-all bg-slate-50/30" 
                value={formData.nome} 
                onChange={e => setFormData({...formData, nome: e.target.value})} 
                placeholder="Ex: Consultório Médico Padrão"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Breve Descrição</label>
              <input 
                className="w-full border-2 p-4 rounded-2xl font-black text-slate-700 outline-none focus:border-blue-500 transition-all bg-slate-50/30" 
                value={formData.descricao} 
                onChange={e => setFormData({...formData, descricao: e.target.value})} 
                placeholder="Ex: Inclui ar condicionado e equipamentos de TI"
              />
            </div>
          </div>

          <div className="space-y-6">
             <div className="flex justify-between items-center border-b pb-4">
                <h4 className="text-[11px] font-black text-blue-600 uppercase tracking-widest">Equipamentos do Preset</h4>
                <span className="text-[10px] font-black text-slate-400 uppercase">{formData.equipamentos.length} Itens Definidos</span>
             </div>
             <div className="space-y-4">
                {formData.equipamentos.map(e => (
                  <EquipmentItem 
                    key={e.id} 
                    equipment={e} 
                    equipmentDb={equipmentDb}
                    onAddEquipmentToDb={onAddEquipmentToDb}
                    onRemove={removeEquipment} 
                    onUpdate={updateEquipment}
                  />
                ))}
                <button onClick={addEquipment} className="w-full py-8 border-2 border-dashed border-slate-200 text-slate-400 font-black text-xs uppercase hover:border-blue-300 hover:text-blue-500 transition-all rounded-[32px] bg-slate-50/20">
                  + Inserir Carga (Manual ou da Base)
                </button>
             </div>
          </div>

          <div className="pt-8 border-t flex flex-col md:flex-row gap-4">
            <button onClick={() => setIsAdding(false)} className="px-10 py-5 font-black text-slate-400 uppercase tracking-widest text-[11px] hover:text-slate-800 transition-colors">Descartar Alterações</button>
            <button onClick={handleSave} className="flex-grow bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-2xl hover:bg-blue-600 transition-all">
              Gravar Preset no Banco
            </button>
          </div>
        </div>
      ) : activeTab === 'USER' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {presets.map(p => (
            <div key={p.id} className="bg-white rounded-[40px] p-8 border border-slate-200 shadow-sm relative group hover:shadow-xl hover:border-blue-200 transition-all">
              <div className="flex justify-between items-start mb-8">
                <div className="bg-blue-50 text-blue-600 p-4 rounded-[20px] shadow-sm">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M4 19h16"/><path d="M4 15h16"/><path d="M4 11h16"/><path d="M4 7h16"/></svg>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={() => startEdit(p)} className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-white hover:shadow-sm transition-all">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                  <button onClick={() => removePreset(p.id)} className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-red-500 hover:bg-white hover:shadow-sm transition-all">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
              </div>
              
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter truncate mb-2">{p.nome}</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed mb-8 h-8 line-clamp-2">{p.descricao || 'Preset personalizado do usuário'}</p>
              
              <div className="pt-6 border-t border-slate-50 flex justify-between items-center">
                 <span className="text-[10px] font-black text-blue-600 uppercase bg-blue-50 px-4 py-2 rounded-xl">
                   {p.equipamentos.length} Itens
                 </span>
                 <div className="text-right">
                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1">Carga de Pico</p>
                    <p className="text-lg font-black text-slate-800">{(p.equipamentos.reduce((acc, curr) => acc + (curr.watts * (curr.ip_in || 1) * curr.quantidade), 0) / 1000).toFixed(1)} <span className="text-xs">kW</span></p>
                 </div>
              </div>
            </div>
          ))}
          
          <button 
            onClick={() => { setIsAdding(true); setEditingPreset(null); setFormData({ nome: '', descricao: '', equipamentos: [] }); }}
            className="flex flex-col items-center justify-center p-10 bg-white rounded-[40px] border-2 border-dashed border-slate-200 text-slate-400 hover:border-blue-400 hover:text-blue-600 transition-all group shadow-sm"
          >
            <div className="bg-slate-50 group-hover:bg-blue-50 p-4 rounded-full mb-4 transition-colors">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </div>
            <span className="text-[11px] font-black uppercase tracking-widest">Criar Cenário Personalizado</span>
          </button>
        </div>
      ) : (
        <div className="space-y-16 animate-in fade-in duration-500">
          {Object.entries(engineeringFamilies).map(([familyName, keys]) => (
            <div key={familyName} className="space-y-8">
               <div className="flex items-center gap-6">
                  <h3 className="text-[12px] font-black text-slate-900 uppercase tracking-[0.4em] whitespace-nowrap">{familyName}</h3>
                  <div className="h-0.5 bg-slate-100 flex-grow rounded-full"></div>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {keys.map(key => {
                    const presetItems = SCENARIO_PRESETS[key];
                    const totalWatts = presetItems.reduce((acc, eq) => acc + (eq.watts || 0) * (eq.quantidade || 1), 0);
                    return (
                      <div key={key} className="bg-white border-2 border-slate-50 rounded-[48px] p-10 group hover:border-blue-400 transition-all hover:shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-bl-[100px] -mr-8 -mt-8 group-hover:bg-blue-50 transition-colors"></div>
                        
                        <div className="flex justify-between items-start mb-8 relative z-10">
                           <div className="bg-slate-100 group-hover:bg-blue-100 p-4 rounded-[24px] transition-colors">
                              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-slate-500 group-hover:text-blue-600 transition-colors"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                           </div>
                           <button 
                             onClick={() => cloneEngineeringPreset(key, presetItems)}
                             className="text-[10px] font-black text-blue-600 uppercase bg-white border border-blue-100 px-5 py-2.5 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                           >
                             Clonar & Editar
                           </button>
                        </div>

                        <h4 className="text-xl font-black text-slate-800 uppercase tracking-tighter mb-2 truncate pr-10">{key.replace(`${familyName}_`, '').replace('_', ' ')}</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-8">{presetItems.length} Cargas de Engenharia</p>
                        
                        <div className="space-y-3 mb-10 min-h-[100px]">
                          {presetItems.slice(0, 4).map((it, i) => (
                            <div key={i} className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-tighter border-b border-slate-50 pb-2">
                               <span className="truncate pr-4">{it.nome}</span>
                               <span className="text-slate-900">{it.watts}W</span>
                            </div>
                          ))}
                          {presetItems.length > 4 && <p className="text-[9px] text-slate-300 font-bold uppercase tracking-widest mt-4">... + {presetItems.length - 4} equipamentos ocultos</p>}
                        </div>

                        <div className="pt-6 border-t border-slate-100 flex justify-between items-center">
                           <div>
                              <p className="text-[9px] font-black text-slate-300 uppercase mb-1">Carga Nominal</p>
                              <p className="text-xl font-black text-slate-800">{(totalWatts/1000).toFixed(1)} <span className="text-xs">kW</span></p>
                           </div>
                           <span className="text-[10px] font-black text-blue-600/30 uppercase tracking-[0.2em] -rotate-90 origin-right">Master Class</span>
                        </div>
                      </div>
                    );
                  })}
               </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PresetDatabase;
