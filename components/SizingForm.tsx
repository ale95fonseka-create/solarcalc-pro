import React, { useEffect, useMemo, useState } from 'react';
import {
  SimulationInput,
  Inverter,
  Battery,
  PVModule,
  ModoOperacao,
  InstallationType,
  Equipment,
  ChargePreset,
  SavedSimulation
} from '../types';
import EquipmentItem from './EquipmentItem';
import { SCENARIO_PRESETS } from '../constants';

interface Props {
  inverters: Inverter[];
  batteries: Battery[];
  modules: PVModule[];
  presets: ChargePreset[];
  equipmentDb: Partial<Equipment>[];
  onAddEquipmentToDb: (newEq: Partial<Equipment>) => void;
  initialData?: SavedSimulation | null;
  onCancel: () => void;
  onRun: (input: SimulationInput) => void; // ✅ aqui é SALVAR (Step 6)
  loading: boolean;
  onDone: () => void; // ✅ volta pro menu (LIST)
}

type SizingStep = 1 | 2 | 3 | 4 | 5 | 6;

const makeId = () => Math.random().toString(36).slice(2, 11);
const nowLabel = () => new Date().toLocaleString();

// =========================
// A4 print helper styles (inject once)
// =========================
const PRINT_STYLE_ID = 'abf-a4-print-style';
const ensurePrintStyles = () => {
  if (typeof document === 'undefined') return;
  if (document.getElementById(PRINT_STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = PRINT_STYLE_ID;
  style.innerHTML = `
    @page { size: A4; margin: 14mm; }
    @media print {
      .no-print { display: none !important; }
      body { background: #fff !important; }
      .print-a4 {
        width: auto !important;
        margin: 0 !important;
        border: none !important;
        box-shadow: none !important;
      }
      .print-avoid-break { break-inside: avoid; page-break-inside: avoid; }
      .print-small { font-size: 11px !important; }
    }
  `;
  document.head.appendChild(style);
};

// ---------- helpers: rede ----------
type GridNorm = 'MONO_220' | 'BI_127_220' | 'TRI_220' | 'TRI_380' | 'UNKNOWN';
type InvGridNorm = 'INV_MONO_220' | 'INV_BI_127_220' | 'INV_TRI_220' | 'INV_TRI_380' | 'INV_UNKNOWN';

function normInstallType(v: unknown): GridNorm {
  const s = String(v || '').toLowerCase();
  if (s.includes('monof') && s.includes('220')) return 'MONO_220';
  if ((s.includes('bif') || s.includes('bi')) && (s.includes('127') || s.includes('127/220') || s.includes('220/127'))) return 'BI_127_220';
  if (s.includes('trif') && s.includes('380')) return 'TRI_380';
  if (s.includes('trif') && s.includes('220')) return 'TRI_220';

  if (String(v) === 'MONO_220') return 'MONO_220';
  if (String(v) === 'BI_127_220') return 'BI_127_220';
  if (String(v) === 'TRI_220') return 'TRI_220';
  if (String(v) === 'TRI_380') return 'TRI_380';

  return 'UNKNOWN';
}

function normInvGrid(tipoRede: unknown): InvGridNorm {
  const s = String(tipoRede || '').toLowerCase();

  if (s.includes('trif') && s.includes('380')) return 'INV_TRI_380';
  if (s.includes('trif') && s.includes('220')) return 'INV_TRI_220';

  if ((s.includes('bif') || s.includes('split') || s.includes('splitfase') || s.includes('split phase')) && (s.includes('127') || s.includes('127/220') || s.includes('220/127'))) {
    return 'INV_BI_127_220';
  }

  if ((s.includes('mono') || s.includes('monof')) && s.includes('220')) return 'INV_MONO_220';

  return 'INV_UNKNOWN';
}

function gridLabel(g: GridNorm) {
  if (g === 'MONO_220') return 'Monofásica 220V';
  if (g === 'BI_127_220') return 'Bifásica 127/220V';
  if (g === 'TRI_220') return 'Trifásica 220V';
  if (g === 'TRI_380') return 'Trifásica 380V';
  return 'Rede não informada';
}

function invGridLabel(g: InvGridNorm) {
  if (g === 'INV_MONO_220') return 'Inversor Monofásico 220V';
  if (g === 'INV_BI_127_220') return 'Inversor Bifásico 127/220V (Split-phase)';
  if (g === 'INV_TRI_220') return 'Inversor Trifásico 220V';
  if (g === 'INV_TRI_380') return 'Inversor Trifásico 380V';
  return 'Tipo de rede do inversor não informado';
}

type GridDecision = { allowed: boolean; warn: boolean; message: string };

function getGridDecision(installType: unknown, inverterTipoRede: unknown): GridDecision {
  const grid = normInstallType(installType);
  const inv = normInvGrid(inverterTipoRede);

  const isMonoOrBi = grid === 'MONO_220' || grid === 'BI_127_220';
  const isInvTri = inv === 'INV_TRI_220' || inv === 'INV_TRI_380';

  if (isMonoOrBi && isInvTri) {
    return {
      allowed: false,
      warn: true,
      message:
        'Rede do local é MONO/BIFÁSICA. Inversor TRIFÁSICO não é permitido. Para usar este inversor, será necessário trocar o padrão de entrada para TRIFÁSICO.'
    };
  }

  if (grid === 'MONO_220') {
    if (inv === 'INV_MONO_220' || inv === 'INV_BI_127_220') return { allowed: true, warn: false, message: '' };
    return { allowed: false, warn: true, message: `Rede do local: ${gridLabel(grid)}. ${invGridLabel(inv)} não é compatível com esta rede.` };
  }

  if (grid === 'BI_127_220') {
    if (inv === 'INV_BI_127_220') return { allowed: true, warn: false, message: '' };
    if (inv === 'INV_MONO_220') {
      return {
        allowed: true,
        warn: true,
        message: 'Rede do local é 127/220V. Inversor monofásico 220V pode ser usado, mas para atender cargas 127V será necessário adicionar transformador 220/127V.'
      };
    }
    return { allowed: false, warn: true, message: `Rede do local: ${gridLabel(grid)}. ${invGridLabel(inv)} não é compatível com esta rede.` };
  }

  if (grid === 'TRI_220') {
    if (inv === 'INV_TRI_220') return { allowed: true, warn: false, message: '' };
    if (inv === 'INV_TRI_380') {
      return {
        allowed: true,
        warn: true,
        message: 'Rede do local é TRIFÁSICA 220V. Inversor TRIFÁSICO 380V pode ser usado com transformador 380/220V para acoplamento entre inversor e rede.'
      };
    }
    if (inv === 'INV_MONO_220' || inv === 'INV_BI_127_220') {
      return {
        allowed: true,
        warn: true,
        message:
          'Rede do local é TRIFÁSICA. Inversor MONO/BIFÁSICO é permitido, mas uma ou mais fases podem não ser alimentadas pela saída EPS. ' +
          'Além disso, inversores mono/bifásicos não simulam rede trifásica: cargas trifásicas não poderão ser acionadas.'
      };
    }
    return { allowed: true, warn: true, message: 'Atenção: compatibilidade de rede não definida para este inversor.' };
  }

  if (grid === 'TRI_380') {
    if (inv === 'INV_TRI_380') return { allowed: true, warn: false, message: '' };
    if (inv === 'INV_TRI_220') {
      return {
        allowed: true,
        warn: true,
        message: 'Rede do local é TRIFÁSICA 380V. Inversor TRIFÁSICO 220V pode ser usado com transformador 380/220V para acoplamento entre inversor e rede.'
      };
    }
    if (inv === 'INV_MONO_220' || inv === 'INV_BI_127_220') {
      return {
        allowed: true,
        warn: true,
        message:
          'Rede do local é TRIFÁSICA. Inversor MONO/BIFÁSICO é permitido, mas uma ou mais fases podem não ser alimentadas pela saída EPS. ' +
          'Além disso, inversores mono/bifásicos não simulam rede trifásica: cargas trifásicas não poderão ser acionadas.'
      };
    }
    return { allowed: true, warn: true, message: 'Atenção: compatibilidade de rede não definida para este inversor.' };
  }

  return {
    allowed: true,
    warn: true,
    message: 'Tipo de rede do local não informado. Selecione o tipo de rede no Step 1 para validar compatibilidade.'
  };
}

type ValidationItem = {
  id: string;
  title: string;
  ok: boolean;
  severity: 'BLOCK' | 'WARN';
  message: string;
  currentLabel?: string;
  targetLabel?: string;
  gapLabel?: string;
};

const fmt = (n: number, d = 2) => (Number.isFinite(n) ? n.toFixed(d) : '0.00');

const SizingForm: React.FC<Props> = ({
  inverters,
  batteries,
  modules,
  presets,
  equipmentDb,
  onAddEquipmentToDb,
  initialData,
  onCancel,
  onRun,
  onDone,
  loading
}) => {
  const [currentStep, setCurrentStep] = useState<SizingStep>(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [presetCategory, setPresetCategory] = useState<'RESIDENCIAL' | 'COMERCIAL' | 'RURAL' | 'USER'>('RESIDENCIAL');

  const [input, setInput] = useState<SimulationInput>(() => ({
    id: makeId(),
    nome_cliente: '',
    data: nowLabel(),
    consumo_mensal: 0,
    hsp_local: 3.8,
    tipo_instalacao: InstallationType.BI_127_220,
    autonomia_horas: 4,
    modo_operacao: ModoOperacao.SELF_USE,
    equipamentos_criticos: [],
    modo_selecao: 'MANUAL',
    inversores_lista: [],
    inversor_id: inverters[0]?.id || '',
    bateria_id: batteries[0]?.id || '',
    modulo_id: modules[0]?.id || '',
    num_baterias: 1,
    num_modulos: 0,
    num_inversores: 0
  }));

  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    if (initialData) {
      setInput(prev => ({ ...prev, ...(initialData as any) }));
      setCurrentStep((initialData as any).resultado ? 6 : 1);
    }
    setIsHydrating(false);
  }, [initialData]);

  // 2) Auto-sugestão de módulos (SÓ para projeto novo, Step 1)
  useEffect(() => {
    if (currentStep !== 1) return;
    if (isHydrating) return;
    if (initialData) return;

    const hsp = Number((input as any).hsp_local || 3.8);
    const mod = modules.find(m => (m as any).id === (input as any).modulo_id) || modules[0];
    if (!mod || !(mod as any).potencia_wp) return;

    const energiaAlvoKWhDia = Number((input as any).consumo_mensal || 0) / 30;
    const kwpNec = energiaAlvoKWhDia / Math.max(0.1, hsp);
    const nModSugerido = Math.max(1, Math.ceil((kwpNec * 1000) / Math.max(1, Number((mod as any).potencia_wp || 0))));

    setInput(prev => ({ ...(prev as any), num_modulos: nModSugerido } as any));
  }, [currentStep, isHydrating, initialData, input, modules]);

  // stats das cargas e FV
  const stats = useMemo(() => {
    let pNominalW = 0;
    let pPicoTotalW = 0;
    let consumoDiarioWh = 0;

    (input as any).equipamentos_criticos?.forEach((e: any) => {
      const q = Number(e?.quantidade || 0);
      const w = Number(e?.watts || 0);
      const fd = Number(e?.fd || 1);
      const ip = Number(e?.ip_in || 1);
      const h = Number(e?.horas_uso || 0);

      pNominalW += w * q * fd;
      pPicoTotalW += w * q * ip;
      consumoDiarioWh += w * q * h;
    });

    const mod = modules.find(m => (m as any).id === (input as any).modulo_id) || modules[0];
    const kwpReal = mod ? ((Number((input as any).num_modulos || 0) * Number((mod as any).potencia_wp || 0)) / 1000) : 0;

    const genMes = kwpReal * Number((input as any).hsp_local || 0) * 30;

    return {
      pNominalKW: pNominalW / 1000,
      pPicoTotalKW: pPicoTotalW / 1000,
      consumoDiarioKWh: consumoDiarioWh / 1000,
      kwpReal,
      nMod: Number((input as any).num_modulos || 0),
      genMes
    };
  }, [input, modules]);

  // stats de hardware selecionado (inversores + baterias)
  const hardwareStats = useMemo(() => {
    let epsMaxKW = 0;
    let epsPicoKW = 0;
    let totalPvMaxKWp = 0;

    ((input as any).inversores_lista || []).forEach((item: any) => {
      const inv = inverters.find(i => String((i as any).id) === String(item?.inversor_id));
      if (!inv) return;

      const qtd = Number(item?.quantidade || 0);
      epsMaxKW += Number((inv as any).potencia_eps_max_kw || 0) * qtd;
      epsPicoKW += Number((inv as any).potencia_eps_pico_kw || 0) * qtd;

      const pvMax = Number((inv as any).potencia_pv_max_kwp || 0) || (Number((inv as any).potencia_nominal_kw || 0) * 1.5);
      totalPvMaxKWp += pvMax * qtd;
    });

    const bat = batteries.find(b => String((b as any).id) === String((input as any).bateria_id)) || batteries[0];
    const nBat = Math.max(1, Number((input as any).num_baterias || 1));
    const capUn = Number((bat as any)?.capacidade_kwh || 0);
    const capTotalKWh = nBat * capUn;

    const capUtilKWh = capTotalKWh * 0.9;
    const pBatContKW = capTotalKWh * 0.5;
    const pBatPicoKW = capTotalKWh * 1;

    return {
      epsMaxKW,
      epsPicoKW,
      totalPvMaxKWp,
      capTotalKWh,
      capUtilKWh,
      pBatContKW,
      pBatPicoKW,
      nBat,
      bat
    };
  }, [input, inverters, batteries]);

  // ===== validações consolidadas (Step 5 e Step 6 usam a mesma fonte) =====
  const validations = useMemo<ValidationItem[]>(() => {
    const items: ValidationItem[] = [];

    const fvInstalada = Number(stats.kwpReal || 0); // kWp
    const pvMax = Number(hardwareStats.totalPvMaxKWp || 0); // kWp
    const cargaNominalKW = Number(stats.pNominalKW || 0); // kW
    const cargaPicoKW = Number(stats.pPicoTotalKW || 0); // kW
    const epsContKW = Number(hardwareStats.epsMaxKW || 0); // kW
    const epsPicoKW = Number(hardwareStats.epsPicoKW || 0); // kW

    const okPv = pvMax >= fvInstalada;
    const okCont = epsContKW >= cargaNominalKW;
    const okPico = epsPicoKW >= cargaPicoKW;

    items.push({
      id: 'PV_VS_INV_PV_MAX',
      title: 'Potência FV instalada vs limite PV (inversores)',
      ok: okPv,
      severity: 'BLOCK',
      message: okPv ? 'OK. Potência FV dentro do limite total de PV dos inversores selecionados.' : 'FV instalada acima do limite total de PV dos inversores. Ajuste número de inversores ou reduza módulos.',
      currentLabel: `FV: ${fmt(fvInstalada, 2)} kWp`,
      targetLabel: `Limite: ${fmt(pvMax, 2)} kWp`,
      gapLabel: okPv ? undefined : `GAP: ${fmt(Math.max(0, fvInstalada - pvMax), 2)} kWp`
    });

    items.push({
      id: 'EPS_CONT_VS_LOAD_CONT',
      title: 'EPS contínua (inversores) vs carga contínua (FD aplicado)',
      ok: okCont,
      severity: 'BLOCK',
      message: okCont ? 'OK. EPS contínua atende a potência contínua das cargas críticas.' : 'EPS contínua insuficiente para a carga contínua. Aumente EPS (mais/maior inversor) ou reduza carga simultânea.',
      currentLabel: `Carga: ${fmt(cargaNominalKW, 2)} kW`,
      targetLabel: `EPS: ${fmt(epsContKW, 2)} kW`,
      gapLabel: okCont ? undefined : `GAP: ${fmt(Math.max(0, cargaNominalKW - epsContKW), 2)} kW`
    });

    items.push({
      id: 'EPS_PICO_VS_LOAD_PICO',
      title: 'EPS pico (inversores) vs pico de carga (IP/In aplicado)',
      ok: okPico,
      severity: 'BLOCK',
      message: okPico ? 'OK. EPS pico atende o surto/pico máximo das cargas críticas.' : 'EPS pico não atende o surto. Motores podem falhar na partida. Aumente EPS pico, adote soft-starter/VFD ou segregue circuitos.',
      currentLabel: `Pico carga: ${fmt(cargaPicoKW, 2)} kW`,
      targetLabel: `EPS pico: ${fmt(epsPicoKW, 2)} kW`,
      gapLabel: okPico ? undefined : `GAP: ${fmt(Math.max(0, cargaPicoKW - epsPicoKW), 2)} kW`
    });

    // bateria energia vs consumo diário (WARN por enquanto)
    const okEnergia = Number(hardwareStats.capUtilKWh || 0) >= Number(stats.consumoDiarioKWh || 0);
    items.push({
      id: 'BAT_ENERGY_VS_DAILY',
      title: 'Energia útil do banco vs consumo diário (kWh/dia)',
      ok: okEnergia,
      severity: 'WARN',
      message: okEnergia ? 'OK. Energia útil do banco cobre o consumo diário estimado das cargas.' : 'Energia útil do banco pode não sustentar o consumo diário. Ajuste quantidade/capacidade do banco ou reduza consumo/horas.',
      currentLabel: `Consumo: ${fmt(Number(stats.consumoDiarioKWh || 0), 2)} kWh/dia`,
      targetLabel: `Útil: ${fmt(Number(hardwareStats.capUtilKWh || 0), 2)} kWh`,
      gapLabel: okEnergia ? undefined : `GAP: ${fmt(Math.max(0, Number(stats.consumoDiarioKWh || 0) - Number(hardwareStats.capUtilKWh || 0)), 2)} kWh`
    });

    // bateria pico vs pico carga (WARN)
    const okBatPico = Number(hardwareStats.pBatPicoKW || 0) >= Number(stats.pPicoTotalKW || 0);
    items.push({
      id: 'BAT_PICO_VS_LOAD_PICO',
      title: 'Potência de pico do banco (estimada) vs pico de carga',
      ok: okBatPico,
      severity: 'WARN',
      message: okBatPico ? 'OK. Pico do banco (estimado) atende o pico de carga.' : 'Pico do banco pode não atender surtos. Reavaliar C-rate/fabricante, aumentar banco ou reduzir picos.',
      currentLabel: `Pico carga: ${fmt(Number(stats.pPicoTotalKW || 0), 2)} kW`,
      targetLabel: `Pico banco: ${fmt(Number(hardwareStats.pBatPicoKW || 0), 2)} kW`,
      gapLabel: okBatPico ? undefined : `GAP: ${fmt(Math.max(0, Number(stats.pPicoTotalKW || 0) - Number(hardwareStats.pBatPicoKW || 0)), 2)} kW`
    });

    // compatibilidade rede por inversor (BLOCK se houver item bloqueado)
    const gridBlocks: string[] = [];
    const gridWarns: string[] = [];

    ((input as any).inversores_lista || []).forEach((it: any) => {
      const inv = inverters.find(i => String((i as any).id) === String(it?.inversor_id));
      if (!inv) return;
      const decision = getGridDecision((input as any).tipo_instalacao, (inv as any).tipo_rede);
      if (!decision.allowed) gridBlocks.push(`${String((inv as any).modelo || 'Inversor')}: ${decision.message}`);
      else if (decision.warn && decision.message) gridWarns.push(`${String((inv as any).modelo || 'Inversor')}: ${decision.message}`);
    });

    items.push({
      id: 'GRID_COMPAT',
      title: 'Compatibilidade de rede (entrada do local vs tipo de rede do inversor)',
      ok: gridBlocks.length === 0,
      severity: 'BLOCK',
      message:
        gridBlocks.length === 0
          ? (gridWarns.length ? `OK com ressalvas: ${gridWarns.join(' | ')}` : 'OK. Sem conflitos de rede detectados.')
          : `Conflito de rede: ${gridBlocks.join(' | ')}`,
    });

    return items;
  }, [input, inverters, stats, hardwareStats]);

  const approved = useMemo(() => {
    const blocks = validations.filter(v => v.severity === 'BLOCK');
    return blocks.every(v => v.ok);
  }, [validations]);

  // ---------- ProgressBar ----------
  type PBMode = 'LOW_IS_BAD' | 'HIGH_IS_BAD';
  const ProgressBar = ({
    label,
    current,
    target,
    colorClass = 'bg-blue-600',
    unit = 'kW',
    mode = 'LOW_IS_BAD' as PBMode
  }: {
    label: string;
    current: number;
    target: number;
    colorClass?: string;
    unit?: string;
    mode?: PBMode;
  }) => {
    const safeTarget = Math.max(0.000001, Number(target || 0));
    const safeCurrent = Number(current || 0);

    const ratio = safeCurrent / safeTarget;
    const percentage = Math.min(100, ratio * 100);

    const isBad = mode === 'LOW_IS_BAD' ? safeCurrent < safeTarget : safeCurrent > safeTarget;
    const barColor = isBad ? 'bg-red-500' : ratio >= 1 ? 'bg-green-500' : colorClass;

    return (
      <div className="space-y-2">
        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
          <span>{label}</span>
          <span className={isBad ? 'text-red-200' : 'text-slate-200'}>
            {safeCurrent.toFixed(1)}
            {unit} / {safeTarget.toFixed(1)}
            {unit}
          </span>
        </div>
        <div className="h-2.5 bg-slate-800/40 rounded-full overflow-hidden border border-slate-700/40">
          <div className={`h-full transition-all duration-700 ${barColor}`} style={{ width: `${percentage}%` }} />
        </div>
      </div>
    );
  };

  // ---------- Step 3 helpers ----------
  const handleSelectInverter = (inv: Inverter) => {
    setInput(prev => ({
      ...(prev as any),
      inversores_lista: [...(((prev as any).inversores_lista || []) as any[]), { inversor_id: (inv as any).id, quantidade: 1 }]
    } as any));
  };

  const changeInvQty = (invId: string, delta: number) => {
    setInput(prev => ({
      ...(prev as any),
      inversores_lista: (((prev as any).inversores_lista || []) as any[])
        .map(i =>
          String(i?.inversor_id) === String(invId) ? ({ ...(i as any), quantidade: Math.max(0, Number(i?.quantidade || 0) + delta) } as any) : i
        )
        .filter(i => Number(i?.quantidade || 0) > 0)
    } as any));
  };

  // =========================
  // Step 1
  // =========================
  const renderStep1 = () => {
    const mod = modules.find(m => String((m as any).id) === String((input as any).modulo_id)) || modules[0];

    return (
      <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Identificação do Projeto</label>
              <input
                className="w-full border-2 p-4 rounded-2xl font-black text-slate-800 outline-none focus:border-blue-500 transition-all bg-slate-50/50 shadow-sm"
                value={(input as any).nome_cliente}
                onChange={e => setInput(p => ({ ...(p as any), nome_cliente: e.target.value } as any))}
                placeholder="Ex: Residência Granja Viana"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Hardware: Módulo Fotovoltaico</label>
              <select
                className="w-full border-2 p-4 rounded-2xl font-black text-slate-800 outline-none bg-blue-50 border-blue-100 shadow-sm appearance-none"
                value={(input as any).modulo_id}
                onChange={e => setInput(p => ({ ...(p as any), modulo_id: e.target.value } as any))}
              >
                {modules.map(m => (
                  <option key={String((m as any).id)} value={String((m as any).id)}>
                    {String((m as any).fabricante || '')} {String((m as any).modelo || '')} ({Number((m as any).potencia_wp || 0)}Wp)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Rede elétrica do local</label>
              <select
                className="w-full border-2 p-4 rounded-2xl font-black text-slate-800 outline-none bg-white border-slate-100 shadow-sm appearance-none"
                value={(input as any).tipo_instalacao as any}
                onChange={e => setInput(p => ({ ...(p as any), tipo_instalacao: e.target.value as any } as any))}
              >
                {Object.values(InstallationType).map(t => (
                  <option key={String(t)} value={t as any}>
                    {String(t)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Consumo (kWh/mês)</label>
                <input
                  type="number"
                  className="w-full border-2 p-4 rounded-2xl font-black text-slate-800 outline-none focus:border-blue-500 transition-all bg-slate-50/50"
                  value={Number((input as any).consumo_mensal || 0)}
                  onChange={e => setInput(p => ({ ...(p as any), consumo_mensal: Number(e.target.value) } as any))}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">HSP Local</label>
                <input
                  type="number"
                  step="0.1"
                  className="w-full border-2 p-4 rounded-2xl font-black text-slate-800 outline-none focus:border-blue-500 transition-all bg-slate-50/50"
                  value={Number((input as any).hsp_local || 0)}
                  onChange={e => setInput(p => ({ ...(p as any), hsp_local: Number(e.target.value) } as any))}
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 rounded-[32px] p-6 text-white shadow-xl flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full -mr-12 -mt-12" />
            <h4 className="text-[9px] font-black text-blue-400 uppercase tracking-[0.3em] mb-6 relative z-10">Dimensionamento PV em Tempo Real</h4>

            <div className="grid grid-cols-2 md:grid-cols-1 gap-6 relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M3 9h18" />
                    <path d="M3 15h18" />
                  </svg>
                </div>
                <div>
                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Potência Instalada</p>
                  <p className="text-xl font-black text-white">
                    {fmt(Number(stats.kwpReal || 0), 2)} <span className="text-xs text-blue-400">kWp</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                  <span className="text-sm font-black">#</span>
                </div>
                <div>
                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Placas {Number((mod as any)?.potencia_wp || 0)}W</p>
                  <p className="text-xl font-black text-white">
                    {Number(stats.nMod || 0)} <span className="text-xs text-slate-400">Un</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800 text-[8px] font-bold text-slate-500 uppercase tracking-widest">
              Geração teórica média: {fmt(Number(stats.genMes || 0), 0)} kWh/mês
            </div>
          </div>
        </div>
      </div>
    );
  };

// =========================
// Step 2
// =========================

// Troque o state acima para incluir USER (em vez de CUSTOM)
// const [presetCategory, setPresetCategory] = useState<'RESIDENCIAL' | 'COMERCIAL' | 'RURAL' | 'USER'>('RESIDENCIAL');

const renderStep2 = () => {
  // ---- helpers ----
  const slug = (s: string) =>
    (s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

  const cloneToCriticos = (items: Partial<Equipment>[]) => {
    const cloned = (items || []).map((p: any) => ({
      id: makeId(),
      nome: String(p?.nome || ''),
      watts: Number(p?.watts || 0),
      ip_in: Number(p?.ip_in ?? 1),
      fp: Number(p?.fp ?? 1),
      fd: Number(p?.fd ?? 1),
      quantidade: Number(p?.quantidade ?? 1),
      horas_uso: Number(p?.horas_uso ?? 1),
      tipo: String(p?.tipo || p?.categoria || 'ELELT'),
      categoria: String(p?.categoria || p?.tipo || 'ELELT'),
    }));

    setInput(prev => ({
      ...(prev as any),
      equipamentos_criticos: [
        ...(((prev as any).equipamentos_criticos || []) as any[]),
        ...cloned,
      ],
    } as any));
  };

  const removeCritico = (id: string) =>
    setInput(prev => ({
      ...(prev as any),
      equipamentos_criticos: (((prev as any).equipamentos_criticos || []) as any[]).filter(
        item => String(item?.id) !== String(id)
      ),
    } as any));

  const updateCritico = (id: string, f: keyof Equipment, v: any) =>
    setInput(prev => ({
      ...(prev as any),
      equipamentos_criticos: (((prev as any).equipamentos_criticos || []) as any[]).map(item =>
        String(item?.id) === String(id) ? ({ ...(item as any), [f]: v } as any) : item
      ),
    } as any));

  const addManual = () =>
    setInput(prev => ({
      ...(prev as any),
      equipamentos_criticos: [
        ...(((prev as any).equipamentos_criticos || []) as any[]),
        {
          id: makeId(),
          nome: 'Nova Carga',
          watts: 100,
          ip_in: 1,
          fp: 1,
          fd: 1,
          quantidade: 1,
          horas_uso: 1,
          tipo: 'ELELT',
          categoria: 'ELELT',
        },
      ],
    } as any));

  // ---- catálogo unificado: engenharia + presets do usuário ----
  const userCatalog: Record<string, Partial<Equipment>[]> = {};
  const userLabelByKey: Record<string, string> = {};

  (presets || []).forEach((p: any) => {
    const key = `USER_${slug(p?.nome) || String(p?.id || makeId())}`;
    userCatalog[key] = (p?.equipamentos || []).map((e: any) => ({ ...e }));
    userLabelByKey[key] = String(p?.nome || 'Preset Usuário');
  });

  const CATALOG: Record<string, Partial<Equipment>[]> = {
    ...(SCENARIO_PRESETS as any),
    ...userCatalog,
  };

  const presetKeys = Object.keys(CATALOG).filter(k => {
    if (presetCategory === 'USER') return k.startsWith('USER_');
    return k.startsWith(`${presetCategory}_`);
  });

  const labelForKey = (key: string) => {
    if (key.startsWith('USER_')) return userLabelByKey[key] || 'Preset Usuário';
    return key.replace(`${presetCategory}_`, '').replace(/_/g, ' ');
  };

  // ---- UI ----
  return (
    <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
      {/* Presets */}
      <div className="bg-slate-900 p-8 rounded-[40px] border border-slate-800">
        <div className="flex justify-between items-center mb-6">
          <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest">
            Presets de Cargas
          </h4>

          <div className="flex gap-2">
            {(['RESIDENCIAL', 'COMERCIAL', 'RURAL', 'USER'] as const).map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setPresetCategory(cat)}
                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                  presetCategory === cat ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-white'
                }`}
              >
                {cat === 'USER' ? 'MEUS PRESETS' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {presetKeys.length === 0 ? (
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
              Nenhum preset encontrado.
            </div>
          ) : (
            presetKeys.map(key => (
              <button
                key={key}
                type="button"
                onClick={() => cloneToCriticos(CATALOG[key] || [])}
                className="bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-[10px] font-black text-slate-300 uppercase hover:bg-slate-700 transition-all"
              >
                + {labelForKey(key)}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Resumo */}
      <div className="space-y-4">
        <div className="flex flex-col border-b pb-4">
          <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3">
            Consumo Total das Cargas
          </h3>

          <div className="grid grid-cols-3 gap-4 ml-1">
            <div>
              <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-tight mb-1">
                Diário
              </h4>
              <p className="text-base font-black text-slate-800 whitespace-nowrap">
                {fmt(Number(stats.consumoDiarioKWh || 0), 2)}{' '}
                <span className="text-[10px] font-medium opacity-70">kWh</span>
              </p>
            </div>

            <div>
              <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-tight mb-1">
                Nominal
              </h4>
              <p className="text-base font-black text-slate-800 whitespace-nowrap">
                {fmt(Number(stats.pNominalKW || 0), 2)}{' '}
                <span className="text-[10px] font-medium opacity-70">kW</span>
              </p>
            </div>

            <div>
              <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-tight mb-1">
                Pico
              </h4>
              <p className="text-base font-black text-slate-800 whitespace-nowrap">
                {fmt(Number(stats.pPicoTotalKW || 0), 2)}{' '}
                <span className="text-[10px] font-medium opacity-70">kW</span>
              </p>
            </div>
          </div>
        </div>

        {/* Lista de cargas */}
        <div className="space-y-3">
          {(((input as any).equipamentos_criticos || []) as any[]).map(e => (
            <EquipmentItem
              key={String(e?.id)}
              equipment={e}
              equipmentDb={equipmentDb}
              onAddEquipmentToDb={onAddEquipmentToDb}
              onRemove={removeCritico}
              onUpdate={updateCritico}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={addManual}
          className="w-full py-6 border-2 border-dashed border-slate-200 rounded-[24px] text-slate-400 font-black text-xs uppercase hover:border-blue-500 hover:text-blue-500 transition-all"
        >
          + Adicionar Carga Manual
        </button>
      </div>
    </div>
  );
};

  // =========================
  // Step 3
  // =========================
  const renderStep3 = () => {
    return (
      <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
        <div className="bg-slate-900 text-white p-6 rounded-[32px] shadow-xl space-y-4">
          <h4 className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Compatibilidade entre Geração FV e Inversores</h4>

          <ProgressBar
            label="Potência FV Instalada vs Limite dos Inversores"
            current={Number(hardwareStats.totalPvMaxKWp || 0)}
            target={Number(stats.kwpReal || 0)}
            colorClass="bg-green-500"
            unit="kWp"
            mode="LOW_IS_BAD"
          />

          <ProgressBar
            label="Potência Contínua EPS (Inversor) vs Carga Contínua"
            current={Number(hardwareStats.epsMaxKW || 0)}
            target={Number(stats.pNominalKW || 0)}
            colorClass="bg-blue-500"
            unit="kW"
            mode="LOW_IS_BAD"
          />

          <ProgressBar
            label="Potência de Pico EPS (Inversor) vs Carga em Pico"
            current={Number(hardwareStats.epsPicoKW || 0)}
            target={Number(stats.pPicoTotalKW || 0)}
            colorClass="bg-amber-500"
            unit="kW"
            mode="LOW_IS_BAD"
          />

          {validations
            .filter(v => v.id === 'EPS_PICO_VS_LOAD_PICO' && !v.ok)
            .map(v => (
              <div key={v.id} className="text-[9px] font-bold text-amber-200 bg-amber-500/10 border border-amber-400/20 rounded-2xl p-4">
                ⚠ {v.message} {v.gapLabel ? `(${v.gapLabel})` : ''}
              </div>
            ))}

          {validations
            .filter(v => v.id === 'PV_VS_INV_PV_MAX' && !v.ok)
            .map(v => (
              <div key={v.id} className="text-[9px] font-bold text-red-200 bg-red-500/10 border border-red-400/20 rounded-2xl p-4">
                ⛔ {v.message} {v.gapLabel ? `(${v.gapLabel})` : ''}
              </div>
            ))}
        </div>

        <div className="space-y-4">
          <input
            className="w-full bg-white border-2 border-slate-100 p-4 rounded-2xl font-black text-slate-800 outline-none focus:border-blue-500 shadow-sm"
            placeholder="Buscar inversor..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />

          <div className="grid grid-cols-1 gap-4">
            {inverters
              .filter(i => String((i as any).modelo || '').toLowerCase().includes(searchTerm.toLowerCase()))
              .map(inv => {
                const selected = (((input as any).inversores_lista || []) as any[]).find(i => String(i?.inversor_id) === String((inv as any).id));

                const decision = getGridDecision((input as any).tipo_instalacao, (inv as any).tipo_rede);
                const isBlocked = !decision.allowed;
                const showWarn = decision.warn && !!decision.message;

                return (
                  <div
                    key={String((inv as any).id)}
                    className={`p-6 rounded-[32px] border-2 transition-all ${
                      selected ? 'border-blue-500 bg-blue-50/10' : 'border-slate-100 bg-white'
                    } ${isBlocked ? 'opacity-90' : ''}`}
                  >
                    <div className="flex justify-between items-center mb-4 gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-[8px] font-black text-blue-600 uppercase tracking-widest">{String((inv as any).fabricante || '')}</p>

                          {isBlocked && (
                            <span className="text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-lg bg-red-100 text-red-700 border border-red-200">
                              Bloqueado
                            </span>
                          )}

                          {!isBlocked && showWarn && (
                            <span className="text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-lg bg-amber-100 text-amber-700 border border-amber-200">
                              Aviso
                            </span>
                          )}
                        </div>

                        <h5 className="text-base font-black text-slate-800 uppercase truncate max-w-[220px]">{String((inv as any).modelo || '')}</h5>

                        {showWarn && <p className={`text-[9px] font-bold mt-2 ${isBlocked ? 'text-red-600' : 'text-amber-700'}`}>{decision.message}</p>}
                      </div>

                      {selected ? (
                        <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-blue-100 shrink-0">
                          <button
                            type="button"
                            onClick={() => changeInvQty(String((inv as any).id), -1)}
                            className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center font-black"
                          >
                            -
                          </button>

                          <span className="font-black text-sm w-6 text-center">{Number(selected?.quantidade || 0)}</span>

                          <button
                            type="button"
                            onClick={() => changeInvQty(String((inv as any).id), +1)}
                            className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center font-black"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isBlocked}
                          onClick={() => {
                            if (isBlocked) return;
                            if (showWarn) window.alert(decision.message);
                            handleSelectInverter(inv as any);
                          }}
                          className={`px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest shrink-0 transition-all ${
                            isBlocked
                              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                              : showWarn
                              ? 'bg-amber-600 text-white hover:bg-amber-700'
                              : 'bg-slate-900 text-white hover:bg-blue-600'
                          }`}
                        >
                          {isBlocked ? 'Indisponível' : showWarn ? 'Selecionar (c/ aviso)' : 'Selecionar'}
                        </button>
                      )}
                    </div>

                    <div className="flex gap-4 text-[9px] font-bold text-slate-400 uppercase flex-wrap">
                      <p>Max PV: {Number((inv as any).potencia_pv_max_kwp || 0).toFixed(1)} kWp</p>
                      <p>{String((inv as any).tipo_rede || '')}</p>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    );
  };

  // =========================
  // Step 4
  // =========================
  const renderStep4 = () => {
    const faltaEnergia = Number(hardwareStats.capUtilKWh || 0) < Number(stats.consumoDiarioKWh || 0);
    const faltaPico = Number(hardwareStats.pBatPicoKW || 0) < Number(stats.pPicoTotalKW || 0);

    return (
      <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
        <div className="bg-slate-900 text-white p-6 rounded-[32px] shadow-xl space-y-4">
          <h4 className="text-[9px] font-black text-amber-400 uppercase tracking-widest">Autonomia e Potência em Modo Off-Grid</h4>

          <ProgressBar
            label="Energia útil da bateria vs Consumo diário"
            current={Number(hardwareStats.capUtilKWh || 0)}
            target={Number(stats.consumoDiarioKWh || 0)}
            colorClass="bg-amber-500"
            unit="kWh"
            mode="LOW_IS_BAD"
          />

          <ProgressBar
            label="Potência de pico da bateria vs Pico da carga (off-grid)"
            current={Number(hardwareStats.pBatPicoKW || 0)}
            target={Number(stats.pPicoTotalKW || 0)}
            colorClass="bg-amber-500"
            unit="kW"
            mode="LOW_IS_BAD"
          />

          {faltaEnergia && (
            <div className="text-[9px] font-bold text-amber-200 bg-amber-500/10 border border-amber-400/20 rounded-2xl p-4">
              ⚠ Energia útil do banco pode não sustentar o consumo diário. Ajuste quantidade/capacidade das baterias.
            </div>
          )}

          {faltaPico && (
            <div className="text-[9px] font-bold text-amber-200 bg-amber-500/10 border border-amber-400/20 rounded-2xl p-4">
              ⚠ Pico do banco pode não atender surtos de partida no off-grid. Pode ser necessário aumentar o banco ou revisar cargas.
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Banco de baterias</label>

            <select
              className="w-full border-2 border-slate-100 p-4 rounded-2xl font-black text-slate-800 bg-white"
              value={String((input as any).bateria_id || '')}
              onChange={e => setInput(p => ({ ...(p as any), bateria_id: e.target.value } as any))}
            >
              {batteries.map(b => (
                <option key={String((b as any).id)} value={String((b as any).id)}>
                  {String((b as any).modelo || '')} — {Number((b as any).capacidade_kwh || 0).toFixed(2)} kWh
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Quantidade de baterias</label>

            <input
              type="number"
              min={1}
              className="w-full border-2 border-slate-100 p-4 rounded-2xl font-black text-slate-800"
              value={Number((input as any).num_baterias || 1)}
              onChange={e => setInput(p => ({ ...(p as any), num_baterias: Math.max(1, Number(e.target.value)) } as any))}
            />
          </div>
        </div>
      </div>
    );
  };

  // =========================
  // Step 5 (SEM salvar)
  // =========================
  const renderStep5 = () => {
    const blocksFailed = validations.filter(v => v.severity === 'BLOCK' && !v.ok);
    const warnsFailed = validations.filter(v => v.severity === 'WARN' && !v.ok);

    return (
      <div className="space-y-6 pb-24 animate-in slide-in-from-right-4 duration-300">
        <div className="bg-white border-2 border-slate-900 p-8 rounded-[40px] text-center">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Prévia do relatório • Step 6 é o final (Salvar + PDF)</p>

          <h3 className="mt-2 text-2xl font-black uppercase">{String((input as any).nome_cliente || 'Projeto')}</h3>

          <div className={`mt-4 inline-flex items-center gap-2 px-6 py-2 rounded-xl font-black text-xs uppercase ${approved ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            <span>{approved ? '✅' : '⛔'}</span>
            <span>{approved ? 'APROVADO' : 'REPROVADO'}</span>
          </div>

          <div className="mt-7 text-left max-w-3xl mx-auto space-y-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Validações (com GAP)</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {validations.map(v => (
                <div key={v.id} className={`p-4 rounded-2xl border ${v.ok ? 'border-green-200 bg-green-50/40' : v.severity === 'BLOCK' ? 'border-red-200 bg-red-50/40' : 'border-amber-200 bg-amber-50/40'}`}>
                  <p className="text-[10px] font-black uppercase text-slate-700">{v.title}</p>
                  <p className="mt-1 text-[11px] font-bold text-slate-700">{v.ok ? '✅ OK' : v.severity === 'BLOCK' ? '⛔ FALHA' : '⚠ ATENÇÃO'}</p>
                  <p className="mt-2 text-[10px] font-bold text-slate-600">{v.message}</p>
                  {(v.currentLabel || v.targetLabel) && (
                    <p className="mt-2 text-[10px] font-bold text-slate-500">
                      {v.currentLabel ? <span className="text-slate-800">{v.currentLabel}</span> : null}
                      {v.targetLabel ? <span className="text-slate-500"> • {v.targetLabel}</span> : null}
                    </p>
                  )}
                  {v.gapLabel && <p className="mt-2 text-[10px] font-black text-red-600">{v.gapLabel}</p>}
                </div>
              ))}
            </div>

            {!approved && (blocksFailed.length > 0 || warnsFailed.length > 0) && (
              <div className="mt-4 p-5 rounded-3xl border border-amber-200 bg-amber-50">
                <p className="text-[10px] font-black uppercase tracking-widest text-amber-800">Ajustes recomendados</p>
                <ul className="mt-3 text-[12px] font-bold text-amber-900 list-disc pl-5 space-y-1">
                  {blocksFailed.some(v => v.id === 'PV_VS_INV_PV_MAX') && <li>FV acima do limite: aumente inversores (quantidade) ou reduza módulos.</li>}
                  {blocksFailed.some(v => v.id === 'EPS_CONT_VS_LOAD_CONT') && <li>EPS contínua insuficiente: aumentar EPS (hardware) ou reduzir simultaneidade (cargas).</li>}
                  {blocksFailed.some(v => v.id === 'EPS_PICO_VS_LOAD_PICO') && <li>Pico insuficiente: soft-starter/VFD, segregação de cargas, ou inversor com maior pico.</li>}
                  {blocksFailed.some(v => v.id === 'GRID_COMPAT') && <li>Conflito de rede: ajuste padrão de entrada/rede ou selecione inversor compatível.</li>}
                  {warnsFailed.some(v => v.id === 'BAT_ENERGY_VS_DAILY') && <li>Banco pode não cobrir consumo diário: aumente kWh do banco ou reduza horas/consumo.</li>}
                  {warnsFailed.some(v => v.id === 'BAT_PICO_VS_LOAD_PICO') && <li>Pico do banco pode ser limitante: reavalie C-rate/dados do fabricante e dimensione corretamente.</li>}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="text-center text-[10px] font-black uppercase tracking-widest text-slate-400">
          Avance para o Step 6 para salvar e exportar PDF.
        </div>
      </div>
    );
  };

  // =========================
  // Step 6: RELATÓRIO TÉCNICO A4 + SALVAR + PDF
  // =========================
  const renderStep6 = () => {
    const sim: any = (input as any);

    const invItems: any[] = ((sim?.inversores_lista || []) as any[]).map(it => {
      const inv = inverters.find(i => String((i as any).id) === String(it?.inversor_id));
      return { it, inv };
    });

    const bat = batteries.find(b => String((b as any).id) === String(sim?.bateria_id || '')) || null;
    const mod = modules.find(m => String((m as any).id) === String(sim?.modulo_id || '')) || null;

    const blocksFailed = validations.filter(v => v.severity === 'BLOCK' && !v.ok);
    const warnsFailed = validations.filter(v => v.severity === 'WARN' && !v.ok);

    const parecerBase = approved
      ? 'Projeto APROVADO nas validações mínimas. Recomenda-se revisão final de arranjos elétricos, proteções e limites de EPS conforme manual do fabricante.'
      : 'Projeto REPROVADO nas validações mínimas. Corrigir itens BLOQUEANTES antes de fechar proposta técnica e lista de materiais.';

    const motivoReprovacao = blocksFailed.map(v => `• ${v.title}: ${v.gapLabel ? v.gapLabel + ' — ' : ''}${v.message}`).join('\n');

    const avisosTecnicos = [
      ...warnsFailed.map(v => `• ${v.title}: ${v.gapLabel ? v.gapLabel + ' — ' : ''}${v.message}`),
      ...validations
        .filter(v => v.id === 'GRID_COMPAT' && v.ok && v.message.startsWith('OK com ressalvas'))
        .map(v => `• Rede (ressalvas): ${v.message.replace('OK com ressalvas: ', '')}`)
    ].filter(Boolean);

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
        {/* barra de ações (não imprime) */}
        <div className="no-print flex items-center justify-between gap-3">
          <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Step 6 • Relatório final técnico (A4)</div>

          <div className="flex gap-2">
            <button
              type="button"
              className="px-4 py-3 rounded-xl bg-white border border-slate-200 font-black text-[10px] uppercase tracking-widest text-slate-600 hover:bg-slate-50"
              onClick={() => setCurrentStep(1)}
            >
              Editar projeto
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                // 1) salva (gera sizingResult e grava no localStorage via SimulationMenu)
                onRun(input);

                // 2) volta pro menu de simulações
                onDone();
              }}
              className={`px-4 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg ${
                loading ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {loading ? 'Salvando...' : 'Salvar'}
            </button>


            <button
              type="button"
              className="px-4 py-3 rounded-xl bg-slate-900 text-white font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 shadow-lg"
              onClick={() => {
                ensurePrintStyles();
                window.print();
              }}
            >
              Exportar PDF (A4)
            </button>
          </div>
        </div>

        {/* Documento A4 */}
        <div className="print-a4 bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden">
          {/* Header */}
          <div className="p-8 border-b border-slate-100 print-avoid-break">
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">ABF Engenharia Elétrica • Relatório Técnico de Dimensionamento</p>
                <h1 className="text-2xl md:text-3xl font-black text-slate-900 uppercase tracking-tight mt-2">{String(sim?.nome_cliente || 'Projeto')}</h1>
                <p className="text-[11px] font-bold text-slate-500 mt-1">
                  {String(sim?.data || '')} • ID: {String(sim?.id || '')}
                </p>
              </div>

              <div className={`px-4 py-2 rounded-2xl border text-[10px] font-black uppercase tracking-widest ${approved ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                {approved ? 'APROVADO' : 'REPROVADO'}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">FV instalada</p>
                <p className="text-lg font-black text-slate-800">{fmt(Number(stats.kwpReal || 0), 2)} kWp</p>
                <p className="text-[10px] font-bold text-slate-500">{Number(stats.nMod || 0)} módulos</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Cargas</p>
                <p className="text-lg font-black text-slate-800">{fmt(Number(stats.pNominalKW || 0), 2)} kW</p>
                <p className="text-[10px] font-bold text-slate-500">Pico: {fmt(Number(stats.pPicoTotalKW || 0), 2)} kW</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">EPS total</p>
                <p className="text-lg font-black text-slate-800">{fmt(Number(hardwareStats.epsMaxKW || 0), 2)} kW</p>
                <p className="text-[10px] font-bold text-slate-500">Pico: {fmt(Number(hardwareStats.epsPicoKW || 0), 2)} kW</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Baterias</p>
                <p className="text-lg font-black text-slate-800">{fmt(Number(hardwareStats.capTotalKWh || 0), 1)} kWh</p>
                <p className="text-[10px] font-bold text-slate-500">Útil: {fmt(Number(hardwareStats.capUtilKWh || 0), 1)} kWh</p>
              </div>
            </div>
          </div>

          {/* Corpo */}
          <div className="p-8 space-y-6 print-small">
            {/* 1) Dados de entrada */}
            <div className="p-6 rounded-2xl border border-slate-200 print-avoid-break">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">1) Dados de entrada</p>
              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-[12px] font-bold text-slate-700">
                <div className="space-y-1">
                  <div>Consumo mensal: {Number(sim?.consumo_mensal || 0)} kWh/mês</div>
                  <div>HSP local: {Number(sim?.hsp_local || 0)}</div>
                  <div>Geração teórica: {fmt(Number(stats.genMes || 0), 0)} kWh/mês</div>
                  <div>Rede do local: {String(sim?.tipo_instalacao || '')}</div>
                </div>
                <div className="space-y-1">
                  <div>Autonomia calculada da: {fmt(Number(hardwareStats.capUtilKWh / stats.consumoDiarioKWh )*100,2)} % </div>
                  <div>Modo de operação: {String(sim?.modo_operacao || '')}</div>
                  <div>Consumo diário cargas: {fmt(Number(stats.consumoDiarioKWh || 0), 2)} kWh/dia</div>
                </div>
              </div>
            </div>

            {/* 2) Hardware selecionado */}
            <div className="p-6 rounded-2xl border border-slate-200 print-avoid-break">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">2) Hardware selecionado</p>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Módulo FV</p>
                  <p className="mt-2 text-[12px] font-black text-slate-800">
                    {mod ? `${String((mod as any).fabricante || '')} ${String((mod as any).modelo || '')}` : 'Módulo não encontrado'}
                  </p>
                  <p className="text-[11px] font-bold text-slate-500">{mod ? `${Number((mod as any).potencia_wp || 0)} Wp` : '—'}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Bateria</p>
                  <p className="mt-2 text-[12px] font-black text-slate-800">
                    {bat ? `${String((bat as any).fabricante || '')} ${String((bat as any).modelo || '')}` : 'Bateria não encontrada'}
                  </p>
                  <p className="text-[11px] font-bold text-slate-500">
                    {bat ? `${Number(sim?.num_baterias || 1)} x ${Number((bat as any).capacidade_kwh || 0).toFixed(2)} kWh` : '—'}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Inversores</p>
                  {invItems.length === 0 ? (
                    <p className="mt-2 text-[12px] font-bold text-slate-500">Nenhum inversor selecionado.</p>
                  ) : (
                    <div className="mt-2 space-y-2">
                      {invItems.map((x, idx) => (
                        <div key={idx} className="text-[12px] font-bold text-slate-700">
                          <div className="font-black">{x.inv ? `${String((x.inv as any).fabricante || '')} ${String((x.inv as any).modelo || '')}` : 'Inversor não encontrado'}</div>
                          <div className="text-[11px] text-slate-500">
                            Qtd: {Number(x.it?.quantidade || 0)} • EPS: {x.inv ? `${Number((x.inv as any).potencia_eps_max_kw || 0)} kW / ${Number((x.inv as any).potencia_eps_pico_kw || 0)} kW` : '—'} • PV Max: {x.inv ? `${Number((x.inv as any).potencia_pv_max_kwp || 0)} kWp` : '—'}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 3) Validações técnicas */}
            <div className="p-6 rounded-2xl border border-slate-200 print-avoid-break">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">3) Validações técnicas</p>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                {validations.map(v => (
                  <div
                    key={v.id}
                    className={`p-4 rounded-2xl border ${
                      v.ok ? 'border-green-200 bg-green-50/40' : v.severity === 'BLOCK' ? 'border-red-200 bg-red-50/40' : 'border-amber-200 bg-amber-50/40'
                    }`}
                  >
                    <p className="text-[10px] font-black uppercase text-slate-700">{v.title}</p>
                    <p className="mt-1 text-[11px] font-bold text-slate-700">{v.ok ? '✅ OK' : v.severity === 'BLOCK' ? '⛔ FALHA' : '⚠ ATENÇÃO'}</p>
                    <p className="mt-2 text-[11px] font-bold text-slate-700">{v.message}</p>
                    {(v.currentLabel || v.targetLabel) && (
                      <p className="mt-2 text-[10px] font-bold text-slate-500">
                        {v.currentLabel ? <span className="text-slate-800">{v.currentLabel}</span> : null}
                        {v.targetLabel ? <span className="text-slate-500"> • {v.targetLabel}</span> : null}
                      </p>
                    )}
                    {v.gapLabel && <p className="mt-2 text-[10px] font-black text-red-700">{v.gapLabel}</p>}
                  </div>
                ))}
              </div>
            </div>

            {/* 4) Cargas */}
            <div className="p-6 rounded-2xl border border-slate-200 print-avoid-break">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">4) Cargas críticas (base de cálculo)</p>

              {(((sim?.equipamentos_criticos || []) as any[]).length || 0) === 0 ? (
                <p className="mt-3 text-[12px] font-bold text-slate-500">Nenhuma carga cadastrada.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <th className="py-2 pr-3">Equipamento</th>
                        <th className="py-2 pr-3">W</th>
                        <th className="py-2 pr-3">FD</th>
                        <th className="py-2 pr-3">IP/In</th>
                        <th className="py-2 pr-3">Qtd</th>
                        <th className="py-2 pr-3">h/dia</th>
                        <th className="py-2 pr-3">Wh/dia</th>
                      </tr>
                    </thead>
                    <tbody className="text-[12px] font-bold text-slate-700">
                      {((sim?.equipamentos_criticos || []) as any[]).map((e: any) => {
                        const whDia = Number(e?.watts || 0) * Number(e?.quantidade || 0) * Number(e?.horas_uso || 0);
                        return (
                          <tr key={String(e?.id || e?.nome)} className="border-t border-slate-100">
                            <td className="py-2 pr-3">{String(e?.nome || '')}</td>
                            <td className="py-2 pr-3">{Number(e?.watts || 0)}</td>
                            <td className="py-2 pr-3">{Number(e?.fd || 1)}</td>
                            <td className="py-2 pr-3">{Number(e?.ip_in || 1)}</td>
                            <td className="py-2 pr-3">{Number(e?.quantidade || 0)}</td>
                            <td className="py-2 pr-3">{Number(e?.horas_uso || 0)}</td>
                            <td className="py-2 pr-3">{fmt(whDia, 0)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Carga contínua</p>
                  <p className="text-lg font-black text-slate-800">{fmt(Number(stats.pNominalKW || 0), 2)} kW</p>
                  <p className="text-[10px] font-bold text-slate-500">FD aplicado</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Pico (surto)</p>
                  <p className="text-lg font-black text-slate-800">{fmt(Number(stats.pPicoTotalKW || 0), 2)} kW</p>
                  <p className="text-[10px] font-bold text-slate-500">IP/In aplicado</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Consumo diário</p>
                  <p className="text-lg font-black text-slate-800">{fmt(Number(stats.consumoDiarioKWh || 0), 2)} kWh/dia</p>
                  <p className="text-[10px] font-bold text-slate-500">Somatório Wh/dia</p>
                </div>
              </div>
            </div>

            {/* 5) Parecer e não-conformidades */}
            <div className="p-6 rounded-2xl border border-slate-200 print-avoid-break">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">5) Parecer técnico (ABF)</p>
              <p className="mt-3 text-[12px] font-bold text-slate-800 whitespace-pre-wrap">{parecerBase}</p>

              {!approved && (
                <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-100">
                  <p className="text-[10px] font-black uppercase tracking-widest text-red-700">Não-conformidades (bloqueantes)</p>
                  <p className="mt-2 text-[12px] font-bold text-red-700 whitespace-pre-wrap">{motivoReprovacao || '—'}</p>
                </div>
              )}

              {avisosTecnicos.length > 0 && (
                <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-100">
                  <p className="text-[10px] font-black uppercase tracking-widest text-amber-800">Avisos técnicos (não bloqueantes)</p>
                  <p className="mt-2 text-[12px] font-bold text-amber-900 whitespace-pre-wrap">{avisosTecnicos.join('\n')}</p>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-100 text-[10px] font-bold text-slate-400">
            Documento gerado pelo SolarCalc Pro • ABF Engenharia Elétrica • Uso interno e para proposta técnica ao cliente.
          </div>
        </div>
      </div>
    );
  };

  // =========================
  // Header steps
  // =========================
  const handleNext = () => setCurrentStep(s => (Math.min(6, (s + 1) as SizingStep) as SizingStep));

  return (
    <div className="bg-white rounded-[40px] md:rounded-[64px] border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500 relative flex flex-col h-[calc(100vh-120px)] md:min-h-[850px] print:h-auto print:block">
      <div className="p-6 md:p-12 pb-8 border-b border-slate-100 bg-slate-50/50 no-print shrink-0">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="text-2xl md:text-4xl font-black text-slate-800 uppercase tracking-tighter">Dimensionamento do Sistema</h3>
            <p className="text-[9px] md:text-[12px] text-slate-400 font-bold uppercase tracking-widest mt-1">HSP Local: {Number((input as any).hsp_local || 0)}</p>
          </div>
          <button type="button" onClick={onCancel} className="p-3 md:p-4 bg-white rounded-2xl shadow-sm text-slate-300 hover:text-red-500 transition-all">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="relative flex justify-between items-center max-w-4xl mx-auto px-2">
          {[1, 2, 3, 4, 5, 6].map(s => {
            const stepNum = s as SizingStep;
            const isActive = currentStep === stepNum;
            const isCompleted = currentStep > stepNum;

            return (
              <React.Fragment key={s}>
                <button
                  type="button"
                  onClick={() => setCurrentStep(stepNum)}
                  className="flex flex-col items-center z-10"
                  aria-label={`Ir para o passo ${s}`}
                >
                  <div
                    className={`w-8 h-8 md:w-16 md:h-16 rounded-xl md:rounded-[28px] flex items-center justify-center font-black text-xs md:text-lg transition-all border-2 ${
                      isActive
                        ? 'bg-blue-600 border-blue-600 text-white shadow-xl scale-110'
                        : isCompleted
                        ? 'bg-blue-100 border-blue-300 text-blue-600'
                        : 'bg-white border-slate-200 text-slate-400'
                    }`}
                  >
                    {isCompleted ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4.5">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      s
                    )}
                  </div>
                </button>

                {s < 6 && <div className={`flex-grow h-1 mx-1 md:mx-6 rounded-full transition-all ${currentStep > s ? 'bg-blue-500' : 'bg-slate-200'}`} />}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="p-6 md:p-12 pb-32 flex-grow overflow-y-auto print:overflow-visible custom-scrollbar">
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
        {currentStep === 4 && renderStep4()}
        {currentStep === 5 && renderStep5()}
        {currentStep === 6 && renderStep6()}
      </div>

      <div className="p-6 border-t-2 border-slate-50 bg-white sticky bottom-0 left-0 w-full flex justify-between items-center rounded-b-[40px] no-print shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-50">
        <button
          type="button"
          onClick={currentStep === 1 ? onCancel : () => setCurrentStep((currentStep - 1) as SizingStep)}
          className="px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all flex items-center gap-2"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          {currentStep === 1 ? 'Sair' : 'Voltar'}
        </button>

        {currentStep < 6 && (
          <button
            type="button"
            onClick={handleNext}
            className="bg-slate-900 text-white px-8 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-blue-600 transition-all flex items-center gap-3"
          >
            Avançar
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4.5">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default SizingForm;
