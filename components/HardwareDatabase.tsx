
import React, { useState } from 'react';
import { Inverter, Battery, PVModule } from '../types';

interface Props {
  title: string;
  type: 'INVERTER' | 'BATTERY' | 'MODULE';
  items: any[];
  setItems: React.Dispatch<React.SetStateAction<any[]>>;
}

const HardwareDatabase: React.FC<Props> = ({ title, type, items, setItems }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState<any>({});

  const handleAdd = () => {
    if (!formData.fabricante || !formData.modelo) {
      alert("Fabricante e Modelo são obrigatórios.");
      return;
    }
    const newItem = { ...formData, id: Math.random().toString(36).substr(2, 9) };
    setItems(prev => [...prev, newItem]);
    setIsAdding(false);
    setFormData({});
  };

  const removeItem = (id: string) => {
    if(confirm('Confirmar exclusão definitiva do hardware?')) {
      setItems(prev => prev.filter(i => i.id !== id));
    }
  };

  const copyItem = (item: any) => {
    const { id, ...rest } = item;
    setFormData({ ...rest, modelo: `${rest.modelo} (Cópia)` });
    setIsAdding(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">{title}</h2>
          <p className="text-sm text-slate-500 font-medium">Gestão de catálogo técnico para simulações</p>
        </div>
        {!isAdding && (
          <button 
            onClick={() => {
              setFormData({});
              setIsAdding(true);
            }}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl font-black text-sm uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg flex items-center gap-2"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Novo Registro
          </button>
        )}
      </div>

      {isAdding && (
        <div className="bg-white p-8 rounded-2xl border-2 border-blue-100 shadow-xl animate-in fade-in zoom-in duration-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-black text-slate-800 uppercase">Cadastrar {title}</h3>
            <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fabricante</label>
              <input 
                className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none" 
                value={formData.fabricante || ''} 
                onChange={e => setFormData({...formData, fabricante: e.target.value})} 
                placeholder="Ex: Fox ESS, WEG..."
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Modelo</label>
              <input 
                className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none" 
                value={formData.modelo || ''} 
                onChange={e => setFormData({...formData, modelo: e.target.value})} 
                placeholder="Ex: H1-7.5-US"
              />
            </div>
            
            {type === 'INVERTER' && (
              <>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Potência Nominal AC (kW)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none" 
                    value={formData.potencia_nominal_kw || ''} 
                    onChange={e => setFormData({...formData, potencia_nominal_kw: Number(e.target.value)})} 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Entrada PV Máx (kWp)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none" 
                    value={formData.potencia_pv_max_kwp || ''} 
                    onChange={e => setFormData({...formData, potencia_pv_max_kwp: Number(e.target.value)})} 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Saída EPS Max (kW)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none" 
                    value={formData.potencia_eps_max_kw || ''} 
                    onChange={e => setFormData({...formData, potencia_eps_max_kw: Number(e.target.value)})} 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pico EPS (kW)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none" 
                    value={formData.potencia_eps_pico_kw || ''} 
                    onChange={e => setFormData({...formData, potencia_eps_pico_kw: Number(e.target.value)})} 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rede</label>
                  <select 
                    className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none bg-white" 
                    value={formData.tipo_rede || ''} 
                    onChange={e => setFormData({...formData, tipo_rede: e.target.value})}
                  >
                    <option value="">Escolha...</option>
                    <option>Monofásico 220V</option>
                    <option>Bifásico 127/220V</option>
                    <option>Trifásico 220V</option>
                    <option>Trifásico 380V</option>
                  </select>
                </div>
              </>
            )}

            {type === 'BATTERY' && (
              <>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Capacidade (kWh)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none" 
                    value={formData.capacidade_kwh || ''}
                    onChange={e => setFormData({...formData, capacidade_kwh: Number(e.target.value)})} 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">DoD Máximo (ex: 0.9)</label>
                  <input 
                    type="number" 
                    step="0.05" 
                    className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none" 
                    value={formData.dod_max || ''}
                    onChange={e => setFormData({...formData, dod_max: Number(e.target.value)})} 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Taxa Descarga Nominal (C)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none" 
                    value={formData.taxa_descarga_nominal_c || ''}
                    onChange={e => setFormData({...formData, taxa_descarga_nominal_c: Number(e.target.value)})} 
                    placeholder="Ex: 0.5"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Taxa Descarga Pico (Cpico)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none" 
                    value={formData.taxa_descarga_pico_c || ''}
                    onChange={e => setFormData({...formData, taxa_descarga_pico_c: Number(e.target.value)})} 
                    placeholder="Ex: 2.4"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tecnologia</label>
                  <select 
                    className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none bg-white" 
                    value={formData.tecnologia || 'LFP'}
                    onChange={e => setFormData({...formData, tecnologia: e.target.value})}
                  >
                    <option value="LFP">LFP (Lítio Ferro Fosfato)</option>
                    <option value="NMC">NMC</option>
                  </select>
                </div>
              </>
            )}

            {type === 'MODULE' && (
              <>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Potência Wp</label>
                  <input 
                    type="number" 
                    className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none" 
                    value={formData.potencia_wp || ''}
                    onChange={e => setFormData({...formData, potencia_wp: Number(e.target.value)})} 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Voc (V)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    className="w-full border p-3 rounded-lg font-bold focus:border-blue-500 outline-none" 
                    value={formData.voc || ''}
                    onChange={e => setFormData({...formData, voc: Number(e.target.value)})} 
                  />
                </div>
              </>
            )}
          </div>
          <div className="mt-8 flex gap-4 border-t pt-6">
            <button onClick={() => setIsAdding(false)} className="px-6 py-3 font-bold text-slate-400 uppercase tracking-widest text-xs hover:text-slate-600">Cancelar</button>
            <button onClick={handleAdd} className="bg-blue-600 text-white px-8 py-3 rounded-xl font-black uppercase tracking-widest shadow-lg hover:bg-blue-700 transition-all text-xs">Salvar no Banco</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(item => (
          <div key={item.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative group hover:shadow-md transition-all">
            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
              <button 
                onClick={() => copyItem(item)}
                className="text-slate-400 hover:text-blue-600 p-1.5 bg-slate-50 rounded-lg border border-slate-100"
                title="Duplicar Hardware"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              </button>
              <button 
                onClick={() => removeItem(item.id)}
                className="text-slate-400 hover:text-red-500 p-1.5 bg-slate-50 rounded-lg border border-slate-100"
                title="Remover"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              </button>
            </div>
            
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">{item.fabricante}</p>
            <h3 className="text-lg font-black text-slate-800 mb-4 tracking-tight uppercase leading-tight">{item.modelo}</h3>
            
            <div className="space-y-2 border-t border-slate-50 pt-4">
              {type === 'INVERTER' && (
                <>
                  <div className="flex justify-between text-xs font-bold"><span className="text-slate-400 uppercase tracking-tighter">Potência AC</span><span className="text-slate-700">{item.potencia_nominal_kw} kW</span></div>
                  <div className="flex justify-between text-xs font-bold"><span className="text-blue-400 uppercase tracking-tighter">Entrada PV</span><span className="text-blue-700">{item.potencia_pv_max_kwp} kWp</span></div>
                  <div className="flex justify-between text-xs font-bold"><span className="text-slate-400 uppercase tracking-tighter">Saída EPS</span><span className="text-slate-700">{item.potencia_eps_max_kw} kW</span></div>
                  <div className="flex justify-between text-xs font-bold"><span className="text-slate-400 uppercase tracking-tighter">Pico EPS</span><span className="text-slate-700">{item.potencia_eps_pico_kw} kW</span></div>
                </>
              )}
              {type === 'BATTERY' && (
                <>
                  <div className="flex justify-between text-xs font-bold"><span className="text-slate-400 uppercase tracking-tighter">Capacidade</span><span className="text-slate-700">{item.capacidade_kwh} kWh</span></div>
                  <div className="flex justify-between text-xs font-bold"><span className="text-blue-400 uppercase tracking-tighter">Taxa Nominal</span><span className="text-blue-700">{item.taxa_descarga_nominal_c}C</span></div>
                  <div className="flex justify-between text-xs font-bold"><span className="text-blue-400 uppercase tracking-tighter">Taxa Pico</span><span className="text-blue-700">{item.taxa_descarga_pico_c}C</span></div>
                  <div className="flex justify-between text-xs font-bold"><span className="text-slate-400 uppercase tracking-tighter">DoD Máx.</span><span className="text-slate-700">{(item.dod_max || 0.9) * 100}%</span></div>
                </>
              )}
              {type === 'MODULE' && (
                <>
                  <div className="flex justify-between text-xs font-bold"><span className="text-slate-400 uppercase tracking-tighter">Potência</span><span className="text-slate-700">{item.potencia_wp} Wp</span></div>
                  <div className="flex justify-between text-xs font-bold"><span className="text-slate-400 uppercase tracking-tighter">Voc</span><span className="text-slate-700">{item.voc}V</span></div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HardwareDatabase;
