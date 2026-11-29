import { describe, expect, it } from 'vitest';
import {
  buildDefaultCO24Setores,
  buildDefaultGuarapariSchedule,
  computeContagemResumo,
  computeIndicadoresKpis,
} from '../services/indicadoresService';
import type { ContagemAssistencia, EstacionamentoOcorrencia } from '../types/domain';

describe('indicadoresService', () => {
  it('gera a matriz Guarapari com 21 postos (4 turnos normais + 2 sub-turnos de intervalo para postos contínuos)', () => {
    const slots = buildDefaultGuarapariSchedule('evt_1');
    // 21 postos * 4 turnos normais = 84 + 4 postos contínuos * 2 sub-turnos de intervalo = 92
    expect(slots).toHaveLength(92);
    const intervaloSlots = slots.filter((s) => s.turno === '12:10-12:40' || s.turno === '12:40-13:20');
    expect(intervaloSlots).toHaveLength(8);
    expect(new Set(intervaloSlots.map((s) => s.postoCodigo))).toEqual(
      new Set(['BATISMO', 'PALCO-ENT', 'SALA-TEC', 'HALL-ONIBUS']),
    );
  });

  it('calcula o totalizador CO-24 (Presencial + Streaming) e taxa de ocupação corretamente', () => {
    const setores = buildDefaultCO24Setores();
    expect(setores).toHaveLength(10); // Setores A..J
    setores[0].contagem = 150;
    setores[1].contagem = 120;

    const contagem: ContagemAssistencia = {
      id: 'cnt_1',
      eventoId: 'evt_1',
      diaLabel: 'Sábado',
      sessao: 'Manhã',
      horaContagem: '10:45',
      capitaoResponsavel: 'Capitão Demo',
      setores,
      streamingAssistencia: 30,
      streamingCongregacoes: '2 congregações',
      anunciadaPresidente: false,
      observacoes: '',
      createdAt: '',
      updatedAt: '',
    };

    const res = computeContagemResumo(contagem);
    expect(res.totalPresencial).toBe(270);
    expect(res.totalStreaming).toBe(30);
    expect(res.totalGeral).toBe(300);
    expect(res.setoresPreenchidos).toBe(2);
    expect(res.taxaOcupacaoPct).toBeGreaterThan(0);
  });

  it('calcula KPIs de postos descobertos no intervalo e ocorrências abertas', () => {
    const slots = buildDefaultGuarapariSchedule('evt_1');
    slots[0].indicadorNome = 'Irmão Demo';
    slots[0].checkInPresente = true;
    slots[0].crachaEntregue = true;

    const ocorrencias: EstacionamentoOcorrencia[] = [
      {
        id: 'o1',
        eventoId: 'evt_1',
        dataHora: '08:00',
        tipo: 'Vaga PCD / Idoso',
        local: 'Pátio',
        descricao: 'Teste',
        placaOuEnvolvidos: '',
        providencia: '',
        responsavelRegistro: 'Op',
        acionouPrimeirosSocorros: false,
        avisouRepresentanteSA: false,
        status: 'Aberta',
        createdAt: '',
        updatedAt: '',
      },
    ];

    const kpis = computeIndicadoresKpis(slots, [], ocorrencias);
    expect(kpis.slotsDesignados).toBe(1);
    expect(kpis.intervaloCriticosSemCobertura).toBe(8);
    expect(kpis.ocorrenciasAbertas).toBe(1);
    expect(kpis.crachasEntregues).toBe(1);
  });
});
