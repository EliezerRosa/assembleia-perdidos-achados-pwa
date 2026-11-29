import { describe, expect, it } from 'vitest';
import {
  buildDefaultGuarapariCleaningCards,
  buildDefaultVistoriaFinal,
  computeEstoqueSaldo,
  computeLimpezaKpis,
} from '../services/limpezaService';
import type { LimpezaEstoqueItem, LimpezaRondaSanitario } from '../types/domain';

describe('limpezaService', () => {
  it('instancia as 9 fichas oficiais de Guarapari (Março/26) e a Vistoria Final de 18 itens', () => {
    const fichas = buildDefaultGuarapariCleaningCards('evt_1');
    expect(fichas).toHaveLength(9);
    expect(fichas.map((f) => f.fichaCodigo)).toContain('AUDITORIO');
    expect(fichas.map((f) => f.fichaCodigo)).toContain('CUIDADOS_INFANTIS');
    expect(fichas.map((f) => f.fichaCodigo)).toContain('VESTIARIOS');

    const vistoria = buildDefaultVistoriaFinal('evt_1', 'ES-005', '2026-11-29');
    expect(vistoria.itensVistoria).toHaveLength(18);
  });

  it('calcula saldo e alerta de baixo estoque de higiene/limpeza', () => {
    expect(computeEstoqueSaldo({ qtdInicial: 20, qtdUsada: 16, estoqueMinimo: 5 })).toEqual({
      qtdFinal: 4,
      baixoEstoque: true,
    });
    expect(computeEstoqueSaldo({ qtdInicial: 20, qtdUsada: 5, estoqueMinimo: 5 })).toEqual({
      qtdFinal: 15,
      baixoEstoque: false,
    });
  });

  it('consolida KPIs de fichas, rondas com alerta, estoque e progresso da vistoria', () => {
    const fichas = buildDefaultGuarapariCleaningCards('evt_1');
    fichas[0].status = 'Concluída';
    const vistoria = buildDefaultVistoriaFinal('evt_1', 'ES-005', '2026-11-29');
    vistoria.itensVistoria.slice(0, 9).forEach((i) => (i.concluido = true));
    vistoria.formPerdidosEntregue = true;
    vistoria.formEstacionamentoEntregue = true;

    const rondas: LimpezaRondaSanitario[] = [
      {
        id: 'r1',
        eventoId: 'evt_1',
        sanitarioNome: 'WC Masc',
        horaRonda: '10:00',
        responsavelNome: 'Vol',
        reposicaoOk: false,
        encanamentoSemVazamento: true,
        semCriancasBrincando: true,
        lixoRetirado: true,
        observacoes: '',
        createdAt: '',
        updatedAt: '',
      },
    ];
    const estoque: LimpezaEstoqueItem[] = [
      {
        id: 'e1',
        eventoId: 'evt_1',
        produto: 'Papel Toalha',
        unidade: 'Fardos',
        qtdInicial: 10,
        qtdUsada: 9,
        qtdFinal: 1,
        estoqueMinimo: 3,
        localArmazenamento: 'Sala',
        observacoes: '',
        createdAt: '',
        updatedAt: '',
      },
    ];

    const kpis = computeLimpezaKpis(fichas, rondas, estoque, vistoria);
    expect(kpis.fichasConcluidas).toBe(1);
    expect(kpis.rondasComAlerta).toBe(1);
    expect(kpis.itensBaixoEstoque).toBe(1);
    expect(kpis.vistoriaProgressoPct).toBe(50);
    expect(kpis.formulariosEntreguesCount).toBe(2);
  });
});
