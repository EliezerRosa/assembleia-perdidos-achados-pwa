import { FICHAS_LIMPEZA_GUARAPARI, VISTORIA_FINAL_18_ITENS } from '../constants/catalog';
import type {
  LimpezaEstoqueItem,
  LimpezaFichaExecucao,
  LimpezaRondaSanitario,
  VistoriaFinalRegistro,
} from '../types/domain';
import { generateId } from './trackingService';

/**
 * Instancia as 9 Fichas de Limpeza oficiais do Manual de Funcionamento SA Guarapari [Março-26]
 * (pp. 22–30) para um evento específico.
 */
export function buildDefaultGuarapariCleaningCards(eventoId: string): LimpezaFichaExecucao[] {
  const now = new Date().toISOString();
  return FICHAS_LIMPEZA_GUARAPARI.map((tpl) => ({
    id: generateId('lmp'),
    eventoId,
    fichaCodigo: tpl.codigo,
    setorNome: tpl.setorNome,
    voluntariosPrevistos: tpl.voluntariosPrevistos,
    momento: tpl.momento,
    corPanoPrincipal: tpl.corPanoPrincipal,
    alertaSeguranca: tpl.alertaSeguranca,
    congregacaoOuEquipe: '',
    coordenadorNome: '',
    coordenadorTelefone: '',
    kitMateriais: tpl.kit.map((k) => ({
      descricao: k.descricao,
      quantidade: k.quantidade,
      retirado: false,
      devolvido: false,
    })),
    etapas: tpl.etapas.map((texto, idx) => ({
      id: `${tpl.codigo.toLowerCase()}_et_${idx + 1}`,
      texto,
      concluido: false,
    })),
    status: 'Pendente',
    observacoes: '',
    createdAt: now,
    updatedAt: now,
  }));
}

/**
 * Cria a Vistoria Final de 18 itens oficiais (Manual SA Guarapari [Março-26], p. 19)
 * vinculada ao evento.
 */
export function buildDefaultVistoriaFinal(
  eventoId: string,
  circuitoCongresso: string,
  dataVistoria: string,
): VistoriaFinalRegistro {
  return {
    id: generateId('vst'),
    eventoId,
    circuitoCongresso,
    dataVistoria,
    responsavelEvento: '',
    plantonistaSA: '',
    itensVistoria: VISTORIA_FINAL_18_ITENS.map((texto, idx) => ({
      id: `vst_item_${idx + 1}`,
      texto,
      concluido: false,
    })),
    formEventoEntregue: false,
    formPerdidosEntregue: false,
    formEstacionamentoEntregue: false,
    formInspecaoEntregue: false,
    formProblemasEntregue: false,
    problemasEncontrados: [],
    observacoesGerais: '',
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Calcula saldo final e alerta de reposição do estoque de higiene/limpeza (S-330 / CO-1 §36).
 */
export function computeEstoqueSaldo(item: Pick<LimpezaEstoqueItem, 'qtdInicial' | 'qtdUsada' | 'estoqueMinimo'>): {
  qtdFinal: number;
  baixoEstoque: boolean;
} {
  const qtdFinal = Math.max(0, (Number(item.qtdInicial) || 0) - (Number(item.qtdUsada) || 0));
  return {
    qtdFinal,
    baixoEstoque: qtdFinal <= (Number(item.estoqueMinimo) || 0),
  };
}

export interface LimpezaKpis {
  totalFichas: number;
  fichasConcluidas: number;
  fichasPendentes: number;
  totalVoluntariosPrevistos: number;
  rondasRegistradas: number;
  rondasComAlerta: number;
  itensBaixoEstoque: number;
  vistoriaProgressoPct: number;
  formulariosEntreguesCount: number;
}

export function computeLimpezaKpis(
  fichas: LimpezaFichaExecucao[],
  rondas: LimpezaRondaSanitario[],
  estoque: LimpezaEstoqueItem[],
  vistoria?: VistoriaFinalRegistro,
): LimpezaKpis {
  const fichasConcluidas = fichas.filter((f) => f.status === 'Concluída').length;
  const totalVoluntariosPrevistos = fichas.reduce((acc, f) => acc + (Number(f.voluntariosPrevistos) || 0), 0);
  const rondasComAlerta = rondas.filter(
    (r) => !r.reposicaoOk || !r.encanamentoSemVazamento || !r.semCriancasBrincando || !r.lixoRetirado,
  ).length;
  const itensBaixoEstoque = estoque.filter((e) => computeEstoqueSaldo(e).baixoEstoque).length;

  let vistoriaProgressoPct = 0;
  let formulariosEntreguesCount = 0;
  if (vistoria) {
    const okCount = vistoria.itensVistoria.filter((i) => i.concluido).length;
    vistoriaProgressoPct =
      vistoria.itensVistoria.length > 0 ? Math.round((okCount / vistoria.itensVistoria.length) * 100) : 0;
    formulariosEntreguesCount = [
      vistoria.formEventoEntregue,
      vistoria.formPerdidosEntregue,
      vistoria.formEstacionamentoEntregue,
      vistoria.formInspecaoEntregue,
      vistoria.formProblemasEntregue,
    ].filter(Boolean).length;
  }

  return {
    totalFichas: fichas.length,
    fichasConcluidas,
    fichasPendentes: fichas.length - fichasConcluidas,
    totalVoluntariosPrevistos,
    rondasRegistradas: rondas.length,
    rondasComAlerta,
    itensBaixoEstoque,
    vistoriaProgressoPct,
    formulariosEntreguesCount,
  };
}
