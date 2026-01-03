import React, { useState, useEffect } from 'react';
import { Equipment } from '../types';
import { EQUIPMENT_CATEGORIES } from '../constants';

interface Props {
  equipment: Equipment;
  equipmentDb: Partial<Equipment>[];
  onAddEquipmentToDb: (newEq: Partial<Equipment>) => void;
  onUpdate: (id: string, field: keyof Equipment, value: any) => void;
  onRemove: (id: string) => void;
}

const EquipmentItem: React.FC<Props> = ({
  equipment,
  equipmentDb,
  onAddEquipmentToDb,
  onUpdate,
  onRemove
}) => {
  const isNameInDb = equipmentDb.some(item => item.nome === equipment.nome);
  const [isManualMode, setIsManualMode] = useState(!isNameInDb && equipment.nome !== '');

  useEffect(() => {
    const inDb = equipmentDb.some(item => item.nome === equipment.nome);
    if (!inDb && equipment.nome !== '') {
      setIsManualMode(true);
    } else if (inDb) {
      setIsManualMode(false);
    }
  }, [equipment.nome, equipmentDb]);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (e.target.value === 'MANUAL') {
      setIsManualMode(true);
      return;
    }

    const selected = equipmentDb.find(item => item.nome === e.target.value);
    if (selected) {
      setIsManualMode(false);

      onUpdate(equipment.id, 'nome', selected.nome);
      onUpdate(equipment.id, 'watts', Number(selected.watts || 0));
      onUpdate(equipment.id, 'ip_in', Number(selected.ip_in || 1.0));
      onUpdate(equipment.id, 'fp', Number(selected.fp || 1.0));
      onUpdate(equipment.id, 'fd', Number(selected.fd || 1.0));
      onUpdate(equipment.id, 'horas_uso', Number(selected.horas_uso || 1));
      onUpdate(equipment.id, 'tipo', selected.tipo || 'ELELT');
      onUpdate(equipment.id, 'categoria', selected.categoria || 'ELELT');
    }
  };

  const groupedDatabase = equipmentDb.reduce((acc, item) => {
    const cat = item.categoria || 'Outros';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {} as Record<string, Partial<Equipment>[]>);

  const handleSaveToDb = () => {
    if (!equipment.nome || !equipment.watts) {
      alert('Dados incompletos.');
      return;
    }
    onAddEquipmentToDb({ ...equipment });
    setIsManualMode(false);
  };

  const watts = Number(equipment.watts || 0);
  const qtd = Number(equipment.quantidade || 1);
  const h = Number(equipment.horas_uso || 0);
  const ip = Number(equipment.ip_in || 1);

  const totalDiaKwh = (watts * qtd * h) / 1000;
  const picoW = watts * qtd * ip;

  return (
    <div className="bg-white p-5 rounded-[24px] border border-slate-100 shadow-sm animate-in fade-in duration-300">
      <div className="flex flex-col gap-4">
        {/* Campo Nome / Seleção */}
        <div className="space-y-1.5">
          <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 px-1">
            Carga
          </label>

          <div className="flex gap-2">
            {isManualMode ? (
              <div className="flex-1 flex gap-2">
                <input
                  className="flex-1 border-2 rounded-xl px-4 py-2.5 text-sm font-bold bg-white border-slate-200 outline-none"
                  value={equipment.nome}
                  onChange={(e) => onUpdate(equipment.id, 'nome', e.target.value)}
                  placeholder="Nome..."
                />

                <button
                  type="button"
                  onClick={handleSaveToDb}
                  className="bg-green-600 text-white p-3 rounded-xl shadow-sm"
                  title="Salvar na base"
                  aria-label="Salvar na base"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => setIsManualMode(false)}
                  className="bg-slate-100 text-slate-400 p-3 rounded-xl"
                  title="Voltar para seleção"
                  aria-label="Voltar para seleção"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => onRemove(equipment.id)}
                  className="text-red-300 hover:text-red-500 p-3 rounded-xl bg-slate-50"
                  title="Remover"
                  aria-label="Remover"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M3 6h18" />
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="flex-1 flex gap-2">
                <select
                  className="flex-1 border-2 rounded-xl px-4 py-2.5 text-sm font-bold bg-white border-slate-200 appearance-none"
                  value={equipment.nome}
                  onChange={handleSelectChange}
                >
                  <option value="">Selecione...</option>

                  {Object.entries(groupedDatabase).map(([catKey, items]) => (
                    <optgroup
                      key={catKey}
                      label={
                        (EQUIPMENT_CATEGORIES as any)?.[catKey]?.label ||
                        (EQUIPMENT_CATEGORIES as any)?.[catKey] ||
                        catKey
                      }
                    >
                      {(items as Partial<Equipment>[]).map(item => (
                        <option key={String(item.nome)} value={String(item.nome)}>
                          {String(item.nome)}
                        </option>
                      ))}
                    </optgroup>
                  ))}

                  <option value="MANUAL">✍️ Editar Manual...</option>
                </select>

                <button
                  type="button"
                  onClick={() => onRemove(equipment.id)}
                  className="text-red-300 hover:text-red-500 p-2.5"
                  title="Remover"
                  aria-label="Remover"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M3 6h18" />
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Linha de Dados Numéricos */}
        <div className="grid grid-cols-4 gap-3">
          <div className="space-y-1">
            <label className="text-[8px] font-black uppercase text-slate-400">Watts</label>
            <input
              type="number"
              className="w-full border-2 rounded-xl px-3 py-2 text-xs font-black border-slate-100"
              value={equipment.watts ?? ''}
              onChange={(e) => onUpdate(equipment.id, 'watts', Number(e.target.value))}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[8px] font-black uppercase text-blue-400">Pico (X)</label>
            <input
              type="number"
              step="0.1"
              className="w-full border-2 rounded-xl px-3 py-2 text-xs font-black border-blue-50 bg-blue-50/20 text-blue-700"
              value={equipment.ip_in ?? 1}
              onChange={(e) => onUpdate(equipment.id, 'ip_in', Number(e.target.value))}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[8px] font-black uppercase text-slate-400">Qtd</label>
            <input
              type="number"
              className="w-full border-2 rounded-xl px-3 py-2 text-xs font-black border-slate-100"
              value={equipment.quantidade ?? 1}
              onChange={(e) => onUpdate(equipment.id, 'quantidade', Number(e.target.value))}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[8px] font-black uppercase text-slate-400">h/dia</label>
            <input
              type="number"
              step="0.5"
              className="w-full border-2 rounded-xl px-3 py-2 text-xs font-black border-slate-100"
              value={equipment.horas_uso ?? 1}
              onChange={(e) => onUpdate(equipment.id, 'horas_uso', Number(e.target.value))}
            />
          </div>
        </div>

        {/* Detalhes de cálculo mini */}
        <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-widest pt-3 border-t border-slate-50 text-slate-400">
          <span>
            Total Dia:{' '}
            <span className="text-blue-600">
              {totalDiaKwh.toFixed(2)} kWh
            </span>
          </span>
          <span>
            Pico:{' '}
            <span className="text-amber-600">
              {picoW.toFixed(0)} W
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default EquipmentItem;
