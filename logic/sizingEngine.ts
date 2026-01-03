
import { SimulationInput, Inverter, Battery, PVModule, SizingResult, Equipment, InstallationType, SelectedInverter } from '../types';

export const calculateSizing = (
  input: SimulationInput,
  availableInverters: Inverter[],
  availableBatteries: Battery[],
  availableModules: PVModule[]
): { sizingResult: SizingResult; calculatedData: any; selectedHardware: any; suggestion?: any } | string => {

  // 1. Demanda (KW e KWh)
  let pNominalW = 0;
  let pPicoTotalW = 0;
  let consumoDiarioWh = 0;

  input.equipamentos_criticos.forEach(e => {
    pNominalW += (e.watts * e.quantidade * e.fd);
    pPicoTotalW += (e.watts * e.quantidade * e.ip_in); 
    consumoDiarioWh += (e.watts * e.quantidade * e.horas_uso);
  });

  const pNominalKW = pNominalW / 1000;
  const pPicoTotalKW = pPicoTotalW / 1000;
  const consumoDiarioKWh = consumoDiarioWh / 1000;

  // 2. Geração Necessária (HSP Local)
  const pr = 1;
  const hsp = input.hsp_local || 4.5;
  const energiaDiariaAlvoKWh = (input.consumo_mensal * 1) / 30;
  const potenciaKwpNecessaria = energiaDiariaAlvoKWh / (hsp * pr);
  
  // Módulo selecionado
  const modulo = availableModules.find(m => m.id === input.modulo_id) || availableModules[0];
  const numModulos = input.num_modulos || Math.ceil((potenciaKwpNecessaria * 1000) / modulo.potencia_wp);
  const potenciaRealKwp = (numModulos * modulo.potencia_wp) / 1000;

  // 3. Seleção de Inversores
  const isRedeTrifasica = input.tipo_instalacao.toLowerCase().includes("trifásic");
  const invertersFiltrados = availableInverters.filter(i => {
    const invTrifasico = i.tipo_rede.toLowerCase().includes("trifásic");
    if (!isRedeTrifasica && invTrifasico) return false;
    return true;
  });

  if (invertersFiltrados.length === 0) return `Incompatibilidade: Sem inversores para esta rede.`;

  let listaHardware: { inv: Inverter, qtd: number }[] = [];
  if (input.modo_selecao === "MANUAL" && input.inversores_lista && input.inversores_lista.length > 0) {
    input.inversores_lista.forEach(item => {
      const found = availableInverters.find(i => i.id === item.inversor_id);
      if (found) listaHardware.push({ inv: found, qtd: item.quantidade });
    });
  } else {
    let invSugerido = invertersFiltrados.sort((a, b) => a.potencia_nominal_kw - b.potencia_nominal_kw)[0];
    const capPvUnidade = invSugerido.potencia_pv_max_kwp || invSugerido.potencia_nominal_kw * 1.5;
    const qtdFinal = Math.max(Math.ceil(potenciaRealKwp / capPvUnidade), 1);
    listaHardware = [{ inv: invSugerido, qtd: qtdFinal }];
  }

  // 4. Bateria e Capacidade de Sistema
  const bateria = availableBatteries.find(b => b.id === input.bateria_id) || availableBatteries[0];
  const nBat = input.num_baterias || 1;
  const capTotalKWh = (bateria?.capacidade_kwh || 0) * nBat;
  const capUtilKWh = capTotalKWh * (bateria?.dod_max || 0.9);
  
  const pBatContKW = capTotalKWh * (bateria?.taxa_descarga_nominal_c || 0.5);
  const pBatPicoKW = capTotalKWh * (bateria?.taxa_descarga_pico_c || 2.4);

  let totalInvEpsKW = 0;
  let totalInvEpsPicoKW = 0;
  let totalPvMaxKWp = 0;
  listaHardware.forEach(h => {
    totalInvEpsKW += h.inv.potencia_eps_max_kw * h.qtd;
    totalInvEpsPicoKW += h.inv.potencia_eps_pico_kw * h.qtd;
    totalPvMaxKWp += (h.inv.potencia_pv_max_kwp || h.inv.potencia_nominal_kw * 1.5) * h.qtd;
  });

  const epsSystemRealKW = Math.min(totalInvEpsKW, pBatContKW);
  const epsSystemPicoRealKW = Math.min(totalInvEpsPicoKW, pBatPicoKW);

  // LOGICA DE APROVAÇÃO UNIFICADA
  const pvCapacityOk = totalPvMaxKWp >= potenciaRealKwp;
  const epsCapacityOk = epsSystemRealKW >= pNominalKW;
  const picoCapacityOk = epsSystemPicoRealKW >= pPicoTotalKW;

  const status = (pvCapacityOk && epsCapacityOk && picoCapacityOk) ? "APROVADO" : "REPROVADO";
  
  let motivoReprovacao = "";
  if (!pvCapacityOk) motivoReprovacao = `Sobrecarga PV: O arranjo (${potenciaRealKwp.toFixed(2)}kWp) excede a entrada dos inversores (${totalPvMaxKWp.toFixed(2)}kWp).`;
  else if (!epsCapacityOk) motivoReprovacao = "A demanda das cargas excede a potência contínua EPS do sistema.";
  else if (!picoCapacityOk) motivoReprovacao = "O pico de partida excede a capacidade de surto do sistema.";

  const result: SizingResult = {
    status,
    motivo_reprovacao: motivoReprovacao,
    parecer_tecnico: `Sistema dimensionado para ${input.nome_cliente}. Arranjo FV: ${numModulos}x ${modulo.potencia_wp}W (${potenciaRealKwp.toFixed(2)} kWp). Capacidade EPS: ${epsSystemRealKW.toFixed(1)} kW.`,
    modo_analisado: "HYBRID_ENGINE_V5.5_CORE",
    analise_eletrica: {
      potencia_gerador_kwp: potenciaRealKwp,
      producao_estimada_kwh: potenciaRealKwp * hsp * pr * 30,
      energia_armazenada_util_kwh: capUtilKWh,
      demanda_pico_cargas_kw: pPicoTotalKW,
      capacidade_pico_sistema_kw: epsSystemPicoRealKW
    },
    compatibilidade: { 
      tensao_string_ok: true, 
      corrente_descarga_ok: pBatContKW >= pNominalKW, 
      pico_partida_ok: picoCapacityOk 
    },
    gerador_fv: { 
      potencia_kwp: potenciaRealKwp, 
      num_modulos: numModulos, 
      producao_estimada_kwh_mes: potenciaRealKwp * hsp * pr * 30 
    },
    armazenamento: { 
      capacidade_total_kwh: capTotalKWh, 
      num_unidades: nBat, 
      marca: bateria?.fabricante || 'N/A', 
      modelo: bateria?.modelo || 'N/A', 
      capacidade_utilizavel_kwh: capUtilKWh 
    },
    inversor: {
      marca: listaHardware[0].inv.fabricante,
      modelo: listaHardware[0].inv.modelo,
      justificativa: "Configuração para atendimento de backup e autoconsumo solicitado.",
      potencia_nominal_kw: totalInvEpsKW,
      potencia_eps_kw: epsSystemRealKW,
      potencia_pv_max_kwp: totalPvMaxKWp,
      detalhes_lista: listaHardware.map(h => ({ modelo: h.inv.modelo, qtd: h.qtd, fabricante: h.inv.fabricante }))
    },
    compliance: { normas: ["ABNT NBR 16149", "NBR 5410"], requisitos_seguranca: ["DPS CC/CA", "String Box Integrada"] },
    analogia: "",
    avisos_tecnicos: [
      `Arranjo: ${numModulos}x ${modulo.potencia_wp}W = ${potenciaRealKwp.toFixed(2)} kWp`,
      ...(totalPvMaxKWp < potenciaRealKwp ? [`⚠️ LIMITE PV: O inversor suporta apenas ${totalPvMaxKWp.toFixed(2)} kWp.`] : []),
      ...(epsSystemRealKW < pNominalKW ? [`⚠️ CARGA: EPS insuficiente para demanda contínua.`] : [])
    ]
  };

  return {
    sizingResult: result,
    calculatedData: { 
      potenciaRealKwp, 
      potenciaNominalCargas: pNominalKW * 1000, 
      potenciaPicoCargas: pPicoTotalKW * 1000,
      capacidadeTotalKwh: capTotalKWh
    },
    selectedHardware: {
      inverter: listaHardware[0].inv,
      battery: bateria,
      module: modulo,
      numBaterias: nBat,
      numModulos: numModulos,
      inversores_lista: listaHardware.map(h => ({ inversor_id: h.inv.id, quantidade: h.qtd }))
    }
  };
};
