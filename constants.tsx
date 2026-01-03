
import { Equipment } from './types';

export const EQUIPMENT_CATEGORIES = {
  LUZ: "Iluminação",
  ARC: "Ar Condicionado",
  FORNO: "Cozinha/Eletrodomésticos",
  MOT: "Motores/Bombas",
  ELELT: "Eletrônicos",
  AQC: "Aquecimento",
  CTI: "Informática",
  ESPEC: "Especiais"
};

export const EQUIPMENT_DATABASE = [
  // ILUMINAÇÃO
  { nome: "Lâmpada LED 9W", watts: 9, ip_in: 1.0, fp: 0.95, fd: 0.8, horas_uso: 6, tipo: "LUZ", categoria: "LUZ" },
  { nome: "Lâmpada LED 13W", watts: 13, ip_in: 1.0, fp: 0.95, fd: 0.8, horas_uso: 6, tipo: "LUZ", categoria: "LUZ" },
  
  // CLIMATIZAÇÃO
  { nome: "Ar Condicionado 9000 BTU", watts: 800, ip_in: 6.0, fp: 0.75, fd: 1.0, horas_uso: 8, tipo: "ARC", categoria: "ARC" },
  { nome: "Ar Condicionado 12000 BTU", watts: 1250, ip_in: 6.0, fp: 0.75, fd: 1.0, horas_uso: 8, tipo: "ARC", categoria: "ARC" },
  { nome: "Ar Condicionado 18000 BTU", watts: 2200, ip_in: 6.0, fp: 0.75, fd: 1.0, horas_uso: 8, tipo: "ARC", categoria: "ARC" },
  { nome: "Ar Condicionado 30000 BTU", watts: 3600, ip_in: 6.0, fp: 0.75, fd: 1.0, horas_uso: 10, tipo: "ARC", categoria: "ARC" },

  // COZINHA E REFRIGERAÇÃO
  { nome: "Geladeira Comum", watts: 250, ip_in: 6.0, fp: 0.85, fd: 0.9, horas_uso: 24, tipo: "FORNO", categoria: "FORNO" },
  { nome: "Geladeira Duplex", watts: 300, ip_in: 6.0, fp: 0.85, fd: 0.9, horas_uso: 24, tipo: "FORNO", categoria: "FORNO" },
  { nome: "Expositor Refrigerado", watts: 500, ip_in: 6.0, fp: 0.85, fd: 0.9, horas_uso: 24, tipo: "FORNO", categoria: "FORNO" },
  { nome: "Máquina de Lavar Louças", watts: 1500, ip_in: 6.0, fp: 0.85, fd: 0.9, horas_uso: 1, tipo: "FORNO", categoria: "FORNO" },

  // MOTORES E RURAL
  { nome: "Bomba Monofásica 1.0 CV", watts: 1200, ip_in: 6.0, fp: 0.75, fd: 1.0, horas_uso: 4, tipo: "MOT", categoria: "MOT" },
  { nome: "Ordenhadeira Mecânica", watts: 1100, ip_in: 5.0, fp: 0.80, fd: 1.0, horas_uso: 4, tipo: "MOT", categoria: "MOT" },
  { nome: "Resfriador de Leite (Tanque)", watts: 1500, ip_in: 6.0, fp: 0.85, fd: 1.0, horas_uso: 12, tipo: "MOT", categoria: "MOT" },

  // ELETRÔNICOS E TI
  { nome: "Notebook", watts: 65, ip_in: 1.1, fp: 0.95, fd: 0.7, horas_uso: 6, tipo: "CTI", categoria: "CTI" },
  { nome: "Computador Desktop", watts: 300, ip_in: 1.2, fp: 0.85, fd: 0.7, horas_uso: 8, tipo: "CTI", categoria: "CTI" },
  { nome: "Servidor", watts: 600, ip_in: 1.5, fp: 0.90, fd: 1.0, horas_uso: 24, tipo: "CTI", categoria: "CTI" },
  { nome: "TV LED 32\"", watts: 95, ip_in: 1.2, fp: 0.95, fd: 0.7, horas_uso: 5, tipo: "ELELT", categoria: "ELELT" },
  { nome: "TV LED 42\"", watts: 120, ip_in: 1.2, fp: 0.95, fd: 0.7, horas_uso: 6, tipo: "ELELT", categoria: "ELELT" },

  // ESPECIAIS
  { nome: "Estação WEMOB 7.4kW", watts: 7400, ip_in: 1.1, fp: 0.98, fd: 1.0, horas_uso: 3, tipo: "ESPEC", categoria: "ESPEC" },
  { nome: "Incubadora Avícola", watts: 500, ip_in: 2.0, fp: 0.90, fd: 1.0, horas_uso: 24, tipo: "ESPEC", categoria: "ESPEC" }
];

export const INITIAL_INVERTERS = [
  // FAMÍLIA FOX ESS - SÉRIE H1-US (BIFÁSICO)
  { id: 'fox-h1-3.8-us', fabricante: 'Fox ESS', modelo: 'H1-3.8-US', tipo_rede: 'Bifásica 127/220V', potencia_nominal_kw: 3.8, potencia_eps_max_kw: 4.18, potencia_eps_pico_kw: 5.13, potencia_pv_max_kwp: 5.7, corrente_max_fase: 17.3, num_mppts: 2, faixa_mppt: '80V-550V', compatibilidade_bateria: 'Fox EP5/EP11', paralelo: true },
  { id: 'fox-h1-5.7-us', fabricante: 'Fox ESS', modelo: 'H1-5.7-US', tipo_rede: 'Bifásica 127/220V', potencia_nominal_kw: 5.7, potencia_eps_max_kw: 6.27, potencia_eps_pico_kw: 7.695, potencia_pv_max_kwp: 8.55, corrente_max_fase: 26, num_mppts: 2, faixa_mppt: '80V-550V', compatibilidade_bateria: 'Fox EP5/EP11', paralelo: true },
  { id: 'fox-h1-7.5-us', fabricante: 'Fox ESS', modelo: 'H1-7.5-US', tipo_rede: 'Bifásica 127/220V', potencia_nominal_kw: 7.5, potencia_eps_max_kw: 8.25, potencia_eps_pico_kw: 10.125, potencia_pv_max_kwp: 11.25, corrente_max_fase: 32.6, num_mppts: 2, faixa_mppt: '80V-550V', compatibilidade_bateria: 'Fox EP5/EP11', paralelo: true },
  { id: 'fox-h1-9.6-us', fabricante: 'Fox ESS', modelo: 'H1-9.6-US', tipo_rede: 'Bifásica 127/220V', potencia_nominal_kw: 9.6, potencia_eps_max_kw: 10.56, potencia_eps_pico_kw: 12.96, potencia_pv_max_kwp: 14.4, corrente_max_fase: 41.7, num_mppts: 2, faixa_mppt: '80V-550V', compatibilidade_bateria: 'Fox EP5/EP11', paralelo: true },
  { id: 'fox-h1-11.4-us', fabricante: 'Fox ESS', modelo: 'H1-11.4-US', tipo_rede: 'Bifásica 127/220V', potencia_nominal_kw: 11.4, potencia_eps_max_kw: 12.54, potencia_eps_pico_kw: 15.39, potencia_pv_max_kwp: 17.1, corrente_max_fase: 49.6, num_mppts: 2, faixa_mppt: '80V-550V', compatibilidade_bateria: 'Fox EP5/EP11', paralelo: true },

  // FAMÍLIA FOX ESS - SÉRIE H3-PRO (TRIFÁSICO)
  { id: 'fox-h3-pro-12.0', fabricante: 'Fox ESS', modelo: 'H3-Pro-12.0', tipo_rede: 'Trifásica 380V', potencia_nominal_kw: 12.0, potencia_eps_max_kw: 12.0, potencia_eps_pico_kw: 15.0, potencia_pv_max_kwp: 18.0, corrente_max_fase: 18.2, num_mppts: 2, faixa_mppt: '160V-950V', compatibilidade_bateria: 'Fox EP5/EP11', paralelo: true },
  { id: 'fox-h3-pro-20.0', fabricante: 'Fox ESS', modelo: 'H3-Pro-20.0', tipo_rede: 'Trifásica 380V', potencia_nominal_kw: 20.0, potencia_eps_max_kw: 20.0, potencia_eps_pico_kw: 24.0, potencia_pv_max_kwp: 30.0, corrente_max_fase: 30.3, num_mppts: 3, faixa_mppt: '160V-950V', compatibilidade_bateria: 'Fox EP5/EP11', paralelo: true },
  { id: 'fox-h3-pro-30.0', fabricante: 'Fox ESS', modelo: 'H3-Pro-30.0', tipo_rede: 'Trifásica 380V', potencia_nominal_kw: 30.0, potencia_eps_max_kw: 30.0, potencia_eps_pico_kw: 36.0, potencia_pv_max_kwp: 45.0, corrente_max_fase: 45.5, num_mppts: 4, faixa_mppt: '160V-950V', compatibilidade_bateria: 'Fox EP5/EP11', paralelo: true },

  // FAMÍLIA WEG SOLAR - SÉRIE SIW200H (MONO/BI)
  { id: 'weg-siw200h-m050', fabricante: 'WEG', modelo: 'SIW200H M050 W00', tipo_rede: 'Monofásica 220V', potencia_nominal_kw: 5.0, potencia_eps_max_kw: 5.0, potencia_eps_pico_kw: 10.0, potencia_pv_max_kwp: 10.0, corrente_max_fase: 22.7, num_mppts: 2, faixa_mppt: '100V-550V', compatibilidade_bateria: 'WEG SBW CB', paralelo: true },
  { id: 'weg-siw200h-m075', fabricante: 'WEG', modelo: 'SIW200H M075 W10', tipo_rede: 'Monofásica 220V', potencia_nominal_kw: 7.5, potencia_eps_max_kw: 7.5, potencia_eps_pico_kw: 10.0, potencia_pv_max_kwp: 15.0, corrente_max_fase: 34.1, num_mppts: 2, faixa_mppt: '100V-550V', compatibilidade_bateria: 'WEG SBW CB', paralelo: true },
  { id: 'weg-siw200h-m105', fabricante: 'WEG', modelo: 'SIW200H M105 W10', tipo_rede: 'Monofásica 220V', potencia_nominal_kw: 10.5, potencia_eps_max_kw: 10.5, potencia_eps_pico_kw: 12.0, potencia_pv_max_kwp: 21.0, corrente_max_fase: 47.7, num_mppts: 2, faixa_mppt: '100V-550V', compatibilidade_bateria: 'WEG SBW CB', paralelo: true },

  // FAMÍLIA WEG SOLAR - SÉRIE SIW400H (TRIFÁSICO)
  { id: 'weg-siw400h-t015', fabricante: 'WEG', modelo: 'SIW400H T015 W10', tipo_rede: 'Trifásica 380V', potencia_nominal_kw: 15.0, potencia_eps_max_kw: 15.0, potencia_eps_pico_kw: 18.0, potencia_pv_max_kwp: 22.5, corrente_max_fase: 22.8, num_mppts: 2, faixa_mppt: '200V-850V', compatibilidade_bateria: 'WEG SBW CB', paralelo: true },
  { id: 'weg-siw400h-t030', fabricante: 'WEG', modelo: 'SIW400H T030 W10', tipo_rede: 'Trifásica 380V', potencia_nominal_kw: 30.0, potencia_eps_max_kw: 30.0, potencia_eps_pico_kw: 36.0, potencia_pv_max_kwp: 45.0, corrente_max_fase: 45.6, num_mppts: 2, faixa_mppt: '200V-850V', compatibilidade_bateria: 'WEG SBW CB', paralelo: true }
];

export const INITIAL_BATTERIES = [
  // FAMÍLIA FOX ESS - SÉRIE EP (ALTA TENSÃO)
  { id: 'fox-ep5', fabricante: 'Fox ESS', modelo: 'EP5', capacidade_kwh: 5.18, dod_max: 0.9, tecnologia: "LFP", tensao_nominal: 192, taxa_descarga_nominal_c: 1.0, taxa_descarga_pico_c: 2.4, corrente_nominal_descarga: 27, corrente_max_descarga: 27, corrente_pico_descarga: 65, potencia_pico_kw: 6.0 },
  { id: 'fox-ep11', fabricante: 'Fox ESS', modelo: 'EP11', capacidade_kwh: 10.36, dod_max: 0.9, tecnologia: "LFP", tensao_nominal: 384, taxa_descarga_nominal_c: 1.0, taxa_descarga_pico_c: 2.4, corrente_nominal_descarga: 27, corrente_max_descarga: 27, corrente_pico_descarga: 65, potencia_pico_kw: 12.0 },

  // FAMÍLIA WEG SOLAR - SÉRIE SBW CB (ALTA TENSÃO)
  { id: 'weg-cb050', fabricante: 'WEG', modelo: 'SBW CB050', capacidade_kwh: 5.02, dod_max: 0.9, tecnologia: "LFP", tensao_nominal: 192, taxa_descarga_nominal_c: 1.0, taxa_descarga_pico_c: 2.0, corrente_nominal_descarga: 26, corrente_max_descarga: 50, corrente_pico_descarga: 75, potencia_pico_kw: 5.0 },
  { id: 'weg-cb100', fabricante: 'WEG', modelo: 'SBW CB100', capacidade_kwh: 10.05, dod_max: 0.9, tecnologia: "LFP", tensao_nominal: 384, taxa_descarga_nominal_c: 1.0, taxa_descarga_pico_c: 2.0, corrente_nominal_descarga: 26, corrente_max_descarga: 50, corrente_pico_descarga: 75, potencia_pico_kw: 10.0 },

  // FAMÍLIA WEG SOLAR - MODULAR SBW300
  { id: 'weg-sbw300-14', fabricante: 'WEG', modelo: 'SBW300 (14 kWh)', capacidade_kwh: 14.1, dod_max: 0.9, tecnologia: "LFP", tensao_nominal: 512, taxa_descarga_nominal_c: 0.5, taxa_descarga_pico_c: 1.0, corrente_nominal_descarga: 30, corrente_max_descarga: 50, corrente_pico_descarga: 60, potencia_pico_kw: 14.0 }
];

export const INITIAL_MODULES = [
  { id: 'm-550', fabricante: 'Genérico', modelo: '550W Mono Perc', potencia_wp: 550, voc: 49.8, vmp: 41.6, imp: 13.22, eficiencia: 21.3 },
  { id: 'm-670', fabricante: 'Genérico', modelo: '670W Mono Bifacial', potencia_wp: 670, voc: 46.1, vmp: 38.2, imp: 17.55, eficiencia: 21.6 }
];

export const SCENARIO_PRESETS: Record<string, Partial<Equipment>[]> = {
    RESIDENCIAL_ELETRONICOS_PADRAO: [
    { nome: 'TV LED 42"', watts: 120, quantidade: 1, horas_uso: 6, tipo: 'ELELT', categoria: 'ELELT', ip_in: 1.2, fp: 0.95, fd: 0.7 },
    { nome: 'Notebook', watts: 65, quantidade: 1, horas_uso: 6, tipo: 'CTI', categoria: 'CTI', ip_in: 1.1, fp: 0.95, fd: 0.7 },
    { nome: 'Iluminação LED (Casa)', watts: 100, quantidade: 1, horas_uso: 6, tipo: 'LUZ', categoria: 'LUZ', ip_in: 1.0, fp: 0.95, fd: 0.8 },
  ],

  RESIDENCIAL_CONFORTO_CLIMATIZACAO: [
    { nome: 'Ar Condicionado 9000 BTU', watts: 800, ip_in: 6.0, quantidade: 1, horas_uso: 8, tipo: 'ARC', categoria: 'ARC', fp: 0.75, fd: 1.0 },
    { nome: 'Ventilador (teto/mesa)', watts: 80, ip_in: 1.5, quantidade: 2, horas_uso: 10, tipo: 'ARC', categoria: 'ARC', fp: 0.9, fd: 0.8 },
  ],

  RESIDENCIAL_REFRIGERACAO_BASE: [
    { nome: 'Geladeira Duplex', watts: 300, ip_in: 6.0, quantidade: 1, horas_uso: 24, tipo: 'FORNO', categoria: 'FORNO', fp: 0.85, fd: 0.9 },
  ],

  COMERCIAL_ESCRITORIO_BASE: [
    { nome: 'Computador Desktop', watts: 300, ip_in: 1.2, quantidade: 10, horas_uso: 8, tipo: 'CTI', categoria: 'CTI', fp: 0.85, fd: 0.7 },
    { nome: 'Servidor', watts: 600, ip_in: 1.5, quantidade: 1, horas_uso: 24, tipo: 'CTI', categoria: 'CTI', fp: 0.9, fd: 1.0 },
    { nome: 'Ar Condicionado 18000 BTU', watts: 2200, ip_in: 6.0, quantidade: 2, horas_uso: 10, tipo: 'ARC', categoria: 'ARC', fp: 0.75, fd: 1.0 },
  ],

  COMERCIAL_LOJA_REFRI: [
    { nome: 'Expositor Refrigerado', watts: 500, ip_in: 6.0, quantidade: 1, horas_uso: 24, tipo: 'FORNO', categoria: 'FORNO', fp: 0.85, fd: 0.9 },
    { nome: 'Iluminação LED (Loja)', watts: 250, ip_in: 1.0, quantidade: 1, horas_uso: 10, tipo: 'LUZ', categoria: 'LUZ', fp: 0.95, fd: 0.9 },
  ],

  RURAL_POCO_ARTESIANO: [
    { nome: 'Bomba Monofásica 1.0 CV', watts: 1200, ip_in: 6.0, quantidade: 1, horas_uso: 2, tipo: 'MOT', categoria: 'MOT', fp: 0.75, fd: 1.0 },
  ],

  RURAL_LEITEIRA_PEQUENA: [
    { nome: 'Ordenhadeira Mecânica', watts: 1100, ip_in: 5.0, quantidade: 1, horas_uso: 4, tipo: 'MOT', categoria: 'MOT', fp: 0.8, fd: 1.0 },
    { nome: 'Resfriador de Leite (Tanque)', watts: 1500, ip_in: 6.0, quantidade: 1, horas_uso: 12, tipo: 'MOT', categoria: 'MOT', fp: 0.85, fd: 1.0 },
  ],
};
};

export const SYSTEM_INSTRUCTION = "Você é um engenheiro especialista em sistemas fotovoltaicos híbridos.";
