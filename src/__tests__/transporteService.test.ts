import { describe, expect, it } from 'vitest';
import {
  buildNextCO30Etiqueta,
  buildSctAnuncioCongregacaoTexto,
  computeOnibusOcupacao,
  computeTransporteAuditoria,
  evaluateQualidadeRelatorio,
} from '../services/transporteService';
import type {
  Congregacao,
  TransporteEquipamentoCO30,
  TransporteOnibus,
  TransportePassageiro,
  TransporteQualidadeRelatorio,
} from '../types/domain';

describe('transporteService', () => {
  it('não conta crianças 0–5 anos (colo gratuito) como assento ocupado e alerta menor <12 sem autorização', () => {
    const bus: TransporteOnibus = {
      id: 'b1',
      eventoId: 'evt_1',
      numeroOnibus: 'ÔNIBUS 1',
      diaParte: 'Sábado',
      empresa: 'Empresa Demo',
      crfOuAntt: 'CRF-1',
      crfValidade: '',
      placas: 'AAA-1111',
      motoristaNome: 'Mot',
      motoristaTelefone: '',
      capacidade: 2,
      valorFretamento: 1000,
      valorPassagemUnitario: 35,
      horarioRetornoPrevisto: '17:00',
      destinoLocal: 'SA',
      trechosCongregacoes: [],
      placaCongregacaoVisivel: true,
      motoristaCondicoesOk: true,
      vistoriaIdaOk: false,
      vistoriaVoltaOk: false,
      observacoes: '',
      createdAt: '',
      updatedAt: '',
    };

    const passageiros: TransportePassageiro[] = [
      {
        id: 'p1',
        eventoId: 'evt_1',
        onibusId: 'b1',
        congregacaoNome: 'Cong A',
        nome: 'Adulto 1',
        documentoTipo: 'RG',
        documentoNumero: '1',
        faixaEtaria: 'Adulto/Jovem',
        responsavelMenor12: '',
        autorizacaoMenorOk: true,
        dpaLembrado: true,
        pagoReciboS24: true,
        embarcouIda: true,
        embarcouVolta: false,
        createdAt: '',
        updatedAt: '',
      },
      {
        id: 'p2',
        eventoId: 'evt_1',
        onibusId: 'b1',
        congregacaoNome: 'Cong A',
        nome: 'Criança 8 anos',
        documentoTipo: 'Certidão',
        documentoNumero: '2',
        faixaEtaria: 'Criança 6-12 (paga)',
        responsavelMenor12: 'Tio João',
        autorizacaoMenorOk: false,
        dpaLembrado: true,
        pagoReciboS24: true,
        embarcouIda: true,
        embarcouVolta: false,
        createdAt: '',
        updatedAt: '',
      },
      {
        id: 'p3',
        eventoId: 'evt_1',
        onibusId: 'b1',
        congregacaoNome: 'Cong A',
        nome: 'Bebê 3 anos',
        documentoTipo: 'Certidão',
        documentoNumero: '3',
        faixaEtaria: 'Criança 0-5 (colo gratuito)',
        responsavelMenor12: '',
        autorizacaoMenorOk: true,
        dpaLembrado: true,
        pagoReciboS24: true,
        embarcouIda: true,
        embarcouVolta: false,
        createdAt: '',
        updatedAt: '',
      },
    ];

    const oc = computeOnibusOcupacao(bus, passageiros);
    expect(oc.assentosPagantes).toBe(2);
    expect(oc.criancasColoGratuitas).toBe(1);
    expect(oc.lotacaoExcedida).toBe(false);
    expect(oc.menoresSemAutorizacao).toBe(1);
  });

  it('avalia os 9 critérios do Relatório de Controle de Qualidade e detecta infração grave', () => {
    const rel: TransporteQualidadeRelatorio = {
      id: 'q1',
      eventoId: 'evt_1',
      congregacaoNome: 'Cong A',
      empresa: 'Emp',
      numeroOnibus: 'ÔNIBUS 1',
      placas: 'AAA',
      capitaoNome: 'Cap',
      capitaoTelefone: '',
      motoristaNome: 'Mot',
      dataRelatorio: '2026-11-29',
      aparenciaMotorista: 'Boa',
      educacao: 'Boa',
      condicaoPneus: 'Boa',
      extintorDisponivel: true,
      problemasHorario: false,
      limpezaCarro: 'Boa',
      problemasEmbarque: false,
      trafegouAcostamento: true,
      velocidadePermitida: false,
      observacoesSugestoes: '',
      enviadoCoordenadorSct: false,
      createdAt: '',
      updatedAt: '',
    };

    const res = evaluateQualidadeRelatorio(rel);
    expect(res.temProblemaCritico).toBe(true);
    expect(res.alertas.length).toBeGreaterThanOrEqual(2);
  });

  it('calcula auditoria financeira SCT, gera texto SCTCong e gera etiqueta alfanumérica CO-30', () => {
    const congs: Congregacao[] = [
      {
        id: 'c1',
        eventoId: 'evt_1',
        nome: 'Cong A',
        cidadeEstado: 'Serra-ES',
        circuito: 'ES-005',
        coordenadorTransporteNome: 'Coord',
        coordenadorTransporteTelefone: '',
        ajudanteTransporteNome: '',
        vagasReservadasOnibus: 46,
        valorPassagemUnitario: 35,
        comprovanteStatus: 'Auditado',
        comprovanteReferencia: 'PIX',
        reciboS24Emitido: true,
        folhaS26Registrada: true,
        setorLimpezaDesignado: '',
        observacoes: '',
        createdAt: '',
        updatedAt: '',
      },
    ];
    const buses: TransporteOnibus[] = [
      {
        id: 'b1',
        eventoId: 'evt_1',
        numeroOnibus: 'ÔNIBUS 1',
        diaParte: 'Sábado',
        empresa: 'Emp',
        crfOuAntt: '',
        crfValidade: '',
        placas: '',
        motoristaNome: '',
        motoristaTelefone: '',
        capacidade: 46,
        valorFretamento: 1550,
        valorPassagemUnitario: 35,
        horarioRetornoPrevisto: '',
        destinoLocal: '',
        trechosCongregacoes: [],
        placaCongregacaoVisivel: true,
        motoristaCondicoesOk: true,
        vistoriaIdaOk: true,
        vistoriaVoltaOk: true,
        observacoes: '',
        createdAt: '',
        updatedAt: '',
      },
    ];

    const aud = computeTransporteAuditoria(congs, buses, [], [], []);
    expect(aud.totalComprovantesEnviados).toBe(1610);
    expect(aud.saldoSobraObraMundial).toBe(60);

    const texto = buildSctAnuncioCongregacaoTexto({
      eventoTitulo: 'Assembleia ES-005',
      dataEvento: '2026-11-29',
      congregacaoNome: 'Cong A',
      valorPassagem: 35,
      coordenadorNome: 'Irmão Coord',
    });
    expect(texto).toContain('Diretivas Antecipadas (dpa)');

    const existingEqp = [{ numeroRegistro: 10 }] as TransporteEquipamentoCO30[];
    expect(buildNextCO30Etiqueta(existingEqp, 10, false)).toBe('10B');
    expect(buildNextCO30Etiqueta(existingEqp, 10, true)).toBe('10');
  });
});
