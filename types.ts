
export interface PVModule {
  id: string;
  fabricante: string;
  modelo: string;
  potencia_wp: number;
  voc: number;
  vmp: number;
  imp: number;
  eficiencia: number;
}

export interface Inverter {
  id: string;
  fabricante: string;
  modelo: string;
  tipo_rede: string;
  potencia_nominal_kw: number;
  potencia_eps_max_kw: number;
  potencia_eps_pico_kw: number;
  potencia_pv_max_kwp: number;
  corrente_max_fase: number;
  num_mppts: number;
  faixa_mppt: string;
  compatibilidade_bateria: string;
  paralelo: boolean;
}

export interface SelectedInverter {
  inversor_id: string;
  quantidade: number;
}

export interface Battery {
  id: string;
  fabricante: string;
  modelo: string;
  tecnologia: "LFP" | "NMC";
  capacidade_kwh: number;
  dod_max: number;
  tensao_nominal: number;
  taxa_descarga_nominal_c: number; // Ex: 0.5C (Nominal/Contínuo Máx)
  taxa_descarga_pico_c: number;    // Ex: 2.4C (Pico 60s)
  corrente_nominal_descarga: number;
  corrente_max_descarga: number;
  corrente_pico_descarga: number;
  potencia_pico_kw: number;
}

export interface Equipment {
  id: string;
  nome: string;
  watts: number;
  ip_in: number;
  fp: number;
  fd: number;
  quantidade: number;
  horas_uso: number;
  tipo: string;
  categoria: string;
}

export interface ChargePreset {
  id: string;
  nome: string;
  descricao: string;
  equipamentos: Equipment[];
}

export enum ModoOperacao {
  SELF_USE = "Autoconsumo / Backup",
  FEED_IN = "Injeção Prioritária",
  BACKUP = "Backup Total",
  PEAK_SHAVING = "Peak Shaving"
}

export interface SimulationInput {
  id: string;
  nome_cliente: string;
  data: string;
  consumo_mensal: number;
  hsp_local: number;
  tipo_instalacao: string;
  autonomia_horas: number;
  modo_operacao: ModoOperacao;
  equipamentos_criticos: Equipment[];
  modo_selecao: "MANUAL" | "AUTOMATICO";
  marca_preferencial?: "WEG" | "FOX_ESS" | "QUALQUER";
  inversores_lista?: SelectedInverter[];
  inversor_id?: string;
  bateria_id?: string;
  modulo_id?: string;
  num_baterias?: number;
  num_modulos?: number;
  num_inversores?: number;
}

export interface SizingResult {
  status: "APROVADO" | "REPROVADO";
  parecer_tecnico: string;
  motivo_reprovacao?: string;
  modo_analisado: string;
  analise_eletrica: {
    potencia_gerador_kwp: number;
    producao_estimada_kwh: number;
    energia_armazenada_util_kwh: number;
    demanda_pico_cargas_kw: number;
    capacidade_pico_sistema_kw: number;
  };
  compatibilidade: {
    tensao_string_ok: boolean;
    corrente_descarga_ok: boolean;
    pico_partida_ok: boolean;
  };
  gerador_fv: {
    potencia_kwp: number;
    num_modulos: number;
    producao_estimada_kwh_mes: number;
  };
  armazenamento: {
    capacidade_total_kwh: number;
    num_unidades: number;
    marca: string;
    modelo: string;
    capacidade_utilizavel_kwh: number;
  };
  inversor: {
    marca: string;
    modelo: string;
    justificativa: string;
    potencia_nominal_kw: number;
    potencia_eps_kw: number;
    potencia_pv_max_kwp: number;
    detalhes_lista?: { modelo: string, qtd: number, fabricante: string }[];
  };
  compliance: {
    normas: string[];
    requisitos_seguranca: string[];
  };
  analogia: string;
  avisos_tecnicos: string[];
}

export interface SavedSimulation extends SimulationInput {
  resultado?: SizingResult;
}

export enum InstallationType {
  MONO_220 = "Monofásica 220V",
  BI_127_220 = "Bifásica 127/220V",
  TRI_220 = "Trifásica 220V",
  TRI_380 = "Trifásica 380V"
}
