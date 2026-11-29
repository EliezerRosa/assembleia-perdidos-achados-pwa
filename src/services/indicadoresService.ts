import { POSTOS_GUARAPARI_PADRAO, TURN_FAIXAS_INDICADORES } from '../constants/catalog';
import type {
  ContagemAssistencia,
  ContagemSetorLinha,
  EstacionamentoOcorrencia,
  IndicadorEscalaSlot,
} from '../types/domain';
import { generateId } from './trackingService';

/**
 * Gera a matriz padrão Guarapari: 21 postos × 4 turnos normais + 2 sub-turnos de intervalo
 * para os postos de cobertura contínua (Tanque Batismal, Palco Entrada, Sala Técnica/Contas e Hall/Ônibus).
 */
export function buildDefaultGuarapariSchedule(eventoId: string): IndicadorEscalaSlot[] {
  const now = new Date().toISOString();
  const slots: IndicadorEscalaSlot[] = [];

  for (const posto of POSTOS_GUARAPARI_PADRAO) {
    for (const turno of TURN_FAIXAS_INDICADORES) {
      if (turno.ehIntervalo && !posto.coberturaIntervalo) continue;
      slots.push({
        id: generateId('ind'),
        eventoId,
        postoCodigo: posto.codigo,
        postoNome: posto.nome,
        categoriaPosto: posto.categoria,
        corHex: posto.corHex,
        coberturaContinuaIntervalo: posto.coberturaIntervalo,
        turno: turno.codigo,
        indicadorNome: '',
        congregacao: '',
        telefone: '',
        capitaoNome: '',
        checkInPresente: false,
        crachaEntregue: false,
        reuniaoMatinalOk: false,
        observacoes: posto.observacaoPadrao,
        createdAt: now,
        updatedAt: now,
      });
    }
  }
  return slots;
}

/**
 * Cria as 10 linhas padrão (Setor A..J) do Cartão CO-24 a partir do layout de Guarapari.
 */
export function buildDefaultCO24Setores(): ContagemSetorLinha[] {
  return POSTOS_GUARAPARI_PADRAO.filter((p) => p.categoria === 'Auditorio').map((p) => ({
    setorCodigo: p.codigo.replace('SET-', ''),
    setorNome: p.nome,
    assentosCapacidade: p.capacidadeAssentos,
    indicadorNome: '',
    contagem: 0,
  }));
}

export interface ContagemResumo {
  totalPresencial: number;
  totalStreaming: number;
  totalGeral: number;
  capacidadeTotal: number;
  taxaOcupacaoPct: number;
  setoresPreenchidos: number;
  totalSetores: number;
}

export function computeContagemResumo(c: ContagemAssistencia): ContagemResumo {
  const totalPresencial = c.setores.reduce((acc, s) => acc + Math.max(0, Number(s.contagem) || 0), 0);
  const totalStreaming = Math.max(0, Number(c.streamingAssistencia) || 0);
  const totalGeral = totalPresencial + totalStreaming;
  const capacidadeTotal = c.setores.reduce((acc, s) => acc + Math.max(0, Number(s.assentosCapacidade) || 0), 0);
  const taxaOcupacaoPct = capacidadeTotal > 0 ? Math.min(150, Math.round((totalPresencial / capacidadeTotal) * 100)) : 0;
  const setoresPreenchidos = c.setores.filter((s) => (Number(s.contagem) || 0) > 0).length;
  return {
    totalPresencial,
    totalStreaming,
    totalGeral,
    capacidadeTotal,
    taxaOcupacaoPct,
    setoresPreenchidos,
    totalSetores: c.setores.length,
  };
}

export interface IndicadoresKpis {
  totalSlots: number;
  slotsDesignados: number;
  slotsSemCobertura: number;
  intervaloCriticosSemCobertura: number;
  presentesCheckIn: number;
  crachasEntregues: number;
  ocorrenciasAbertas: number;
  maiorAssistencia: number;
}

export function computeIndicadoresKpis(
  slots: IndicadorEscalaSlot[],
  contagens: ContagemAssistencia[],
  ocorrencias: EstacionamentoOcorrencia[],
): IndicadoresKpis {
  const slotsDesignados = slots.filter((s) => s.indicadorNome.trim().length > 0).length;
  const slotsSemCobertura = slots.length - slotsDesignados;
  const intervaloCriticosSemCobertura = slots.filter(
    (s) => (s.turno === '12:10-12:40' || s.turno === '12:40-13:20') && !s.indicadorNome.trim(),
  ).length;
  const presentesCheckIn = slots.filter((s) => s.checkInPresente).length;
  const crachasEntregues = slots.filter((s) => s.crachaEntregue).length;
  const ocorrenciasAbertas = ocorrencias.filter((o) => o.status === 'Aberta').length;
  const maiorAssistencia = contagens.reduce((max, c) => Math.max(max, computeContagemResumo(c).totalGeral), 0);

  return {
    totalSlots: slots.length,
    slotsDesignados,
    slotsSemCobertura,
    intervaloCriticosSemCobertura,
    presentesCheckIn,
    crachasEntregues,
    ocorrenciasAbertas,
    maiorAssistencia,
  };
}
