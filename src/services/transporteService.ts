import type {
  Congregacao,
  TransporteCarona,
  TransporteEquipamentoCO30,
  TransporteOnibus,
  TransportePassageiro,
  TransporteQualidadeRelatorio,
} from '../types/domain';

export interface OnibusOcupacaoResumo {
  capacidade: number;
  previstosCongregacoes: number;
  passageirosCadastrados: number;
  assentosPagantes: number;
  criancasColoGratuitas: number;
  vagasLivres: number;
  lotacaoExcedida: boolean;
  pagosS24: number;
  menoresSemAutorizacao: number;
  embarcadosIda: number;
  embarcadosVolta: number;
}

/**
 * Regra oficial Manual SCO / Carta ES-005B:
 * - Crianças de 0–5 anos viajam no colo (gratuitas, não ocupam assento).
 * - Maiores de 5 anos (6–12 e Adulto/Jovem) ocupam assento e pagam passagem.
 * - O número de passageiros pagantes NUNCA deve exceder a capacidade de assentos.
 */
export function computeOnibusOcupacao(
  onibus: TransporteOnibus,
  passageirosDoOnibus: TransportePassageiro[],
): OnibusOcupacaoResumo {
  const capacidade = Math.max(1, Number(onibus.capacidade) || 46);
  const previstosCongregacoes = onibus.trechosCongregacoes.reduce(
    (acc, t) => acc + Math.max(0, Number(t.passageirosPrevistos) || 0),
    0,
  );
  const criancasColoGratuitas = passageirosDoOnibus.filter(
    (p) => p.faixaEtaria === 'Criança 0-5 (colo gratuito)',
  ).length;
  const assentosPagantes = passageirosDoOnibus.length - criancasColoGratuitas;
  const ocupacaoBase = Math.max(assentosPagantes, previstosCongregacoes);
  const vagasLivres = capacidade - ocupacaoBase;
  const pagosS24 = passageirosDoOnibus.filter(
    (p) => p.faixaEtaria !== 'Criança 0-5 (colo gratuito)' && p.pagoReciboS24,
  ).length;
  const menoresSemAutorizacao = passageirosDoOnibus.filter(
    (p) => p.responsavelMenor12.trim().length > 0 && !p.autorizacaoMenorOk,
  ).length;

  return {
    capacidade,
    previstosCongregacoes,
    passageirosCadastrados: passageirosDoOnibus.length,
    assentosPagantes,
    criancasColoGratuitas,
    vagasLivres,
    lotacaoExcedida: ocupacaoBase > capacidade,
    pagosS24,
    menoresSemAutorizacao,
    embarcadosIda: passageirosDoOnibus.filter((p) => p.embarcouIda).length,
    embarcadosVolta: passageirosDoOnibus.filter((p) => p.embarcouVolta).length,
  };
}

export interface QualidadeAvaliacaoResumo {
  pontuacaoPct: number;
  temProblemaCritico: boolean;
  alertas: string[];
}

/**
 * Avalia os 9 critérios oficiais do SH-Relatório_de_controle_de_qualidade-T.docx
 * e sinaliza quando uma cópia deve ser enviada ao Responsável Regional pelo SCT.
 */
export function evaluateQualidadeRelatorio(rel: TransporteQualidadeRelatorio): QualidadeAvaliacaoResumo {
  const alertas: string[] = [];
  let pontos = 0;
  const maxPontos = 9;

  const score4 = (val: 'Excelente' | 'Boa' | 'Regular' | 'Má' | 'Péssima', label: string) => {
    if (val === 'Excelente') pontos += 1;
    else if (val === 'Boa') pontos += 0.85;
    else if (val === 'Regular') {
      pontos += 0.5;
      alertas.push(`${label}: Regular`);
    } else {
      alertas.push(`${label}: ${val} (crítico)`);
    }
  };

  score4(rel.aparenciaMotorista, 'Aparência do motorista');
  score4(rel.educacao, 'Educação');
  score4(rel.condicaoPneus, 'Condição dos pneus');
  score4(rel.limpezaCarro, 'Limpeza do carro');

  if (rel.extintorDisponivel) pontos += 1;
  else alertas.push('Sem extintor de incêndio disponível');

  if (!rel.problemasHorario) pontos += 1;
  else alertas.push('Problemas quanto ao horário');

  if (!rel.problemasEmbarque) pontos += 1;
  else alertas.push('Problemas nos pontos de embarque');

  if (!rel.trafegouAcostamento) pontos += 1;
  else alertas.push('Trafegou pelo acostamento (infração grave)');

  if (rel.velocidadePermitida) pontos += 1;
  else alertas.push('Trafegou acima da velocidade permitida');

  const temProblemaCritico =
    !rel.extintorDisponivel ||
    rel.trafegouAcostamento ||
    !rel.velocidadePermitida ||
    rel.condicaoPneus === 'Péssima' ||
    rel.limpezaCarro === 'Péssima' ||
    rel.educacao === 'Má' ||
    rel.aparenciaMotorista === 'Má';

  return {
    pontuacaoPct: Math.round((pontos / maxPontos) * 100),
    temProblemaCritico,
    alertas,
  };
}

export interface TransporteFinanceiroAuditoria {
  totalPrevistoCongregacoes: number;
  totalComprovantesEnviados: number;
  totalFretamentoEmpresas: number;
  saldoSobraObraMundial: number;
  congregacoesPendentesComprovante: number;
  vagasCaronasDisponiveis: number;
  equipamentosPendentesDevolucao: number;
  relatoriosQualidadeComAlerta: number;
}

export function computeTransporteAuditoria(
  congregacoes: Congregacao[],
  onibusList: TransporteOnibus[],
  caronas: TransporteCarona[],
  qualidades: TransporteQualidadeRelatorio[],
  equipamentos: TransporteEquipamentoCO30[],
): TransporteFinanceiroAuditoria {
  const totalPrevistoCongregacoes = congregacoes.reduce(
    (acc, c) => acc + (Number(c.vagasReservadasOnibus) || 0) * (Number(c.valorPassagemUnitario) || 0),
    0,
  );
  const totalComprovantesEnviados = congregacoes
    .filter((c) => c.comprovanteStatus === 'Enviado' || c.comprovanteStatus === 'Auditado')
    .reduce((acc, c) => acc + (Number(c.vagasReservadasOnibus) || 0) * (Number(c.valorPassagemUnitario) || 0), 0);
  const totalFretamentoEmpresas = onibusList.reduce((acc, o) => acc + (Number(o.valorFretamento) || 0), 0);
  const saldoSobraObraMundial = Math.max(0, totalComprovantesEnviados - totalFretamentoEmpresas);
  const congregacoesPendentesComprovante = congregacoes.filter(
    (c) => (Number(c.vagasReservadasOnibus) || 0) > 0 && c.comprovanteStatus === 'Pendente',
  ).length;
  const vagasCaronasDisponiveis = caronas.reduce(
    (acc, car) => acc + Math.max(0, (Number(car.vagasTotais) || 0) - (Number(car.vagasOcupadas) || 0)),
    0,
  );
  const equipamentosPendentesDevolucao = equipamentos.filter((e) => e.status !== 'Devolvido ao Dono').length;
  const relatoriosQualidadeComAlerta = qualidades.filter((q) => evaluateQualidadeRelatorio(q).temProblemaCritico).length;

  return {
    totalPrevistoCongregacoes,
    totalComprovantesEnviados,
    totalFretamentoEmpresas,
    saldoSobraObraMundial,
    congregacoesPendentesComprovante,
    vagasCaronasDisponiveis,
    equipamentosPendentesDevolucao,
    relatoriosQualidadeComAlerta,
  };
}

/**
 * Gera texto padrão de anúncio / WhatsApp para o Coordenador de Transporte da Congregação (SCTCong.pdf).
 */
export function buildSctAnuncioCongregacaoTexto(params: {
  eventoTitulo: string;
  dataEvento: string;
  congregacaoNome: string;
  valorPassagem: number;
  coordenadorNome: string;
  horarioSaida?: string;
  pontoSaida?: string;
}): string {
  const valorFmt = params.valorPassagem.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  return [
    `🚌 *Sistema Coordenado de Transporte (SCT) — ${params.eventoTitulo}*`,
    `📅 Data: ${params.dataEvento} • Congregação: ${params.congregacaoNome}`,
    `💰 Valor exato da passagem: *${valorFmt}* (não reembolsável em desistência de última hora).`,
    params.horarioSaida ? `⏰ Saída prevista: ${params.horarioSaida}${params.pontoSaida ? ` — ${params.pontoSaida}` : ''}` : '',
    `👤 Coordenador de Transporte local: ${params.coordenadorNome || 'Designado pelos anciãos'}`,
    `📋 *Lembretes obrigatórios (SCTCong):*`,
    `• Levar o MESMO documento oficial com foto informado na lista de passageiros.`,
    `• Levar o cartão Diretivas Antecipadas (dpa) atualizado.`,
    `• Crianças de 0 a 5 anos no colo não pagam (levar Certidão de Nascimento). Menores de 12 anos desacompanhados dos pais precisam de autorização com firma reconhecida.`,
    `• Irmãos com carro próprio também podem oferecer vagas de carona (apoio voluntário às despesas da viagem).`,
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * Gera a próxima etiqueta alfanumérica do CO-30 (ex.: 10A, 10B, 10C) ou numérica simples em lote.
 */
export function buildNextCO30Etiqueta(
  existing: TransporteEquipamentoCO30[],
  numeroRegistro: number,
  emLote: boolean,
): string {
  if (emLote) return String(numeroRegistro);
  const sameNum = existing.filter((e) => e.numeroRegistro === numeroRegistro);
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const suffix = letters[sameNum.length % letters.length];
  return `${numeroRegistro}${suffix}`;
}
