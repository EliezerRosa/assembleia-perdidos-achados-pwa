import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bus,
  Car,
  CheckCircle2,
  ClipboardCheck,
  Download,
  MessageCircle,
  Package,
  PackageSearch,
  Plus,
  Printer,
  ShieldAlert,
  Trash2,
  Truck,
  Users,
} from 'lucide-react';
import {
  DEPARTAMENTOS_CONGRESSO,
  DIRECAO_SEGURA_ALERTAS,
  REGRAS_SCT_RESUMO,
} from '../../constants/catalog';
import { normalizePhoneForWhatsapp } from '../../services/presidenciaService';
import { generateId } from '../../services/trackingService';
import {
  buildNextCO30Etiqueta,
  buildSctAnuncioCongregacaoTexto,
  computeOnibusOcupacao,
  computeTransporteAuditoria,
  evaluateQualidadeRelatorio,
} from '../../services/transporteService';
import { useAppStore } from '../../store/useAppStore';
import type {
  Congregacao,
  DepartamentoCongresso,
  FaixaEtariaPassageiro,
  NotaQualidade4,
  NotaQualidadePessima,
  StatusEquipamentoCO30,
  TransporteEquipamentoCO30,
  TransportePassageiro,
} from '../../types/domain';
import { VoiceInput } from '../common/VoiceInput';

interface TransporteViewProps {
  mode: 'congregacoes' | 'onibus' | 'qualidade' | 'equipamentos';
}

const NOTAS_4: NotaQualidade4[] = ['Excelente', 'Boa', 'Regular', 'Má'];
const NOTAS_PESSIMA: NotaQualidadePessima[] = ['Excelente', 'Boa', 'Regular', 'Péssima'];
const STATUS_CO30: StatusEquipamentoCO30[] = [
  'Pedido Retirada (CO-31)',
  'Em Uso no Depto',
  'Devolvido ao Transporte',
  'Devolvido ao Dono',
];

function brl(v: number): string {
  return (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export const TransporteView: React.FC<TransporteViewProps> = ({ mode }) => {
  const {
    db,
    activeEvento,
    openNewItemModal,
    createCongregacao,
    updateCongregacao,
    deleteCongregacao,
    createTransporteOnibus,
    updateTransporteOnibus,
    deleteTransporteOnibus,
    createTransportePassageiro,
    updateTransportePassageiro,
    deleteTransportePassageiro,
    createTransporteCarona,
    updateTransporteCarona,
    deleteTransporteCarona,
    createTransporteQualidade,
    updateTransporteQualidade,
    deleteTransporteQualidade,
    createTransporteEquipamento,
    updateTransporteEquipamento,
    deleteTransporteEquipamento,
    notify,
  } = useAppStore();

  const evId = activeEvento?.id ?? '';

  const congregacoes = useMemo(
    () => (evId ? db.congregacoes.filter((c) => c.eventoId === evId) : db.congregacoes),
    [db.congregacoes, evId],
  );
  const onibusList = useMemo(
    () => (evId ? db.transporteOnibus.filter((b) => b.eventoId === evId) : db.transporteOnibus),
    [db.transporteOnibus, evId],
  );
  const passageiros = useMemo(
    () => (evId ? db.transportePassageiros.filter((p) => p.eventoId === evId) : db.transportePassageiros),
    [db.transportePassageiros, evId],
  );
  const caronas = useMemo(
    () => (evId ? db.transporteCaronas.filter((c) => c.eventoId === evId) : db.transporteCaronas),
    [db.transporteCaronas, evId],
  );
  const qualidades = useMemo(
    () => (evId ? db.transporteQualidade.filter((q) => q.eventoId === evId) : db.transporteQualidade),
    [db.transporteQualidade, evId],
  );
  const equipamentos = useMemo(
    () => (evId ? db.transporteEquipamentos.filter((e) => e.eventoId === evId) : db.transporteEquipamentos),
    [db.transporteEquipamentos, evId],
  );

  const auditoria = useMemo(
    () => computeTransporteAuditoria(congregacoes, onibusList, caronas, qualidades, equipamentos),
    [congregacoes, onibusList, caronas, qualidades, equipamentos],
  );

  /* --- FORM STATES: CONGREGAÇÃO & CARONA --- */
  const [showNewCong, setShowNewCong] = useState(false);
  const [cNome, setCNome] = useState('');
  const [cCidade, setCCidade] = useState('Serra - ES');
  const [cCoord, setCCoord] = useState('');
  const [cTel, setCTel] = useState('');
  const [cAjud, setCAjud] = useState('');
  const [cVagas, setCVagas] = useState(20);
  const [cValor, setCValor] = useState(35);
  const [cSetorLimp, setCSetorLimp] = useState('');

  const [showNewCarona, setShowNewCarona] = useState(false);
  const [carCong, setCarCong] = useState('');
  const [carMot, setCarMot] = useState('');
  const [carTel, setCarTel] = useState('');
  const [carVeic, setCarVeic] = useState('');
  const [carVagas, setCarVagas] = useState(4);
  const [carPonto, setCarPonto] = useState('');
  const [carHora, setCarHora] = useState('07:00');
  const [carRateio, setCarRateio] = useState(true);

  /* --- FORM STATES: ÔNIBUS & ASSENTOS (SH-PLANILHA) --- */
  const [selectedOnibusId, setSelectedOnibusId] = useState<string>('');
  const activeOnibus = useMemo(
    () => onibusList.find((b) => b.id === selectedOnibusId) ?? onibusList[0] ?? null,
    [onibusList, selectedOnibusId],
  );
  const [showNewBus, setShowNewBus] = useState(false);
  const [bNum, setBNum] = useState('');
  const [bDia, setBDia] = useState('Sábado • Parte B');
  const [bEmp, setBEmp] = useState('');
  const [bCrf, setBCrf] = useState('');
  const [bPlacas, setBPlacas] = useState('');
  const [bCap, setBCap] = useState(46);
  const [bFret, setBFret] = useState(1550);
  const [bUnit, setBUnit] = useState(35);

  // Adicionar trecho de congregação compartilhada no ônibus
  const [showAddTrecho, setShowAddTrecho] = useState(false);
  const [tCong, setTCong] = useState('');
  const [tPrev, setTPrev] = useState(20);
  const [tHora, setTHora] = useState('07:00');
  const [tSaida, setTSaida] = useState('');
  const [tCapNome, setTCapNome] = useState('');
  const [tCapTel, setTCapTel] = useState('');
  const [tParadas, setTParadas] = useState('');

  // Adicionar passageiro na Planilha de Assentos (SH-Planilha)
  const [pNome, setPNome] = useState('');
  const [pDocTipo, setPDocTipo] = useState<TransportePassageiro['documentoTipo']>('RG');
  const [pDocNum, setPDocNum] = useState('');
  const [pCong, setPCong] = useState('');
  const [pFaixa, setPFaixa] = useState<FaixaEtariaPassageiro>('Adulto/Jovem');
  const [pRespMenor, setPRespMenor] = useState('');
  const [pAutMenor, setPAutMenor] = useState(true);
  const [pPago, setPPago] = useState(true);

  /* --- FORM STATES: CONTROLE DE QUALIDADE (SH-RELATÓRIO) --- */
  const [showNewQual, setShowNewQual] = useState(false);
  const [qBusId, setQBusId] = useState('');
  const [qCong, setQCong] = useState('');
  const [qEmp, setQEmp] = useState('');
  const [qNumBus, setQNumBus] = useState('');
  const [qPlacas, setQPlacas] = useState('');
  const [qCap, setQCap] = useState('');
  const [qCapTel, setQCapTel] = useState('');
  const [qMot, setQMot] = useState('');
  const [qApar, setQApar] = useState<NotaQualidade4>('Excelente');
  const [qEduc, setQEduc] = useState<NotaQualidade4>('Excelente');
  const [qPneus, setQPneus] = useState<NotaQualidadePessima>('Boa');
  const [qExt, setQExt] = useState(true);
  const [qHor, setQHor] = useState(false);
  const [qLimp, setQLimp] = useState<NotaQualidadePessima>('Boa');
  const [qEmb, setQEmb] = useState(false);
  const [qAcost, setQAcost] = useState(false);
  const [qVel, setQVel] = useState(true);
  const [qObs, setQObs] = useState('');

  /* --- FORM STATES: EQUIPAMENTOS CO-43 / CO-30 --- */
  const [showNewEqp, setShowNewEqp] = useState(false);
  const [eRegNum, setERegNum] = useState(12);
  const [eEmLote, setEEmLote] = useState(false);
  const [eDesc, setEDesc] = useState('');
  const [eQtd, setEQtd] = useState(1);
  const [eOrig, setEOrig] = useState<TransporteEquipamentoCO30['origemTipo']>('Emprestado (Irmão)');
  const [eDono, setEDono] = useState('');
  const [eTel, setETel] = useState('');
  const [eEnd, setEEnd] = useState('');
  const [eDepto, setEDepto] = useState<DepartamentoCongresso>('Indicadores');
  const [eValor, setEValor] = useState(0);
  const [eMot, setEMot] = useState('');
  const [ePlaca, setEPlaca] = useState('');

  const handleAddCongregacao = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evId || !cNome.trim()) return;
    createCongregacao({
      eventoId: evId,
      nome: cNome.trim(),
      cidadeEstado: cCidade.trim(),
      circuito: activeEvento?.circuito ?? '',
      coordenadorTransporteNome: cCoord.trim(),
      coordenadorTransporteTelefone: cTel.trim(),
      ajudanteTransporteNome: cAjud.trim(),
      vagasReservadasOnibus: cVagas,
      valorPassagemUnitario: cValor,
      comprovanteStatus: 'Pendente',
      comprovanteReferencia: '',
      reciboS24Emitido: false,
      folhaS26Registrada: false,
      setorLimpezaDesignado: cSetorLimp.trim(),
      observacoes: '',
    });
    setCNome('');
    setCCoord('');
    setCTel('');
    setCAjud('');
    setCSetorLimp('');
    setShowNewCong(false);
  };

  const handleAddCarona = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evId || !carMot.trim()) return;
    createTransporteCarona({
      eventoId: evId,
      congregacaoNome: carCong.trim() || congregacoes[0]?.nome || 'Congregação',
      motoristaNome: carMot.trim(),
      motoristaTelefone: carTel.trim(),
      veiculoModelo: carVeic.trim() || 'Carro particular',
      vagasTotais: carVagas,
      vagasOcupadas: 1,
      passageirosNomes: '',
      pontoSaida: carPonto.trim(),
      horaSaida: carHora,
      rateioDespesas: carRateio,
      observacoes: '',
    });
    setCarMot('');
    setCarTel('');
    setCarVeic('');
    setCarPonto('');
    setShowNewCarona(false);
  };

  const handleAddOnibus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evId) return;
    const novo = createTransporteOnibus({
      eventoId: evId,
      numeroOnibus: bNum.trim() || `ÔNIBUS ${onibusList.length + 1}`,
      diaParte: bDia.trim(),
      empresa: bEmp.trim() || 'Empresa Fretadora (CRF verificado)',
      crfOuAntt: bCrf.trim(),
      crfValidade: '',
      placas: bPlacas.trim(),
      motoristaNome: '',
      motoristaTelefone: '',
      capacidade: bCap,
      valorFretamento: bFret,
      valorPassagemUnitario: bUnit,
      horarioRetornoPrevisto: '17:00 (+1h pós-término)',
      destinoLocal: activeEvento?.local ?? 'Salão de Assembleias',
      trechosCongregacoes: [],
      placaCongregacaoVisivel: false,
      motoristaCondicoesOk: false,
      vistoriaIdaOk: false,
      vistoriaVoltaOk: false,
      observacoes: '',
    });
    setSelectedOnibusId(novo.id);
    setBNum('');
    setBEmp('');
    setBCrf('');
    setBPlacas('');
    setShowNewBus(false);
  };

  const handleAddTrecho = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOnibus || !tCong.trim()) return;
    const paradasArr = tParadas
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    updateTransporteOnibus({
      ...activeOnibus,
      trechosCongregacoes: [
        ...activeOnibus.trechosCongregacoes,
        {
          id: generateId('trc'),
          congregacaoNome: tCong.trim(),
          passageirosPrevistos: tPrev,
          horaSaida: tHora,
          saidaInicial: tSaida.trim(),
          capitaoNome: tCapNome.trim(),
          capitaoTelefone: tCapTel.trim(),
          paradas: paradasArr,
        },
      ],
    });
    setTCong('');
    setTSaida('');
    setTCapNome('');
    setTCapTel('');
    setTParadas('');
    setShowAddTrecho(false);
    notify('Congregação/rota vinculada ao ônibus!', 'success');
  };

  const handleAddPassageiro = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evId || !activeOnibus || !pNome.trim()) return;
    const busPass = passageiros.filter((p) => p.onibusId === activeOnibus.id);
    const pagantes = busPass.filter((p) => p.faixaEtaria !== 'Criança 0-5 (colo gratuito)').length;
    createTransportePassageiro({
      eventoId: evId,
      onibusId: activeOnibus.id,
      congregacaoNome: pCong.trim() || activeOnibus.trechosCongregacoes[0]?.congregacaoNome || '',
      assentoNumero: pFaixa === 'Criança 0-5 (colo gratuito)' ? undefined : pagantes + 1,
      nome: pNome.trim(),
      documentoTipo: pDocTipo,
      documentoNumero: pDocNum.trim(),
      faixaEtaria: pFaixa,
      responsavelMenor12: pRespMenor.trim(),
      autorizacaoMenorOk: pAutMenor,
      dpaLembrado: true,
      pagoReciboS24: pPago,
      embarcouIda: false,
      embarcouVolta: false,
    });
    setPNome('');
    setPDocNum('');
    setPRespMenor('');
  };

  const exportPlanilhaAssentosCsv = () => {
    if (!activeOnibus) return;
    const rows = passageiros.filter((p) => p.onibusId === activeOnibus.id);
    const header = ['Assento', 'Nome', 'TipoDoc', 'NumeroDoc', 'Congregacao', 'FaixaEtaria', 'ResponsavelMenor12', 'PagoS24'];
    const lines = [
      header.join(';'),
      ...rows.map((r) =>
        [
          r.assentoNumero ?? 'COLO',
          `"${r.nome.replace(/"/g, '""')}"`,
          r.documentoTipo,
          `"${r.documentoNumero}"`,
          `"${r.congregacaoNome}"`,
          `"${r.faixaEtaria}"`,
          `"${r.responsavelMenor12}"`,
          r.pagoReciboS24 ? 'SIM' : 'NAO',
        ].join(';'),
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SH_Planilha_Assentos_${activeOnibus.numeroOnibus.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Planilha de Assentos CSV exportada!', 'success');
  };

  const handleAddQualidade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evId) return;
    createTransporteQualidade({
      eventoId: evId,
      onibusId: qBusId || undefined,
      congregacaoNome: qCong.trim() || 'Congregação',
      empresa: qEmp.trim() || 'Empresa',
      numeroOnibus: qNumBus.trim() || 'ÔNIBUS',
      placas: qPlacas.trim(),
      capitaoNome: qCap.trim(),
      capitaoTelefone: qCapTel.trim(),
      motoristaNome: qMot.trim(),
      dataRelatorio: new Date().toISOString().slice(0, 10),
      aparenciaMotorista: qApar,
      educacao: qEduc,
      condicaoPneus: qPneus,
      extintorDisponivel: qExt,
      problemasHorario: qHor,
      limpezaCarro: qLimp,
      problemasEmbarque: qEmb,
      trafegouAcostamento: qAcost,
      velocidadePermitida: qVel,
      observacoesSugestoes: qObs.trim(),
      enviadoCoordenadorSct: false,
    });
    setQObs('');
    setShowNewQual(false);
  };

  const handleAddEquipamento = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evId || !eDesc.trim()) return;
    const etiqueta = buildNextCO30Etiqueta(equipamentos, eRegNum, eEmLote);
    createTransporteEquipamento({
      eventoId: evId,
      numeroRegistro: eRegNum,
      etiquetaCodigo: etiqueta,
      descricaoItem: eDesc.trim(),
      quantidade: eQtd,
      origemTipo: eOrig,
      donoNome: eDono.trim(),
      donoTelefone: eTel.trim(),
      enderecoDevolucao: eEnd.trim(),
      departamentoDestino: eDepto,
      valorEstimado: eValor,
      motoristaTransporte: eMot.trim(),
      placaCaminhao: ePlaca.trim(),
      status: 'Pedido Retirada (CO-31)',
      dataRetirada: new Date().toISOString().slice(0, 10),
      dataDevolucao: '',
      reciboAssinadoPor: '',
      observacoes: '',
    });
    setEDesc('');
    setShowNewEqp(false);
  };

  const activeBusPassageiros = useMemo(
    () => (activeOnibus ? passageiros.filter((p) => p.onibusId === activeOnibus.id) : []),
    [passageiros, activeOnibus],
  );
  const activeBusOcupacao = useMemo(
    () => (activeOnibus ? computeOnibusOcupacao(activeOnibus, activeBusPassageiros) : null),
    [activeOnibus, activeBusPassageiros],
  );

  return (
    <div className="space-y-4">
      {/* Cabeçalho */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            {mode === 'congregacoes' && 'Transporte (SCT) — Congregações, Comprovantes & Caronas'}
            {mode === 'onibus' && 'Transporte (SCT) — Ônibus, Trajetos & Planilha de Assentos'}
            {mode === 'qualidade' && 'Controle de Qualidade (SH-Relatório) & Direção Segura'}
            {mode === 'equipamentos' && 'Transporte de Equipamentos (CO-43 / CO-30 / CO-31)'}
          </h2>
          <p className="text-xs text-slate-500">
            Integrado a <strong>SCTCong.pdf</strong>, <strong>SH-Planilha_de_assentos</strong>,{' '}
            <strong>SH-Relatório_de_controle_de_qualidade</strong>, <strong>Direção Segura</strong> e{' '}
            <strong>CO-43</strong>.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openNewItemModal({ presetCategoria: 'Perdido' })}
            className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
          >
            <PackageSearch className="h-4 w-4" />
            Esquecido no Ônibus → Achados
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="touch-target inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Imprimir A4
          </button>
        </div>
      </div>

      {/* KPIs Consolidados SCT + Auditoria */}
      <div className="no-print grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Congregações / Ônibus</p>
          <p className="mt-0.5 text-xl font-black text-[#1e3a5f]">
            {congregacoes.length} / {onibusList.length}
          </p>
        </div>
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Comprovantes Pend.</p>
          <p
            className={`mt-0.5 text-xl font-black ${
              auditoria.congregacoesPendentesComprovante > 0 ? 'text-rose-600' : 'text-emerald-700'
            }`}
          >
            {auditoria.congregacoesPendentesComprovante}
          </p>
        </div>
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Recebido × Empresas</p>
          <p className="mt-0.5 text-sm font-black text-teal-800">
            {brl(auditoria.totalComprovantesEnviados)} / {brl(auditoria.totalFretamentoEmpresas)}
          </p>
          {auditoria.saldoSobraObraMundial > 0 && (
            <p className="text-[10px] font-bold text-amber-700">
              Sobra Obra Mundial: {brl(auditoria.saldoSobraObraMundial)}
            </p>
          )}
        </div>
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Vagas Carona Livres</p>
          <p className="mt-0.5 text-xl font-black text-sky-700">{auditoria.vagasCaronasDisponiveis}</p>
        </div>
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Qualid. Alerta / CO-30</p>
          <p className="mt-0.5 text-xl font-black text-amber-700">
            {auditoria.relatoriosQualidadeComAlerta} / {auditoria.equipamentosPendentesDevolucao}
          </p>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MODO 1: CONGREGAÇÕES VINCULADAS (SCTCong) & CARONAS SOLIDÁRIAS        */}
      {/* ===================================================================== */}
      {mode === 'congregacoes' && (
        <div className="space-y-4">
          {/* Lembretes Oficiais SCTCong */}
          <div className="no-print rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-slate-700">
            <p className="font-extrabold text-[#1e3a5f]">Regras Oficiais SCT — Vínculo Evento ↔ Congregação (SCTCong.pdf)</p>
            <ul className="mt-1.5 space-y-1">
              {REGRAS_SCT_RESUMO.map((r, i) => (
                <li key={i}>• {r}</li>
              ))}
            </ul>
          </div>

          {/* Lista de Congregações */}
          <div className="hc-card space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Users className="h-4 w-4 text-[#1e3a5f]" />
                Congregações do Circuito (Coordenador Local • Contas S-24/S-26 • Comprovante Único)
              </h3>
              <button
                type="button"
                onClick={() => setShowNewCong((v) => !v)}
                className="no-print inline-flex items-center gap-1.5 rounded-xl bg-[#1e3a5f] px-3.5 py-2 text-xs font-extrabold text-white"
              >
                <Plus className="h-4 w-4 text-amber-300" /> Nova Congregação
              </button>
            </div>

            {showNewCong && (
              <form onSubmit={handleAddCongregacao} className="no-print grid gap-3 rounded-2xl border border-sky-200 bg-sky-50/40 p-4 sm:grid-cols-4">
                <VoiceInput label="Nome da Congregação" value={cNome} onChange={setCNome} required />
                <VoiceInput label="Cidade / Estado" value={cCidade} onChange={setCCidade} />
                <VoiceInput label="Coordenador SCT Local" value={cCoord} onChange={setCCoord} />
                <VoiceInput label="WhatsApp Coordenador" value={cTel} onChange={setCTel} />
                <VoiceInput label="Ajudante Local" value={cAjud} onChange={setCAjud} />
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">Vagas Ônibus</label>
                  <input
                    type="number"
                    min={0}
                    value={cVagas}
                    onChange={(e) => setCVagas(Number(e.target.value) || 0)}
                    className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">Passagem (R$)</label>
                  <input
                    type="number"
                    min={0}
                    step="0.50"
                    value={cValor}
                    onChange={(e) => setCValor(Number(e.target.value) || 0)}
                    className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <VoiceInput label="Setor Limpeza (se houver)" value={cSetorLimp} onChange={setCSetorLimp} />
                <div className="flex justify-end gap-2 sm:col-span-4">
                  <button type="button" onClick={() => setShowNewCong(false)} className="rounded-xl border bg-white px-3 py-1.5 text-xs font-bold">
                    Cancelar
                  </button>
                  <button type="submit" className="rounded-xl bg-[#1e3a5f] px-4 py-1.5 text-xs font-extrabold text-white">
                    Salvar Congregação
                  </button>
                </div>
              </form>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              {congregacoes.map((c) => {
                const totalDevido = c.vagasReservadasOnibus * c.valorPassagemUnitario;
                const wa = normalizePhoneForWhatsapp(c.coordenadorTransporteTelefone);
                const msgAnuncio = buildSctAnuncioCongregacaoTexto({
                  eventoTitulo: activeEvento ? `${activeEvento.tipo} ${activeEvento.codigo}` : 'Evento',
                  dataEvento: activeEvento?.data ?? '—',
                  congregacaoNome: c.nome,
                  valorPassagem: c.valorPassagemUnitario,
                  coordenadorNome: c.coordenadorTransporteNome,
                });
                return (
                  <div key={c.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900">{c.nome}</h4>
                        <p className="text-[11px] text-slate-500">
                          {c.cidadeEstado} • Circuito {c.circuito || activeEvento?.circuito || '—'}
                        </p>
                      </div>
                      <select
                        value={c.comprovanteStatus}
                        onChange={(e) =>
                          updateCongregacao({
                            ...c,
                            comprovanteStatus: e.target.value as Congregacao['comprovanteStatus'],
                          })
                        }
                        className={`rounded-full px-2.5 py-1 text-[10px] font-black ${
                          c.comprovanteStatus === 'Auditado'
                            ? 'bg-emerald-600 text-white'
                            : c.comprovanteStatus === 'Enviado'
                              ? 'bg-sky-700 text-white'
                              : 'bg-rose-600 text-white'
                        }`}
                      >
                        <option value="Pendente">Comprovante Pendente</option>
                        <option value="Enviado">Comprovante Enviado</option>
                        <option value="Auditado">Auditado OK</option>
                      </select>
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
                      <p>
                        <strong>Coord. SCT:</strong> {c.coordenadorTransporteNome || '—'}
                      </p>
                      <p>
                        <strong>Ajudante:</strong> {c.ajudanteTransporteNome || '—'}
                      </p>
                      <p>
                        <strong>Vagas:</strong> {c.vagasReservadasOnibus} × {brl(c.valorPassagemUnitario)} ={' '}
                        <strong className="text-[#1e3a5f]">{brl(totalDevido)}</strong>
                      </p>
                      <p>
                        <strong>Limpeza:</strong> {c.setorLimpezaDesignado || '—'}
                      </p>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2">
                      <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                        <label className="inline-flex cursor-pointer items-center gap-1">
                          <input
                            type="checkbox"
                            checked={c.reciboS24Emitido}
                            onChange={(e) => updateCongregacao({ ...c, reciboS24Emitido: e.target.checked })}
                            className="h-3.5 w-3.5 accent-teal-700"
                          />
                          Recibo S-24
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-1">
                          <input
                            type="checkbox"
                            checked={c.folhaS26Registrada}
                            onChange={(e) => updateCongregacao({ ...c, folhaS26Registrada: e.target.checked })}
                            className="h-3.5 w-3.5 accent-teal-700"
                          />
                          Folha S-26
                        </label>
                      </div>
                      <div className="no-print flex items-center gap-1.5">
                        {wa && (
                          <a
                            href={`https://wa.me/${wa}?text=${encodeURIComponent(msgAnuncio)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white"
                          >
                            <MessageCircle className="h-3 w-3" /> Anúncio SCTCong
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => window.confirm(`Remover "${c.nome}"?`) && deleteCongregacao(c.id)}
                          className="rounded-lg bg-rose-50 p-1 text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {congregacoes.length === 0 && (
                <p className="py-4 text-center text-xs text-slate-500 md:col-span-2">
                  Nenhuma congregação cadastrada ainda.
                </p>
              )}
            </div>
          </div>

          {/* Caronas Solidárias (SCTCong) */}
          <div className="hc-card space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Car className="h-4 w-4 text-teal-700" />
                Caronas Solidárias (Carros Particulares — SCTCong)
              </h3>
              <button
                type="button"
                onClick={() => setShowNewCarona((v) => !v)}
                className="no-print inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-extrabold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Oferecer Carona
              </button>
            </div>

            {showNewCarona && (
              <form onSubmit={handleAddCarona} className="no-print grid gap-2.5 rounded-xl border border-teal-200 bg-teal-50/40 p-3 sm:grid-cols-4">
                <input
                  value={carCong}
                  onChange={(e) => setCarCong(e.target.value)}
                  placeholder="Congregação"
                  className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs"
                />
                <input
                  value={carMot}
                  onChange={(e) => setCarMot(e.target.value)}
                  placeholder="Motorista voluntário *"
                  className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs"
                  required
                />
                <input
                  value={carTel}
                  onChange={(e) => setCarTel(e.target.value)}
                  placeholder="WhatsApp"
                  className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs"
                />
                <input
                  value={carVeic}
                  onChange={(e) => setCarVeic(e.target.value)}
                  placeholder="Veículo (ex.: Sedan 4 vagas)"
                  className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs"
                />
                <input
                  value={carPonto}
                  onChange={(e) => setCarPonto(e.target.value)}
                  placeholder="Ponto de saída"
                  className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs sm:col-span-2"
                />
                <input
                  type="time"
                  value={carHora}
                  onChange={(e) => setCarHora(e.target.value)}
                  className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  max={7}
                  value={carVagas}
                  onChange={(e) => setCarVagas(Number(e.target.value) || 4)}
                  className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs"
                />
                <div className="flex items-center justify-between sm:col-span-4">
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold">
                    <input type="checkbox" checked={carRateio} onChange={(e) => setCarRateio(e.target.checked)} className="h-4 w-4" />
                    Caronistas apoiam despesas (combustível / pedágio)
                  </label>
                  <button type="submit" className="rounded-xl bg-teal-700 px-4 py-1.5 text-xs font-extrabold text-white">
                    Salvar Carona
                  </button>
                </div>
              </form>
            )}

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {caronas.map((car) => {
                const livres = Math.max(0, car.vagasTotais - car.vagasOcupadas);
                return (
                  <div key={car.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-900">{car.motoristaNome}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${livres > 0 ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'}`}>
                        {livres} vaga(s) livre(s)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {car.congregacaoNome} • {car.veiculoModelo} • Saída {car.horaSaida}
                    </p>
                    {car.pontoSaida && <p className="mt-1 text-[11px] text-slate-600">Local: {car.pontoSaida}</p>}
                    <div className="no-print mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateTransporteCarona({ ...car, vagasOcupadas: Math.max(0, car.vagasOcupadas - 1) })
                          }
                          className="rounded border bg-white px-2 py-0.5 font-bold"
                        >
                          -
                        </button>
                        <span className="font-bold">
                          {car.vagasOcupadas}/{car.vagasTotais}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateTransporteCarona({
                              ...car,
                              vagasOcupadas: Math.min(car.vagasTotais, car.vagasOcupadas + 1),
                            })
                          }
                          className="rounded border bg-white px-2 py-0.5 font-bold"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteTransporteCarona(car.id)}
                        className="rounded p-1 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODO 2: ÔNIBUS, TRAJETOS COMPARTILHADOS & PLANILHA DE ASSENTOS (SH)   */}
      {/* ===================================================================== */}
      {mode === 'onibus' && (
        <div className="space-y-4">
          {/* Seletor de Ônibus */}
          <div className="no-print flex flex-wrap items-center gap-2">
            {onibusList.map((bus) => {
              const oc = computeOnibusOcupacao(
                bus,
                passageiros.filter((p) => p.onibusId === bus.id),
              );
              const isSel = activeOnibus?.id === bus.id;
              return (
                <button
                  key={bus.id}
                  type="button"
                  onClick={() => setSelectedOnibusId(bus.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                    isSel
                      ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Bus className="h-3.5 w-3.5 text-amber-400" />
                  {bus.numeroOnibus} ({Math.max(oc.assentosPagantes, oc.previstosCongregacoes)}/{oc.capacidade})
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowNewBus((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-extrabold text-white"
            >
              <Plus className="h-4 w-4" /> Novo Ônibus
            </button>
          </div>

          {showNewBus && (
            <form onSubmit={handleAddOnibus} className="no-print hc-card grid gap-3 rounded-2xl border border-teal-300 bg-teal-50/40 p-4 sm:grid-cols-4">
              <input value={bNum} onChange={(e) => setBNum(e.target.value)} placeholder="Nº Ônibus (ex.: ÔNIBUS 3)" className="min-h-[38px] rounded-xl border bg-white px-3 text-xs" />
              <input value={bDia} onChange={(e) => setBDia(e.target.value)} placeholder="Dia / Parte" className="min-h-[38px] rounded-xl border bg-white px-3 text-xs" />
              <input value={bEmp} onChange={(e) => setBEmp(e.target.value)} placeholder="Empresa Fretadora" className="min-h-[38px] rounded-xl border bg-white px-3 text-xs" />
              <input value={bCrf} onChange={(e) => setBCrf(e.target.value)} placeholder="CRF Estadual / ANTT" className="min-h-[38px] rounded-xl border bg-white px-3 text-xs" />
              <input value={bPlacas} onChange={(e) => setBPlacas(e.target.value)} placeholder="Placas" className="min-h-[38px] rounded-xl border bg-white px-3 text-xs" />
              <input type="number" value={bCap} onChange={(e) => setBCap(Number(e.target.value) || 46)} placeholder="Capacidade" className="min-h-[38px] rounded-xl border bg-white px-3 text-xs" />
              <input type="number" value={bFret} onChange={(e) => setBFret(Number(e.target.value) || 0)} placeholder="Valor Fretamento R$" className="min-h-[38px] rounded-xl border bg-white px-3 text-xs" />
              <input type="number" value={bUnit} onChange={(e) => setBUnit(Number(e.target.value) || 0)} placeholder="Passagem Unit. R$" className="min-h-[38px] rounded-xl border bg-white px-3 text-xs" />
              <div className="flex justify-end gap-2 sm:col-span-4">
                <button type="button" onClick={() => setShowNewBus(false)} className="rounded-xl border bg-white px-3 py-1.5 text-xs font-bold">
                  Cancelar
                </button>
                <button type="submit" className="rounded-xl bg-[#1e3a5f] px-4 py-1.5 text-xs font-extrabold text-white">
                  Cadastrar Ônibus
                </button>
              </div>
            </form>
          )}

          {activeOnibus && activeBusOcupacao ? (
            <div className="space-y-4">
              {/* Ficha do Ônibus + Trajetos Compartilhados entre Congregações */}
              <div className="hc-card space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#1e3a5f] px-2 py-0.5 text-[11px] font-black text-white">
                        {activeOnibus.numeroOnibus}
                      </span>
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                        {activeOnibus.diaParte}
                      </span>
                      {activeBusOcupacao.lotacaoExcedida && (
                        <span className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-black text-white">
                          ⚠ LOTAÇÃO EXCEDIDA
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 text-base font-extrabold text-slate-900">
                      {activeOnibus.empresa} • Placas: {activeOnibus.placas || 'A definir'} • CRF/ANTT:{' '}
                      {activeOnibus.crfOuAntt || 'Conferir'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Destino: {activeOnibus.destinoLocal} • Retorno: {activeOnibus.horarioRetornoPrevisto} • Fretamento:{' '}
                      <strong>{brl(activeOnibus.valorFretamento)}</strong>
                    </p>
                  </div>
                  <div className="no-print flex gap-1.5">
                    <button
                      type="button"
                      onClick={exportPlanilhaAssentosCsv}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700"
                    >
                      <Download className="h-3.5 w-3.5" /> CSV Assentos
                    </button>
                    <button
                      type="button"
                      onClick={() => window.confirm(`Remover ${activeOnibus.numeroOnibus}?`) && deleteTransporteOnibus(activeOnibus.id)}
                      className="rounded-xl bg-rose-50 p-2 text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Checklist do Capitão do Ônibus */}
                <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-bold text-slate-800">
                  <span className="text-[10px] font-black uppercase text-[#1e3a5f] self-center">
                    Checklist Capitão:
                  </span>
                  {(
                    [
                      ['placaCongregacaoVisivel', 'Placa Congregação no Para-brisa'],
                      ['motoristaCondicoesOk', 'Motorista Apto / Sem Álcool no Retorno'],
                      ['vistoriaIdaOk', 'Vistoria Pertences (Ida)'],
                      ['vistoriaVoltaOk', 'Vistoria Pertences (Volta)'],
                    ] as const
                  ).map(([field, label]) => (
                    <label key={field} className="inline-flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={activeOnibus[field]}
                        onChange={(e) => updateTransporteOnibus({ ...activeOnibus, [field]: e.target.checked })}
                        className="h-4 w-4 accent-emerald-600"
                      />
                      {label}
                    </label>
                  ))}
                </div>

                {/* Congregações Compartilhando o Ônibus + Paradas Numeradas */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold uppercase text-slate-700">
                      Congregações & Roteiro de Paradas ({activeOnibus.trechosCongregacoes.length} congregação/ões •{' '}
                      {activeBusOcupacao.previstosCongregacoes}/{activeBusOcupacao.capacidade} previstos)
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowAddTrecho((v) => !v)}
                      className="no-print inline-flex items-center gap-1 rounded-lg bg-sky-700 px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      <Plus className="h-3 w-3" /> Compartilhar com Congregação
                    </button>
                  </div>

                  {showAddTrecho && (
                    <form onSubmit={handleAddTrecho} className="no-print grid gap-2 rounded-xl border border-sky-200 bg-sky-50/50 p-3 sm:grid-cols-3">
                      <input
                        list="cong-trecho-list"
                        value={tCong}
                        onChange={(e) => setTCong(e.target.value)}
                        placeholder="Congregação *"
                        className="min-h-[36px] rounded-xl border bg-white px-2.5 text-xs"
                        required
                      />
                      <datalist id="cong-trecho-list">
                        {congregacoes.map((c) => (
                          <option key={c.id} value={c.nome} />
                        ))}
                      </datalist>
                      <input type="number" value={tPrev} onChange={(e) => setTPrev(Number(e.target.value) || 0)} placeholder="Nº Passageiros" className="min-h-[36px] rounded-xl border bg-white px-2.5 text-xs" />
                      <input type="time" value={tHora} onChange={(e) => setTHora(e.target.value)} className="min-h-[36px] rounded-xl border bg-white px-2.5 text-xs" />
                      <input value={tSaida} onChange={(e) => setTSaida(e.target.value)} placeholder="Saída Inicial (endereço + referência)" className="min-h-[36px] rounded-xl border bg-white px-2.5 text-xs sm:col-span-3" />
                      <input value={tCapNome} onChange={(e) => setTCapNome(e.target.value)} placeholder="Capitão do Ônibus" className="min-h-[36px] rounded-xl border bg-white px-2.5 text-xs" />
                      <input value={tCapTel} onChange={(e) => setTCapTel(e.target.value)} placeholder="Telefone Capitão" className="min-h-[36px] rounded-xl border bg-white px-2.5 text-xs" />
                      <div />
                      <textarea
                        value={tParadas}
                        onChange={(e) => setTParadas(e.target.value)}
                        rows={2}
                        placeholder="Paradas durante o trajeto (uma por linha: 1ª parada..., 2ª parada...)"
                        className="rounded-xl border bg-white p-2 text-xs sm:col-span-3"
                      />
                      <div className="flex justify-end gap-2 sm:col-span-3">
                        <button type="button" onClick={() => setShowAddTrecho(false)} className="rounded-lg border bg-white px-3 py-1 text-xs">
                          Cancelar
                        </button>
                        <button type="submit" className="rounded-lg bg-sky-700 px-3 py-1 text-xs font-bold text-white">
                          Vincular Rota
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="grid gap-2.5 md:grid-cols-2">
                    {activeOnibus.trechosCongregacoes.map((t) => (
                      <div key={t.id} className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-[#1e3a5f]">
                            {t.congregacaoNome} ({t.passageirosPrevistos} pass.)
                          </span>
                          <span className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-black text-white">
                            Saída {t.horaSaida}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-700">
                          <strong>Início:</strong> {t.saidaInicial || '—'}
                        </p>
                        <p className="text-[11px] text-slate-600">
                          <strong>Capitão:</strong> {t.capitaoNome || '—'} {t.capitaoTelefone && `• ${t.capitaoTelefone}`}
                        </p>
                        {t.paradas.length > 0 && (
                          <ul className="mt-1.5 space-y-0.5 border-t border-slate-200 pt-1.5 text-[11px] text-slate-600">
                            {t.paradas.map((par, i) => (
                              <li key={i}>• {par}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* PLANILHA DE ASSENTOS NO ÔNIBUS (SH-Planilha_de_assentos_no_onibus_editavel.pdf) */}
              <div className="hc-card space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div>
                    <span className="rounded bg-teal-700 px-2 py-0.5 text-[10px] font-black text-white">
                      SH-PLANILHA DE ASSENTOS NO ÔNIBUS (ATÉ 63 LUGARES)
                    </span>
                    <h3 className="mt-1 text-sm font-extrabold text-slate-900">
                      Lista Nominal + Documento com Foto ({activeBusOcupacao.assentosPagantes} assentos pagantes +{' '}
                      {activeBusOcupacao.criancasColoGratuitas} colo 0–5 anos • Embarque Ida: {activeBusOcupacao.embarcadosIda} /
                      Volta: {activeBusOcupacao.embarcadosVolta})
                    </h3>
                  </div>
                  {activeBusOcupacao.menoresSemAutorizacao > 0 && (
                    <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-black text-rose-800">
                      ⚠ {activeBusOcupacao.menoresSemAutorizacao} menor(es) &lt;12 sem autorização
                    </span>
                  )}
                </div>

                {/* Form Rápido Novo Passageiro */}
                <form onSubmit={handleAddPassageiro} className="no-print grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12">
                  <input
                    value={pNome}
                    onChange={(e) => setPNome(e.target.value)}
                    placeholder="Nome completo do passageiro *"
                    className="min-h-[36px] rounded-xl border bg-white px-2.5 text-xs sm:col-span-4"
                    required
                  />
                  <select
                    value={pDocTipo}
                    onChange={(e) => setPDocTipo(e.target.value as TransportePassageiro['documentoTipo'])}
                    className="min-h-[36px] rounded-xl border bg-white px-2 text-xs font-bold sm:col-span-2"
                  >
                    <option value="RG">RG</option>
                    <option value="CPF">CPF</option>
                    <option value="Certidão">Certidão Nasc.</option>
                    <option value="CTPS">CTPS</option>
                  </select>
                  <input
                    value={pDocNum}
                    onChange={(e) => setPDocNum(e.target.value)}
                    placeholder="Nº Documento"
                    className="min-h-[36px] rounded-xl border bg-white px-2.5 text-xs sm:col-span-3"
                  />
                  <select
                    value={pFaixa}
                    onChange={(e) => setPFaixa(e.target.value as FaixaEtariaPassageiro)}
                    className="min-h-[36px] rounded-xl border bg-white px-2 text-xs font-bold sm:col-span-3"
                  >
                    <option value="Adulto/Jovem">Adulto / Jovem (paga)</option>
                    <option value="Criança 6-12 (paga)">Criança 6–12 (paga)</option>
                    <option value="Criança 0-5 (colo gratuito)">Criança 0–5 (colo grátis)</option>
                  </select>
                  <input
                    value={pCong}
                    onChange={(e) => setPCong(e.target.value)}
                    placeholder="Congregação"
                    className="min-h-[36px] rounded-xl border bg-white px-2.5 text-xs sm:col-span-3"
                  />
                  <input
                    value={pRespMenor}
                    onChange={(e) => setPRespMenor(e.target.value)}
                    placeholder="Se menor <12 sem pais: Responsável + Autorização"
                    className="min-h-[36px] rounded-xl border bg-white px-2.5 text-xs sm:col-span-4"
                  />
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold sm:col-span-2">
                    <input type="checkbox" checked={pPago} onChange={(e) => setPPago(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                    Pago (S-24)
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold sm:col-span-1">
                    <input type="checkbox" checked={pAutMenor} onChange={(e) => setPAutMenor(e.target.checked)} className="h-4 w-4 accent-sky-700" />
                    Aut.
                  </label>
                  <button
                    type="submit"
                    className="min-h-[36px] rounded-xl bg-[#1e3a5f] px-3 text-xs font-extrabold text-white sm:col-span-2"
                  >
                    + Assento
                  </button>
                </form>

                {/* Grade de Passageiros (3 colunas na impressão A4 para espelhar SH-Planilha!) */}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700">
                        <th className="p-2 text-center font-extrabold">#</th>
                        <th className="p-2 text-left font-extrabold">Nome Completo</th>
                        <th className="p-2 text-left font-extrabold">Documento</th>
                        <th className="p-2 text-left font-extrabold">Congregação / Faixa</th>
                        <th className="p-2 text-center font-extrabold">S-24 / Embarque</th>
                        <th className="no-print p-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeBusPassageiros.map((p, idx) => (
                        <tr key={p.id}>
                          <td className="p-2 text-center font-black text-slate-500">
                            {p.faixaEtaria === 'Criança 0-5 (colo gratuito)' ? 'COLO' : p.assentoNumero ?? idx + 1}
                          </td>
                          <td className="p-2 font-bold text-slate-900">
                            {p.nome}
                            {p.responsavelMenor12 && (
                              <span
                                className={`ml-1.5 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  p.autorizacaoMenorOk ? 'bg-sky-100 text-sky-900' : 'bg-rose-600 text-white'
                                }`}
                              >
                                &lt;12: {p.responsavelMenor12}
                              </span>
                            )}
                          </td>
                          <td className="p-2 font-mono text-[11px] text-slate-700">
                            {p.documentoTipo}: {p.documentoNumero || '—'}
                          </td>
                          <td className="p-2 text-slate-600">
                            {p.congregacaoNome} • <span className="text-[10px] font-bold">{p.faixaEtaria}</span>
                          </td>
                          <td className="p-2 text-center">
                            <div className="inline-flex gap-1">
                              <button
                                type="button"
                                onClick={() => updateTransportePassageiro({ ...p, pagoReciboS24: !p.pagoReciboS24 })}
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  p.pagoReciboS24 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                S-24
                              </button>
                              <button
                                type="button"
                                onClick={() => updateTransportePassageiro({ ...p, embarcouIda: !p.embarcouIda })}
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  p.embarcouIda ? 'bg-sky-700 text-white' : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                Ida
                              </button>
                              <button
                                type="button"
                                onClick={() => updateTransportePassageiro({ ...p, embarcouVolta: !p.embarcouVolta })}
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  p.embarcouVolta ? 'bg-teal-700 text-white' : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                Volta
                              </button>
                            </div>
                          </td>
                          <td className="no-print p-2 text-right">
                            <button
                              type="button"
                              onClick={() => deleteTransportePassageiro(p.id)}
                              className="rounded p-1 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {activeBusPassageiros.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-5 text-center text-slate-500">
                            Nenhum passageiro cadastrado neste ônibus ainda.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="hc-card rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
              <Bus className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              Cadastre um ônibus para organizar os trajetos compartilhados e a Planilha de Assentos.
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODO 3: CONTROLE DE QUALIDADE (SH-RELATÓRIO) & DIREÇÃO SEGURA         */}
      {/* ===================================================================== */}
      {mode === 'qualidade' && (
        <div className="space-y-4">
          {/* Informativo Direção Segura (Como evitar colisões com objetos fixos) */}
          <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
              <ShieldAlert className="h-4 w-4 text-amber-700" />
              Informativo Transportes — Direção Segura: Como Evitar Colisões com Objetos Fixos
            </h3>
            <p className="mt-1 text-xs italic text-slate-700">
              "Na maior parte do tempo, um motorista deve ver à frente, procurando informações que o alertem a possíveis
              riscos. Observe o local, o clima, os pedestres e possíveis animais na pista." (Despertai! 8/1/1999, pp. 7–11)
            </p>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
              {DIRECAO_SEGURA_ALERTAS.map((a) => (
                <div key={a.titulo} className="rounded-xl border border-amber-200 bg-white p-2.5 text-xs">
                  <p className="font-extrabold text-slate-900">{a.titulo}</p>
                  <p className="mt-0.5 text-[11px] text-slate-600">{a.detalhe}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="hc-card space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <ClipboardCheck className="h-4 w-4 text-teal-700" />
                  Relatórios de Controle de Qualidade (9 Critérios — SH-Relatório)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Preenchido pelo Capitão ao final do evento e enviado ao Coordenador do SCT (cópia ao Regional se houver problemas).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewQual((v) => !v)}
                className="no-print inline-flex items-center gap-1.5 rounded-xl bg-[#1e3a5f] px-3.5 py-2 text-xs font-extrabold text-white"
              >
                <Plus className="h-4 w-4 text-amber-300" /> Novo Relatório Qualidade
              </button>
            </div>

            {showNewQual && (
              <form onSubmit={handleAddQualidade} className="no-print space-y-3 rounded-2xl border border-sky-200 bg-sky-50/50 p-4 text-xs">
                <div className="grid gap-2.5 sm:grid-cols-4">
                  <select
                    value={qBusId}
                    onChange={(e) => {
                      const b = onibusList.find((x) => x.id === e.target.value);
                      setQBusId(e.target.value);
                      if (b) {
                        setQEmp(b.empresa);
                        setQNumBus(b.numeroOnibus);
                        setQPlacas(b.placas);
                        setQMot(b.motoristaNome);
                        setQCong(b.trechosCongregacoes[0]?.congregacaoNome ?? '');
                        setQCap(b.trechosCongregacoes[0]?.capitaoNome ?? '');
                        setQCapTel(b.trechosCongregacoes[0]?.capitaoTelefone ?? '');
                      }
                    }}
                    className="min-h-[38px] rounded-xl border bg-white px-2.5 font-bold"
                  >
                    <option value="">— Puxar de Ônibus —</option>
                    {onibusList.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.numeroOnibus} ({b.empresa})
                      </option>
                    ))}
                  </select>
                  <input value={qCong} onChange={(e) => setQCong(e.target.value)} placeholder="Congregação" className="min-h-[38px] rounded-xl border bg-white px-2.5" />
                  <input value={qEmp} onChange={(e) => setQEmp(e.target.value)} placeholder="Empresa" className="min-h-[38px] rounded-xl border bg-white px-2.5" />
                  <input value={qNumBus} onChange={(e) => setQNumBus(e.target.value)} placeholder="Nº Ônibus" className="min-h-[38px] rounded-xl border bg-white px-2.5" />
                  <input value={qPlacas} onChange={(e) => setQPlacas(e.target.value)} placeholder="Placas" className="min-h-[38px] rounded-xl border bg-white px-2.5" />
                  <input value={qCap} onChange={(e) => setQCap(e.target.value)} placeholder="Capitão do Ônibus" className="min-h-[38px] rounded-xl border bg-white px-2.5" />
                  <input value={qCapTel} onChange={(e) => setQCapTel(e.target.value)} placeholder="Fone Capitão" className="min-h-[38px] rounded-xl border bg-white px-2.5" />
                  <input value={qMot} onChange={(e) => setQMot(e.target.value)} placeholder="Nome do Motorista" className="min-h-[38px] rounded-xl border bg-white px-2.5" />
                </div>

                <div className="grid gap-2.5 sm:grid-cols-4">
                  <div>
                    <label className="font-bold text-slate-600">1. Aparência Motorista</label>
                    <select value={qApar} onChange={(e) => setQApar(e.target.value as NotaQualidade4)} className="mt-1 w-full rounded-xl border bg-white p-2">
                      {NOTAS_4.map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600">2. Educação</label>
                    <select value={qEduc} onChange={(e) => setQEduc(e.target.value as NotaQualidade4)} className="mt-1 w-full rounded-xl border bg-white p-2">
                      {NOTAS_4.map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600">3. Condição dos Pneus</label>
                    <select value={qPneus} onChange={(e) => setQPneus(e.target.value as NotaQualidadePessima)} className="mt-1 w-full rounded-xl border bg-white p-2">
                      {NOTAS_PESSIMA.map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600">6. Limpeza do Carro</label>
                    <select value={qLimp} onChange={(e) => setQLimp(e.target.value as NotaQualidadePessima)} className="mt-1 w-full rounded-xl border bg-white p-2">
                      {NOTAS_PESSIMA.map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-3 font-bold text-slate-700">
                  <label className="inline-flex items-center gap-1.5">
                    <input type="checkbox" checked={qExt} onChange={(e) => setQExt(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                    4. Extintor disponível (Sim)
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input type="checkbox" checked={qHor} onChange={(e) => setQHor(e.target.checked)} className="h-4 w-4 accent-rose-600" />
                    5. Houve problemas de horário?
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input type="checkbox" checked={qEmb} onChange={(e) => setQEmb(e.target.checked)} className="h-4 w-4 accent-rose-600" />
                    7. Problemas nos pontos embarque?
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input type="checkbox" checked={qAcost} onChange={(e) => setQAcost(e.target.checked)} className="h-4 w-4 accent-rose-600" />
                    8. Trafegou pelo acostamento?
                  </label>
                  <label className="inline-flex items-center gap-1.5 sm:col-span-2">
                    <input type="checkbox" checked={qVel} onChange={(e) => setQVel(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                    9. Velocidade dentro do permitido (desmarque se acima)
                  </label>
                </div>

                <VoiceInput label="Informações adicionais / sugestões" value={qObs} onChange={setQObs} multiline />

                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setShowNewQual(false)} className="rounded-xl border bg-white px-3 py-1.5 font-bold">
                    Cancelar
                  </button>
                  <button type="submit" className="rounded-xl bg-[#1e3a5f] px-4 py-1.5 font-extrabold text-white">
                    Salvar Relatório
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {qualidades.map((q) => {
                const av = evaluateQualidadeRelatorio(q);
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 text-xs ${
                      av.temProblemaCritico ? 'border-rose-300 bg-rose-50/60' : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-[#1e3a5f] px-2 py-0.5 text-[10px] font-black text-white">
                            {q.numeroOnibus} • {q.placas || 'S/ Placa'}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-black ${
                              av.temProblemaCritico ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
                            }`}
                          >
                            Nota: {av.pontuacaoPct}%
                          </span>
                          {av.temProblemaCritico && (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                              <AlertTriangle className="h-3 w-3" /> Enviar cópia ao Regional SCT
                            </span>
                          )}
                        </div>
                        <p className="mt-1 font-extrabold text-slate-900">
                          {q.empresa} — {q.congregacaoNome}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Capitão: {q.capitaoNome} • Motorista: {q.motoristaNome} • Data: {q.dataRelatorio}
                        </p>
                      </div>
                      <div className="no-print flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateTransporteQualidade({ ...q, enviadoCoordenadorSct: !q.enviadoCoordenadorSct })
                          }
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                            q.enviadoCoordenadorSct ? 'bg-emerald-600 text-white' : 'border bg-white text-slate-700'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {q.enviadoCoordenadorSct ? 'Enviado ao SCT' : 'Marcar Enviado'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTransporteQualidade(q.id)}
                          className="rounded p-1 text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 grid grid-cols-3 gap-1.5 text-[11px] sm:grid-cols-5">
                      <span>Aparência: <strong>{q.aparenciaMotorista}</strong></span>
                      <span>Educação: <strong>{q.educacao}</strong></span>
                      <span>Pneus: <strong>{q.condicaoPneus}</strong></span>
                      <span>Limpeza: <strong>{q.limpezaCarro}</strong></span>
                      <span>Extintor: <strong>{q.extintorDisponivel ? 'Sim' : 'NÃO'}</strong></span>
                      <span>Horário: <strong>{q.problemasHorario ? 'Problema' : 'OK'}</strong></span>
                      <span>Embarque: <strong>{q.problemasEmbarque ? 'Problema' : 'OK'}</strong></span>
                      <span>Acostamento: <strong>{q.trafegouAcostamento ? 'SIM (!)' : 'Não'}</strong></span>
                      <span>Velocidade: <strong>{q.velocidadePermitida ? 'Permitida' : 'ACIMA (!)'}</strong></span>
                    </div>
                    {q.observacoesSugestoes && (
                      <p className="mt-2 rounded-lg bg-white p-2 text-slate-700">{q.observacoesSugestoes}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODO 4: TRANSPORTE DE EQUIPAMENTOS (CO-43 / CO-30 / CO-31)            */}
      {/* ===================================================================== */}
      {mode === 'equipamentos' && (
        <div className="space-y-4">
          <div className="hc-card space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <Truck className="h-4 w-4 text-[#1e3a5f]" />
                  Registro de Equipamentos & Pedidos de Entrega (CO-43 / CO-30 / CO-31)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Etiquetagem automática por peça (<code>10A</code>, <code>10B</code>, <code>10C</code>) ou lote numérico.
                  Acompanhe da retirada até a assinatura de devolução ao dono.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewEqp((v) => !v)}
                className="no-print inline-flex items-center gap-1.5 rounded-xl bg-[#1e3a5f] px-3.5 py-2 text-xs font-extrabold text-white"
              >
                <Plus className="h-4 w-4 text-amber-300" /> Registrar CO-30
              </button>
            </div>

            {showNewEqp && (
              <form onSubmit={handleAddEquipamento} className="no-print grid gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/40 p-4 text-xs sm:grid-cols-4">
                <div>
                  <label className="font-bold text-slate-600">Nº Registro CO-30</label>
                  <input
                    type="number"
                    min={1}
                    value={eRegNum}
                    onChange={(e) => setERegNum(Number(e.target.value) || 1)}
                    className="mt-1 w-full rounded-xl border bg-white p-2"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-1.5 font-bold">
                    <input type="checkbox" checked={eEmLote} onChange={(e) => setEEmLote(e.target.checked)} className="h-4 w-4" />
                    Em Lote (sem letra A/B)
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-600">Descrição do Equipamento *</label>
                  <input
                    value={eDesc}
                    onChange={(e) => setEDesc(e.target.value)}
                    placeholder="Ex.: Rádio UHF / Mesa dobrável / Impressora"
                    className="mt-1 w-full rounded-xl border bg-white p-2"
                    required
                  />
                </div>
                <input type="number" min={1} value={eQtd} onChange={(e) => setEQtd(Number(e.target.value) || 1)} placeholder="Qtd" className="min-h-[38px] rounded-xl border bg-white px-2.5" />
                <select value={eOrig} onChange={(e) => setEOrig(e.target.value as TransporteEquipamentoCO30['origemTipo'])} className="min-h-[38px] rounded-xl border bg-white px-2.5 font-bold">
                  <option value="Emprestado (Irmão)">Emprestado (Irmão)</option>
                  <option value="Alugado (Empresa)">Alugado (Empresa)</option>
                  <option value="Associação Jurídica">Associação Jurídica</option>
                </select>
                <select value={eDepto} onChange={(e) => setEDepto(e.target.value as DepartamentoCongresso)} className="min-h-[38px] rounded-xl border bg-white px-2.5 font-bold">
                  {DEPARTAMENTOS_CONGRESSO.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <input type="number" min={0} value={eValor} onChange={(e) => setEValor(Number(e.target.value) || 0)} placeholder="Valor Estimado R$" className="min-h-[38px] rounded-xl border bg-white px-2.5" />
                <input value={eDono} onChange={(e) => setEDono(e.target.value)} placeholder="Dono / Proprietário" className="min-h-[38px] rounded-xl border bg-white px-2.5" />
                <input value={eTel} onChange={(e) => setETel(e.target.value)} placeholder="Telefone Dono" className="min-h-[38px] rounded-xl border bg-white px-2.5" />
                <input value={eEnd} onChange={(e) => setEEnd(e.target.value)} placeholder="Endereço de Devolução" className="min-h-[38px] rounded-xl border bg-white px-2.5 sm:col-span-2" />
                <input value={eMot} onChange={(e) => setEMot(e.target.value)} placeholder="Motorista Transporte" className="min-h-[38px] rounded-xl border bg-white px-2.5 sm:col-span-2" />
                <input value={ePlaca} onChange={(e) => setEPlaca(e.target.value)} placeholder="Placa Caminhão" className="min-h-[38px] rounded-xl border bg-white px-2.5" />
                <button type="submit" className="min-h-[38px] rounded-xl bg-[#1e3a5f] font-extrabold text-white">
                  Salvar CO-30
                </button>
              </form>
            )}

            <div className="space-y-2.5">
              {equipamentos.map((eq) => (
                <div key={eq.id} className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-amber-400 px-2 py-0.5 text-[11px] font-black text-slate-950">
                        <Package className="h-3 w-3" /> #{eq.etiquetaCodigo}
                      </span>
                      <span className="font-extrabold text-slate-900">
                        {eq.quantidade}× {eq.descricaoItem}
                      </span>
                      <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-900">
                        → {eq.departamentoDestino}
                      </span>
                    </div>
                    <div className="no-print flex items-center gap-1.5">
                      <select
                        value={eq.status}
                        onChange={(e) =>
                          updateTransporteEquipamento({
                            ...eq,
                            status: e.target.value as StatusEquipamentoCO30,
                            dataDevolucao:
                              e.target.value === 'Devolvido ao Dono'
                                ? new Date().toISOString().slice(0, 10)
                                : eq.dataDevolucao,
                          })
                        }
                        className={`rounded-lg px-2 py-1 text-[10px] font-black ${
                          eq.status === 'Devolvido ao Dono'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#1e3a5f] text-white'
                        }`}
                      >
                        {STATUS_CO30.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => deleteTransporteEquipamento(eq.id)}
                        className="rounded p-1 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">
                    <strong>Origem:</strong> {eq.origemTipo} • <strong>Dono:</strong> {eq.donoNome} ({eq.donoTelefone || '—'}) •{' '}
                    <strong>Devolver em:</strong> {eq.enderecoDevolucao || '—'}
                    {eq.valorEstimado > 0 && ` • Avaliado em ${brl(eq.valorEstimado)}`}
                  </p>
                </div>
              ))}
              {equipamentos.length === 0 && (
                <p className="py-5 text-center text-xs text-slate-500">Nenhum equipamento CO-30 registrado.</p>
              )}
            </div>
          </div>

          {/* Modelo Resumido da Declaração para Transporte (3 Vias — Associação Jurídica) */}
          <div className="hc-card rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-700">
            <h4 className="font-extrabold uppercase text-slate-900">
              Declaração para Transporte de Equipamentos (Associação Jurídica — 3 Vias)
            </h4>
            <p className="mt-1">
              Os itens acima são transportados gratuitamente para uso em eventos educativos e religiosos (anexar cópia do
              CNPJ da Associação e ATA da Diretoria; emitir em 3 vias: 1ª e 2ª para trânsito, 3ª para arquivo da Associação).
              Total avaliado listado: <strong>{brl(equipamentos.reduce((s, e) => s + (e.valorEstimado || 0), 0))}</strong>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
