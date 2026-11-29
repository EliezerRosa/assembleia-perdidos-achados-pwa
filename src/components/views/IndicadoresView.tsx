import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Car,
  ClipboardList,
  Clock,
  Edit3,
  MessageCircle,
  Plus,
  Printer,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  HORARIOS_ACESSO_GUARAPARI,
  POSTOS_GUARAPARI_PADRAO,
  PROTOCOLOS_EMERGENCIA_INDICADORES,
  TURN_FAIXAS_INDICADORES,
} from '../../constants/catalog';
import {
  buildDefaultCO24Setores,
  computeContagemResumo,
  computeIndicadoresKpis,
} from '../../services/indicadoresService';
import { normalizePhoneForWhatsapp } from '../../services/presidenciaService';
import { useAppStore } from '../../store/useAppStore';
import type {
  CategoriaPostoIndicador,
  ContagemAssistencia,
  FaixaTurnoIndicador,
  IndicadorEscalaSlot,
  TipoOcorrenciaIndicador,
  TurnoCongresso,
} from '../../types/domain';
import { VoiceInput } from '../common/VoiceInput';

interface IndicadoresViewProps {
  mode: 'mapa' | 'escala' | 'contagem' | 'estacionamento';
}

const TIPOS_OCORRENCIA: TipoOcorrenciaIndicador[] = [
  'Veículo / Estacionamento',
  'Vaga PCD / Idoso',
  'Ônibus / Embarque',
  'Pessoa Perdida (Pol. #56)',
  'Emergência Médica',
  'Pessoa Agitada / Ordem',
  'Alarme / Segurança',
  'Outro',
];

export const IndicadoresView: React.FC<IndicadoresViewProps> = ({ mode }) => {
  const {
    db,
    activeEvento,
    openNewItemModal,
    generateGuarapariSchedule,
    updateIndicadorSlot,
    createIndicadorSlot,
    deleteIndicadorSlot,
    createContagemAssistencia,
    updateContagemAssistencia,
    deleteContagemAssistencia,
    createEstacionamentoOcorrencia,
    updateEstacionamentoOcorrencia,
    deleteEstacionamentoOcorrencia,
    saveEstacionamentoStatus,
    notify,
  } = useAppStore();

  const evId = activeEvento?.id ?? '';

  const slots = useMemo(
    () => (evId ? db.indicadoresEscala.filter((s) => s.eventoId === evId) : db.indicadoresEscala),
    [db.indicadoresEscala, evId],
  );
  const contagens = useMemo(
    () => (evId ? db.contagensAssistencia.filter((c) => c.eventoId === evId) : db.contagensAssistencia),
    [db.contagensAssistencia, evId],
  );
  const ocorrencias = useMemo(
    () =>
      evId ? db.estacionamentoOcorrencias.filter((o) => o.eventoId === evId) : db.estacionamentoOcorrencias,
    [db.estacionamentoOcorrencias, evId],
  );
  const estStatus = useMemo(() => {
    const found = db.estacionamentoStatus.find((s) => s.eventoId === evId);
    return (
      found ?? {
        eventoId: evId,
        portoesAbertosHora: '07:30',
        coletesDisponiveis: 15,
        coletesEmUso: 0,
        conesDisponiveis: 20,
        vagasPcdOcupadas: 0,
        vagasPcdTotal: 14,
        onibusEstacionados: 0,
        areaExtraAtivada: false,
        rondaDuplaAtiva: false,
        observacoes: '',
        updatedAt: '',
      }
    );
  }, [db.estacionamentoStatus, evId]);

  const kpis = useMemo(
    () => computeIndicadoresKpis(slots, contagens, ocorrencias),
    [slots, contagens, ocorrencias],
  );

  // Estado da aba Mapa
  const [selectedPostoCodigo, setSelectedPostoCodigo] = useState<string>('SET-B');

  // Estado da aba Escala
  const [turnoFilter, setTurnoFilter] = useState<FaixaTurnoIndicador | 'TODOS'>('TODOS');
  const [catFilter, setCatFilter] = useState<CategoriaPostoIndicador | 'TODOS'>('TODOS');
  const [onlyUncovered, setOnlyUncovered] = useState(false);
  const [editingSlot, setEditingSlot] = useState<IndicadorEscalaSlot | null>(null);
  const [slotNome, setSlotNome] = useState('');
  const [slotCong, setSlotCong] = useState('');
  const [slotTel, setSlotTel] = useState('');
  const [slotCap, setSlotCap] = useState('');
  const [slotObs, setSlotObs] = useState('');

  // Estado da aba Contagem CO-24
  const [selectedContagemId, setSelectedContagemId] = useState<string>('');
  const [newDiaLabel, setNewDiaLabel] = useState('Sábado');
  const [newSessao, setNewSessao] = useState<TurnoCongresso>('Manhã');
  const [newHoraContagem, setNewHoraContagem] = useState('10:45');
  const [newCapitao, setNewCapitao] = useState('');
  const [showNewContagemForm, setShowNewContagemForm] = useState(false);

  // Estado da aba Estacionamento / Ocorrências
  const [showNewOco, setShowNewOco] = useState(false);
  const [ocoTipo, setOcoTipo] = useState<TipoOcorrenciaIndicador>('Veículo / Estacionamento');
  const [ocoHora, setOcoHora] = useState(() => new Date().toTimeString().slice(0, 5));
  const [ocoLocal, setOcoLocal] = useState('Estacionamento Principal');
  const [ocoDesc, setOcoDesc] = useState('');
  const [ocoEnv, setOcoEnv] = useState('');
  const [ocoProv, setOcoProv] = useState('');
  const [ocoPs, setOcoPs] = useState(false);
  const [ocoSa, setOcoSa] = useState(false);

  const activeContagem: ContagemAssistencia | null = useMemo(() => {
    if (contagens.length === 0) return null;
    return contagens.find((c) => c.id === selectedContagemId) ?? contagens[0];
  }, [contagens, selectedContagemId]);

  const latestCountBySetor = useMemo(() => {
    const map = new Map<string, number>();
    const latest = contagens[0];
    if (latest) {
      latest.setores.forEach((s) => map.set(`SET-${s.setorCodigo}`, s.contagem));
    }
    return map;
  }, [contagens]);

  const openEditSlot = (slot: IndicadorEscalaSlot) => {
    setEditingSlot(slot);
    setSlotNome(slot.indicadorNome);
    setSlotCong(slot.congregacao);
    setSlotTel(slot.telefone);
    setSlotCap(slot.capitaoNome);
    setSlotObs(slot.observacoes);
  };

  const handleSaveSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot) return;
    updateIndicadorSlot({
      ...editingSlot,
      indicadorNome: slotNome.trim(),
      congregacao: slotCong.trim(),
      telefone: slotTel.trim(),
      capitaoNome: slotCap.trim(),
      observacoes: slotObs.trim(),
    });
    notify(`Posto ${editingSlot.postoNome} (${editingSlot.turno}) atualizado!`, 'success');
    setEditingSlot(null);
  };

  const handleCreateContagem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evId) {
      notify('Selecione ou crie um evento primeiro.', 'warning');
      return;
    }
    const created = createContagemAssistencia({
      eventoId: evId,
      diaLabel: newDiaLabel.trim() || 'Dia 1',
      sessao: newSessao,
      horaContagem: newHoraContagem || '10:45',
      capitaoResponsavel: newCapitao.trim() || db.config.operadorPadrao,
      setores: buildDefaultCO24Setores(),
      streamingAssistencia: 0,
      streamingCongregacoes: '',
      anunciadaPresidente: false,
      observacoes: '',
    });
    setSelectedContagemId(created.id);
    setShowNewContagemForm(false);
  };

  const handleCreateOcorrencia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evId || !ocoDesc.trim()) {
      notify('Informe a descrição da ocorrência.', 'warning');
      return;
    }
    createEstacionamentoOcorrencia({
      eventoId: evId,
      dataHora: ocoHora,
      tipo: ocoTipo,
      local: ocoLocal.trim() || 'Área Externa',
      descricao: ocoDesc.trim(),
      placaOuEnvolvidos: ocoEnv.trim(),
      providencia: ocoProv.trim(),
      responsavelRegistro: db.config.operadorPadrao,
      acionouPrimeirosSocorros: ocoPs,
      avisouRepresentanteSA: ocoSa,
      status: 'Aberta',
    });
    setOcoDesc('');
    setOcoEnv('');
    setOcoProv('');
    setOcoPs(false);
    setOcoSa(false);
    setShowNewOco(false);
  };

  const filteredSlots = useMemo(() => {
    return slots.filter((s) => {
      if (turnoFilter !== 'TODOS' && s.turno !== turnoFilter) return false;
      if (catFilter !== 'TODOS' && s.categoriaPosto !== catFilter) return false;
      if (onlyUncovered && s.indicadorNome.trim().length > 0) return false;
      return true;
    });
  }, [slots, turnoFilter, catFilter, onlyUncovered]);

  const selectedPostoSlots = useMemo(
    () => slots.filter((s) => s.postoCodigo === selectedPostoCodigo),
    [slots, selectedPostoCodigo],
  );
  const selectedPostoTpl = POSTOS_GUARAPARI_PADRAO.find((p) => p.codigo === selectedPostoCodigo);

  const getPostoCoverageStats = (postoCodigo: string) => {
    const pSlots = slots.filter((s) => s.postoCodigo === postoCodigo);
    const filled = pSlots.filter((s) => s.indicadorNome.trim().length > 0).length;
    return { filled, total: pSlots.length };
  };

  const renderSlotEditModal = () => {
    if (!editingSlot) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs">
        <form
          onSubmit={handleSaveSlot}
          className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-[#1e3a5f] px-5 py-3.5 text-white">
            <div>
              <h3 className="text-sm font-extrabold">{editingSlot.postoNome}</h3>
              <p className="text-[11px] text-sky-200">Faixa: {editingSlot.turno}</p>
            </div>
            <button type="button" onClick={() => setEditingSlot(null)}>
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="space-y-3 p-5">
            {db.voluntarios.filter((v) => v.eventoId === evId && (v.departamento === 'Indicadores' || v.departamento === 'Estacionamentos')).length > 0 && (
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                  Puxar da Equipe Cadastrada
                </label>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const vol = db.voluntarios.find((v) => v.id === e.target.value);
                    if (vol) {
                      setSlotNome(vol.nome);
                      setSlotCong(vol.congregacao);
                      setSlotTel(vol.telefone);
                    }
                  }}
                  className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3 text-xs"
                >
                  <option value="">— Selecionar voluntário —</option>
                  {db.voluntarios
                    .filter((v) => v.eventoId === evId)
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.nome} ({v.congregacao} • {v.departamento})
                      </option>
                    ))}
                </select>
              </div>
            )}

            <VoiceInput label="Nome do Indicador" value={slotNome} onChange={setSlotNome} placeholder="Ex.: Irmão responsável pelo posto" />
            <div className="grid gap-3 sm:grid-cols-2">
              <VoiceInput label="Congregação" value={slotCong} onChange={setSlotCong} />
              <VoiceInput label="Telefone / WhatsApp" value={slotTel} onChange={setSlotTel} />
            </div>
            <VoiceInput label="Capitão de Área" value={slotCap} onChange={setSlotCap} />
            <VoiceInput label="Observações do Posto" value={slotObs} onChange={setSlotObs} multiline />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#1e3a5f] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#142944]"
              >
                Salvar Escala
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Cabeçalho KPI compartilhado */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            {mode === 'mapa' && 'Indicadores — Mapa Operacional (Guarapari)'}
            {mode === 'escala' && 'Indicadores — Escala de Turnos (21 Postos × 6 Faixas)'}
            {mode === 'contagem' && 'Contagem da Assistência — Cartão CO-24'}
            {mode === 'estacionamento' && 'Estacionamento (CO-65) & Emergências'}
          </h2>
          <p className="text-xs text-slate-500">
            Baseado em <strong>S-330</strong>, <strong>CO-1</strong>, <strong>CO-23</strong>, <strong>CO-24</strong>,{' '}
            <strong>CO-65</strong> e <strong>Manual SA Guarapari (Março/26)</strong>.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(mode === 'mapa' || mode === 'escala') && evId && (
            <button
              type="button"
              onClick={() => {
                if (slots.length === 0 || window.confirm('Regerar os 21 postos padrão de Guarapari para este evento?')) {
                  generateGuarapariSchedule(evId);
                }
              }}
              className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-teal-800"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              Gerar 21 Postos Guarapari
            </button>
          )}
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

      {/* KPI Cards */}
      <div className="no-print grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Turnos Cobertos</p>
          <p className="mt-0.5 text-xl font-black text-[#1e3a5f]">
            {kpis.slotsDesignados}/{kpis.totalSlots}
          </p>
        </div>
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Intervalo Descoberto</p>
          <p
            className={`mt-0.5 text-xl font-black ${
              kpis.intervaloCriticosSemCobertura > 0 ? 'text-rose-600' : 'text-emerald-700'
            }`}
          >
            {kpis.intervaloCriticosSemCobertura}
          </p>
        </div>
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Presentes / Crachá</p>
          <p className="mt-0.5 text-xl font-black text-teal-700">
            {kpis.presentesCheckIn} / {kpis.crachasEntregues}
          </p>
        </div>
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Pico Assistência</p>
          <p className="mt-0.5 text-xl font-black text-sky-700">{kpis.maiorAssistencia}</p>
        </div>
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Ocorrências Abertas</p>
          <p className={`mt-0.5 text-xl font-black ${kpis.ocorrenciasAbertas > 0 ? 'text-amber-600' : 'text-emerald-700'}`}>
            {kpis.ocorrenciasAbertas}
          </p>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MODO 1: MAPA INTERATIVO DE GUARAPARI (10 SETORES A-J + POSTOS)        */}
      {/* ===================================================================== */}
      {mode === 'mapa' && (
        <div className="space-y-4">
          {/* Horários oficiais Guarapari */}
          <div className="grid gap-2 sm:grid-cols-4">
            {HORARIOS_ACESSO_GUARAPARI.map((h) => (
              <div key={h.hora} className="hc-card rounded-xl border border-sky-200 bg-sky-50/70 p-3">
                <div className="flex items-center gap-1.5 text-xs font-black text-[#1e3a5f]">
                  <Clock className="h-3.5 w-3.5 text-teal-700" />
                  {h.hora} — {h.titulo}
                </div>
                <p className="mt-1 text-[11px] text-slate-600">{h.detalhe}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            {/* Planta Esquemática Interativa */}
            <div className="hc-card rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-7">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Planta Operacional — Auditório (Setores A–J) & Postos Críticos
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Toque em qualquer setor ou posto para ver a escala de turnos e designar indicadores (~87 previstos).
                  </p>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-900">
                  Crachá CO-19a • Nunca "segurança"
                </span>
              </div>

              {/* Zona Superior: Palco, Sala Técnica/Contas, Tanque Batismal */}
              <div className="mb-3 grid grid-cols-3 gap-2">
                {(['PALCO-ENT', 'SALA-TEC', 'BATISMO'] as const).map((cod) => {
                  const p = POSTOS_GUARAPARI_PADRAO.find((x) => x.codigo === cod)!;
                  const st = getPostoCoverageStats(cod);
                  const active = selectedPostoCodigo === cod;
                  return (
                    <button
                      key={cod}
                      type="button"
                      onClick={() => setSelectedPostoCodigo(cod)}
                      className={`rounded-xl border-2 p-2.5 text-left transition ${
                        active ? 'ring-2 ring-[#1e3a5f] border-[#1e3a5f] bg-slate-900 text-white' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.corHex }} />
                        <span className={`text-[10px] font-black ${active ? 'text-amber-300' : 'text-rose-700'}`}>
                          CONTÍNUO ({st.filled}/{st.total})
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs font-extrabold">{p.nome}</p>
                    </button>
                  );
                })}
              </div>

              {/* Auditório: 10 Setores Coloridos (2 fileiras de 5: A..E frente | F..J fundo) */}
              <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 p-3">
                <p className="mb-2 text-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                  ▲ FRENTE DO PALCO (AUDITÓRIO — 10 SETORES COLORIDOS) ▲
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {POSTOS_GUARAPARI_PADRAO.filter((p) => p.categoria === 'Auditorio').map((setor) => {
                    const st = getPostoCoverageStats(setor.codigo);
                    const count = latestCountBySetor.get(setor.codigo);
                    const active = selectedPostoCodigo === setor.codigo;
                    return (
                      <button
                        key={setor.codigo}
                        type="button"
                        onClick={() => setSelectedPostoCodigo(setor.codigo)}
                        className={`relative rounded-xl border-2 p-2.5 text-left transition ${
                          active
                            ? 'scale-[1.02] border-slate-900 bg-white shadow-md ring-2 ring-[#1e3a5f]'
                            : 'border-slate-200 bg-white hover:border-slate-400'
                        }`}
                      >
                        <div
                          className="mb-1.5 flex items-center justify-between rounded-lg px-2 py-1 text-white"
                          style={{ backgroundColor: setor.corHex }}
                        >
                          <span className="text-xs font-black">{setor.codigo.replace('SET-', 'Setor ')}</span>
                          <span className="text-[10px] font-bold">
                            {st.filled}/{st.total}
                          </span>
                        </div>
                        <p className="line-clamp-2 text-[10px] font-semibold text-slate-600">
                          {setor.codigo === 'SET-B'
                            ? 'Batizandos / Idosos / PCD'
                            : setor.codigo === 'SET-G'
                              ? 'Cabine de Som'
                              : `Cap. ~${setor.capacidadeAssentos}`}
                        </p>
                        {count !== undefined && (
                          <p className="mt-1 text-[10px] font-black text-teal-800">CO-24: {count} pess.</p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Entradas 01..06 + Corredores + Hall/Ônibus */}
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {POSTOS_GUARAPARI_PADRAO.filter(
                  (p) => p.categoria === 'Entrada' || p.categoria === 'Corredor' || p.categoria === 'Onibus',
                ).map((p) => {
                  const st = getPostoCoverageStats(p.codigo);
                  const active = selectedPostoCodigo === p.codigo;
                  return (
                    <button
                      key={p.codigo}
                      type="button"
                      onClick={() => setSelectedPostoCodigo(p.codigo)}
                      className={`rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                        active
                          ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="truncate font-extrabold">{p.nome}</span>
                        <span className={`text-[10px] font-black ${active ? 'text-amber-300' : 'text-teal-700'}`}>
                          {st.filled}/{st.total}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Ala de Apoio (Referência rápida para orientar a assistência — CO-23 §27) */}
              <div className="mt-3 rounded-xl border border-slate-200 bg-amber-50/60 p-2.5 text-[11px] text-slate-700">
                <strong className="text-amber-950">Ala de Apoio (Referência CO-23 §27):</strong> Vestiários M/F • WC
                Masculino/Feminino/PCD • Sala das Mães & Amamentação • Limpeza • Pequenos Curativos •{' '}
                <strong>Perdidos e Achados / Indicadores / Informações</strong>.{' '}
                <em className="text-rose-800">(Nunca informar localização de Contas ao público — encaminhar à Presidência/SA.)</em>
              </div>
            </div>

            {/* Painel Lateral do Posto Selecionado */}
            <div className="hc-card rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-5">
              {selectedPostoTpl ? (
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="h-3.5 w-3.5 rounded-full"
                          style={{ backgroundColor: selectedPostoTpl.corHex }}
                        />
                        <h3 className="text-base font-extrabold text-slate-900">{selectedPostoTpl.nome}</h3>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{selectedPostoTpl.observacaoPadrao}</p>
                    </div>
                    {selectedPostoTpl.coberturaIntervalo && (
                      <span className="shrink-0 rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-black text-rose-800">
                        COBERTURA INTERVALO
                      </span>
                    )}
                  </div>

                  {selectedPostoSlots.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500">
                      Nenhum turno gerado para este posto ainda. Clique em <strong>"Gerar 21 Postos Guarapari"</strong> acima.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedPostoSlots.map((slot) => {
                        const isIntervalo = slot.turno === '12:10-12:40' || slot.turno === '12:40-13:20';
                        const wa = normalizePhoneForWhatsapp(slot.telefone);
                        return (
                          <div
                            key={slot.id}
                            className={`rounded-xl border p-3 text-xs ${
                              !slot.indicadorNome.trim()
                                ? isIntervalo
                                  ? 'border-rose-300 bg-rose-50/70'
                                  : 'border-amber-200 bg-amber-50/60'
                                : 'border-slate-200 bg-slate-50/70'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-extrabold text-slate-900">
                                {slot.turno}{' '}
                                {isIntervalo && (
                                  <span className="ml-1 rounded bg-rose-600 px-1.5 py-0.5 text-[9px] text-white">
                                    INTERVALO
                                  </span>
                                )}
                              </span>
                              <button
                                type="button"
                                onClick={() => openEditSlot(slot)}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#1e3a5f] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#142944]"
                              >
                                <Edit3 className="h-3 w-3" />
                                {slot.indicadorNome ? 'Editar' : 'Designar'}
                              </button>
                            </div>
                            <p className="mt-1 font-bold text-slate-800">
                              {slot.indicadorNome || '⚠️ Sem indicador designado'}
                            </p>
                            {slot.congregacao && <p className="text-[11px] text-slate-500">{slot.congregacao}</p>}

                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  updateIndicadorSlot({ ...slot, checkInPresente: !slot.checkInPresente })
                                }
                                className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                                  slot.checkInPresente
                                    ? 'bg-emerald-600 text-white'
                                    : 'border border-slate-300 bg-white text-slate-600'
                                }`}
                              >
                                {slot.checkInPresente ? '✓ No Posto' : 'Check-in'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateIndicadorSlot({ ...slot, crachaEntregue: !slot.crachaEntregue })
                                }
                                className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                                  slot.crachaEntregue
                                    ? 'bg-sky-700 text-white'
                                    : 'border border-slate-300 bg-white text-slate-600'
                                }`}
                              >
                                {slot.crachaEntregue ? '✓ CO-19a' : 'Crachá'}
                              </button>
                              {wa && (
                                <a
                                  href={`https://wa.me/${wa}?text=${encodeURIComponent(
                                    `Olá irmão ${slot.indicadorNome}! Lembrando sua designação de Indicador no posto ${slot.postoNome} (${slot.turno}). Chegar 15 min antes com crachá CO-19a.`,
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white"
                                >
                                  <MessageCircle className="h-3 w-3" /> ZAP
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500">Selecione um setor no mapa.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODO 2: ESCALA COMPLETA DE 21 POSTOS × 6 TURNOS                       */}
      {/* ===================================================================== */}
      {mode === 'escala' && (
        <div className="space-y-4">
          <div className="no-print hc-card flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3">
            <select
              value={turnoFilter}
              onChange={(e) => setTurnoFilter(e.target.value as FaixaTurnoIndicador | 'TODOS')}
              className="min-h-[38px] rounded-xl border border-slate-300 px-3 text-xs font-bold"
            >
              <option value="TODOS">Todos os 6 Turnos</option>
              {TURN_FAIXAS_INDICADORES.map((t) => (
                <option key={t.codigo} value={t.codigo}>
                  {t.label}
                </option>
              ))}
            </select>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as CategoriaPostoIndicador | 'TODOS')}
              className="min-h-[38px] rounded-xl border border-slate-300 px-3 text-xs font-bold"
            >
              <option value="TODOS">Todas as Categorias</option>
              <option value="Auditorio">Auditório (A–J)</option>
              <option value="Entrada">Entradas (01–06)</option>
              <option value="Palco_Contas">Palco / Sala Técnica / Contas</option>
              <option value="Batismo">Tanque Batismal</option>
              <option value="Corredor">Corredores</option>
              <option value="Onibus">Hall / Ônibus</option>
            </select>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-rose-700">
              <input
                type="checkbox"
                checked={onlyUncovered}
                onChange={(e) => setOnlyUncovered(e.target.checked)}
                className="h-4 w-4 accent-rose-600"
              />
              Somente sem cobertura ({kpis.slotsSemCobertura})
            </label>
            <button
              type="button"
              onClick={() => {
                if (!evId) return;
                const novo = createIndicadorSlot({
                  eventoId: evId,
                  postoCodigo: `EXTRA-${slots.length + 1}`,
                  postoNome: 'Posto Extra (Alarme / Escada)',
                  categoriaPosto: 'Corredor',
                  corHex: '#475569',
                  coberturaContinuaIntervalo: false,
                  turno: '08:00-10:15',
                  indicadorNome: '',
                  congregacao: '',
                  telefone: '',
                  capitaoNome: '',
                  checkInPresente: false,
                  crachaEntregue: false,
                  reuniaoMatinalOk: false,
                  observacoes: '',
                });
                openEditSlot(novo);
              }}
              className="ml-auto inline-flex items-center gap-1 rounded-xl bg-[#1e3a5f] px-3 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5 text-amber-300" /> Posto Extra
            </button>
          </div>

          <div className="hc-card overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#1e3a5f] text-white">
                  <th className="p-2.5 font-extrabold">Posto</th>
                  <th className="p-2.5 font-extrabold">Turno / Faixa</th>
                  <th className="p-2.5 font-extrabold">Indicador Designado</th>
                  <th className="p-2.5 font-extrabold">Congregação</th>
                  <th className="p-2.5 font-extrabold text-center">Check-in / CO-19a</th>
                  <th className="no-print p-2.5 font-extrabold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSlots.map((slot) => {
                  const isInt = slot.turno === '12:10-12:40' || slot.turno === '12:40-13:20';
                  return (
                    <tr
                      key={slot.id}
                      className={!slot.indicadorNome.trim() ? 'bg-amber-50/50' : 'hover:bg-slate-50'}
                    >
                      <td className="p-2.5 font-bold text-slate-900">
                        <span
                          className="mr-2 inline-block h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: slot.corHex }}
                        />
                        {slot.postoNome}
                      </td>
                      <td className="p-2.5 whitespace-nowrap">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                            isInt ? 'bg-rose-100 text-rose-900' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {slot.turno}
                        </span>
                      </td>
                      <td className="p-2.5 font-semibold">
                        {slot.indicadorNome || <span className="text-rose-600 font-bold">Em aberto</span>}
                      </td>
                      <td className="p-2.5 text-slate-600">{slot.congregacao || '—'}</td>
                      <td className="p-2.5 text-center">
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateIndicadorSlot({ ...slot, checkInPresente: !slot.checkInPresente })
                            }
                            className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                              slot.checkInPresente ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {slot.checkInPresente ? 'Presente' : 'Falta'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateIndicadorSlot({ ...slot, crachaEntregue: !slot.crachaEntregue })
                            }
                            className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                              slot.crachaEntregue ? 'bg-sky-700 text-white' : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            CO-19a
                          </button>
                        </div>
                      </td>
                      <td className="no-print p-2.5 text-right">
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() => openEditSlot(slot)}
                            className="rounded-lg bg-slate-100 p-1.5 text-slate-700 hover:bg-slate-200"
                            title="Editar designação"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteIndicadorSlot(slot.id)}
                            className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                            title="Remover turno"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredSlots.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-500">
                      Nenhum slot encontrado. Use <strong>"Gerar 21 Postos Guarapari"</strong> para criar a matriz oficial.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODO 3: CARTÃO DE CONTAGEM DA ASSISTÊNCIA (CO-24)                     */}
      {/* ===================================================================== */}
      {mode === 'contagem' && (
        <div className="space-y-4">
          <div className="no-print rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
            <strong>Regra CO-1 §17 & CO-24:</strong> A contagem deve ser feita <strong>simultaneamente</strong> no pico
            da sessão (<strong>NUNCA durante a exibição de vídeos</strong>), somando congregações autorizadas via{' '}
            <em>streaming</em>, e entregue imediatamente ao Presidente e à Comissão.
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            {contagens.map((c) => {
              const res = computeContagemResumo(c);
              const isSel = activeContagem?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedContagemId(c.id)}
                  className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                    isSel
                      ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white shadow-xs'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {c.diaLabel} • {c.sessao} ({res.totalGeral})
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowNewContagemForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" /> Nova Sessão (CO-24)
            </button>
          </div>

          {showNewContagemForm && (
            <form
              onSubmit={handleCreateContagem}
              className="no-print hc-card grid gap-3 rounded-2xl border border-teal-300 bg-teal-50/40 p-4 sm:grid-cols-4"
            >
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Dia</label>
                <input
                  value={newDiaLabel}
                  onChange={(e) => setNewDiaLabel(e.target.value)}
                  className="min-h-[38px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
                  placeholder="Ex.: Dia 2 (Sábado)"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Sessão</label>
                <select
                  value={newSessao}
                  onChange={(e) => setNewSessao(e.target.value as TurnoCongresso)}
                  className="min-h-[38px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
                >
                  <option value="Manhã">Manhã</option>
                  <option value="Tarde">Tarde</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Hora da Contagem</label>
                <input
                  type="time"
                  value={newHoraContagem}
                  onChange={(e) => setNewHoraContagem(e.target.value)}
                  className="min-h-[38px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Capitão Responsável</label>
                <input
                  value={newCapitao}
                  onChange={(e) => setNewCapitao(e.target.value)}
                  className="min-h-[38px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
                  placeholder="Nome do capitão"
                />
              </div>
              <div className="flex justify-end gap-2 sm:col-span-4">
                <button
                  type="button"
                  onClick={() => setShowNewContagemForm(false)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#1e3a5f] px-4 py-1.5 text-xs font-extrabold text-white"
                >
                  Criar Cartão CO-24
                </button>
              </div>
            </form>
          )}

          {activeContagem ? (
            (() => {
              const resumo = computeContagemResumo(activeContagem);
              return (
                <div className="hc-card space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3">
                    <div>
                      <span className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-black text-white">
                        FORMULÁRIO CO-24 — CONTAGEM DA ASSISTÊNCIA
                      </span>
                      <h3 className="mt-1 text-lg font-black text-slate-900">
                        {activeContagem.diaLabel} • {activeContagem.sessao} ({activeContagem.horaContagem})
                      </h3>
                      <p className="text-xs text-slate-500">
                        Capitão dos Indicadores: <strong>{activeContagem.capitaoResponsavel}</strong> • Evento:{' '}
                        {activeEvento?.codigo ?? '—'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="rounded-2xl bg-[#1e3a5f] px-4 py-2 text-right text-white">
                        <p className="text-[10px] font-bold uppercase text-sky-200">Assistência Total</p>
                        <p className="text-2xl font-black text-amber-300">{resumo.totalGeral}</p>
                        <p className="text-[10px] text-sky-100">
                          {resumo.totalPresencial} pres. + {resumo.totalStreaming} stream ({resumo.taxaOcupacaoPct}%)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          window.confirm('Excluir este cartão de contagem?') && deleteContagemAssistencia(activeContagem.id)
                        }
                        className="no-print rounded-xl bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700">
                          <th className="p-2 text-left font-extrabold">Setor</th>
                          <th className="p-2 text-center font-extrabold">Assentos</th>
                          <th className="p-2 text-left font-extrabold">Nome do Indicador</th>
                          <th className="p-2 text-center font-extrabold">Contagem</th>
                          <th className="p-2 text-right font-extrabold">Ocupação</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {activeContagem.setores.map((linha, idx) => {
                          const pct =
                            linha.assentosCapacidade > 0
                              ? Math.round(((Number(linha.contagem) || 0) / linha.assentosCapacidade) * 100)
                              : 0;
                          return (
                            <tr key={linha.setorCodigo}>
                              <td className="p-2 font-bold text-slate-900">
                                {idx + 1}. {linha.setorNome}
                              </td>
                              <td className="p-2 text-center">
                                <input
                                  type="number"
                                  min={0}
                                  value={linha.assentosCapacidade}
                                  onChange={(e) => {
                                    const next = activeContagem.setores.map((s, i) =>
                                      i === idx ? { ...s, assentosCapacidade: Number(e.target.value) || 0 } : s,
                                    );
                                    updateContagemAssistencia({ ...activeContagem, setores: next });
                                  }}
                                  className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-center"
                                />
                              </td>
                              <td className="p-2">
                                <input
                                  type="text"
                                  value={linha.indicadorNome}
                                  onChange={(e) => {
                                    const next = activeContagem.setores.map((s, i) =>
                                      i === idx ? { ...s, indicadorNome: e.target.value } : s,
                                    );
                                    updateContagemAssistencia({ ...activeContagem, setores: next });
                                  }}
                                  placeholder="Indicador do setor"
                                  className="w-full rounded-lg border border-slate-300 px-2 py-1"
                                />
                              </td>
                              <td className="p-2 text-center">
                                <input
                                  type="number"
                                  min={0}
                                  value={linha.contagem}
                                  onChange={(e) => {
                                    const next = activeContagem.setores.map((s, i) =>
                                      i === idx ? { ...s, contagem: Number(e.target.value) || 0 } : s,
                                    );
                                    updateContagemAssistencia({ ...activeContagem, setores: next });
                                  }}
                                  className="w-20 rounded-lg border-2 border-[#1e3a5f] px-2 py-1 text-center font-black text-[#1e3a5f]"
                                />
                              </td>
                              <td className="p-2 text-right font-bold text-slate-600">{pct}%</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Streaming & Confirmação ao Presidente */}
                  <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                        Streaming Autorizado (CO-1 §17)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={activeContagem.streamingAssistencia}
                        onChange={(e) =>
                          updateContagemAssistencia({
                            ...activeContagem,
                            streamingAssistencia: Number(e.target.value) || 0,
                          })
                        }
                        className="min-h-[38px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                        Congregações em Streaming
                      </label>
                      <input
                        type="text"
                        value={activeContagem.streamingCongregacoes}
                        onChange={(e) =>
                          updateContagemAssistencia({ ...activeContagem, streamingCongregacoes: e.target.value })
                        }
                        className="min-h-[38px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
                        placeholder="Ex.: 2 congregações autorizadas"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() =>
                          updateContagemAssistencia({
                            ...activeContagem,
                            anunciadaPresidente: !activeContagem.anunciadaPresidente,
                          })
                        }
                        className={`w-full rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${
                          activeContagem.anunciadaPresidente
                            ? 'bg-emerald-600 text-white'
                            : 'border border-amber-400 bg-amber-100 text-amber-950'
                        }`}
                      >
                        {activeContagem.anunciadaPresidente
                          ? '✓ Entregue ao Presidente / Comissão'
                          : 'Marcar como Entregue ao Presidente'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="hc-card rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
              <ClipboardList className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              Nenhuma contagem CO-24 registrada ainda. Clique em <strong>"Nova Sessão (CO-24)"</strong>.
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODO 4: ESTACIONAMENTO (CO-65) & PROTOCOLOS DE EMERGÊNCIA             */}
      {/* ===================================================================== */}
      {mode === 'estacionamento' && (
        <div className="space-y-4">
          {/* Painel Operacional do Estacionamento */}
          <div className="hc-card rounded-2xl border border-slate-200 bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Car className="h-4 w-4 text-teal-700" />
                Controle Operacional do Estacionamento (CO-65 & Manual SA Guarapari)
              </h3>
              <button
                type="button"
                onClick={() => openNewItemModal({ presetCategoria: 'Criança', presetValor: 'Precioso' })}
                className="no-print inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-700"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Pessoa Perdida → Achados (Pol. #56)
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500">Portões Abertos</label>
                <input
                  type="time"
                  value={estStatus.portoesAbertosHora}
                  onChange={(e) => saveEstacionamentoStatus({ ...estStatus, portoesAbertosHora: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500">Coletes Em Uso / Total</label>
                <div className="mt-1 flex gap-1">
                  <input
                    type="number"
                    min={0}
                    value={estStatus.coletesEmUso}
                    onChange={(e) =>
                      saveEstacionamentoStatus({ ...estStatus, coletesEmUso: Number(e.target.value) || 0 })
                    }
                    className="w-1/2 rounded-xl border border-slate-300 px-2 py-1.5 text-xs font-bold"
                  />
                  <input
                    type="number"
                    min={0}
                    value={estStatus.coletesDisponiveis}
                    onChange={(e) =>
                      saveEstacionamentoStatus({ ...estStatus, coletesDisponiveis: Number(e.target.value) || 0 })
                    }
                    className="w-1/2 rounded-xl border border-slate-300 px-2 py-1.5 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500">Cones SA</label>
                <input
                  type="number"
                  min={0}
                  value={estStatus.conesDisponiveis}
                  onChange={(e) =>
                    saveEstacionamentoStatus({ ...estStatus, conesDisponiveis: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500">Vagas PCD (Ocup/Tot)</label>
                <div className="mt-1 flex gap-1">
                  <input
                    type="number"
                    min={0}
                    value={estStatus.vagasPcdOcupadas}
                    onChange={(e) =>
                      saveEstacionamentoStatus({ ...estStatus, vagasPcdOcupadas: Number(e.target.value) || 0 })
                    }
                    className="w-1/2 rounded-xl border border-slate-300 px-2 py-1.5 text-xs font-bold"
                  />
                  <input
                    type="number"
                    min={0}
                    value={estStatus.vagasPcdTotal}
                    onChange={(e) =>
                      saveEstacionamentoStatus({ ...estStatus, vagasPcdTotal: Number(e.target.value) || 0 })
                    }
                    className="w-1/2 rounded-xl border border-slate-300 px-2 py-1.5 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500">Ônibus no Pátio</label>
                <input
                  type="number"
                  min={0}
                  value={estStatus.onibusEstacionados}
                  onChange={(e) =>
                    saveEstacionamentoStatus({ ...estStatus, onibusEstacionados: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs font-bold"
                />
              </div>
              <div className="flex flex-col justify-center gap-1.5 text-[11px] font-bold">
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={estStatus.rondaDuplaAtiva}
                    onChange={(e) => saveEstacionamentoStatus({ ...estStatus, rondaDuplaAtiva: e.target.checked })}
                    className="h-4 w-4 accent-teal-700"
                  />
                  Ronda em Duplas
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={estStatus.areaExtraAtivada}
                    onChange={(e) => saveEstacionamentoStatus({ ...estStatus, areaExtraAtivada: e.target.checked })}
                    className="h-4 w-4 accent-amber-600"
                  />
                  Área Extra Ativa
                </label>
              </div>
            </div>
            <p className="mt-2.5 text-[11px] text-slate-500">
              <strong>Lembretes CO-65:</strong> Sinalizar apenas com as mãos (sem bastões) • Atuar exclusivamente dentro da
              propriedade (nunca em via pública) • Devolver cones e coletes do SA no final • Entregar relatório de
              ocorrências ao Representante do SA.
            </p>
          </div>

          {/* Registro de Ocorrências (Relatório ao Representante SA) */}
          <div className="hc-card space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Relatório de Ocorrências (Estacionamento & Segurança — Entregar ao Plantonista SA)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Todas as ocorrências envolvendo veículos ou pessoas devem constar no relatório final ao Representante do SA.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewOco((v) => !v)}
                className="no-print inline-flex items-center gap-1.5 rounded-xl bg-[#1e3a5f] px-3.5 py-2 text-xs font-extrabold text-white"
              >
                <Plus className="h-4 w-4 text-amber-300" /> Registrar Ocorrência
              </button>
            </div>

            {showNewOco && (
              <form
                onSubmit={handleCreateOcorrencia}
                className="no-print space-y-3 rounded-2xl border border-sky-200 bg-sky-50/50 p-4"
              >
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Tipo</label>
                    <select
                      value={ocoTipo}
                      onChange={(e) => setOcoTipo(e.target.value as TipoOcorrenciaIndicador)}
                      className="min-h-[38px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
                    >
                      {TIPOS_OCORRENCIA.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Hora</label>
                    <input
                      type="time"
                      value={ocoHora}
                      onChange={(e) => setOcoHora(e.target.value)}
                      className="min-h-[38px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
                    />
                  </div>
                  <VoiceInput label="Local" value={ocoLocal} onChange={setOcoLocal} />
                </div>
                <VoiceInput label="Descrição da Ocorrência" value={ocoDesc} onChange={setOcoDesc} multiline required />
                <div className="grid gap-3 sm:grid-cols-2">
                  <VoiceInput label="Veículo / Placa / Envolvidos" value={ocoEnv} onChange={setOcoEnv} />
                  <VoiceInput label="Providência Tomada" value={ocoProv} onChange={setOcoProv} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-4 text-xs font-bold">
                    <label className="inline-flex items-center gap-1.5">
                      <input type="checkbox" checked={ocoPs} onChange={(e) => setOcoPs(e.target.checked)} className="h-4 w-4" />
                      Acionou Primeiros Socorros
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                      <input type="checkbox" checked={ocoSa} onChange={(e) => setOcoSa(e.target.checked)} className="h-4 w-4" />
                      Avisou Representante do SA
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowNewOco(false)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#1e3a5f] px-4 py-1.5 text-xs font-extrabold text-white"
                    >
                      Salvar Ocorrência
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {ocorrencias.map((o) => (
                <div
                  key={o.id}
                  className={`rounded-xl border p-3 text-xs ${
                    o.status === 'Aberta' ? 'border-amber-300 bg-amber-50/60' : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-black text-white">
                        {o.dataHora}
                      </span>
                      <span className="font-extrabold text-slate-900">{o.tipo}</span>
                      <span className="text-slate-500">• {o.local}</span>
                    </div>
                    <div className="no-print flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateEstacionamentoOcorrencia({
                            ...o,
                            status: o.status === 'Aberta' ? 'Resolvida' : 'Aberta',
                          })
                        }
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                          o.status === 'Resolvida'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-500 text-slate-950'
                        }`}
                      >
                        {o.status === 'Resolvida' ? '✓ Resolvida' : 'Marcar Resolvida'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEstacionamentoOcorrencia(o.id)}
                        className="rounded-lg bg-rose-50 p-1 text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1.5 text-slate-800">{o.descricao}</p>
                  {o.providencia && (
                    <p className="mt-1 text-slate-600">
                      <strong>Providência:</strong> {o.providencia}
                    </p>
                  )}
                  <div className="mt-1.5 flex flex-wrap gap-2 text-[10px] font-bold text-slate-500">
                    {o.placaOuEnvolvidos && <span>Envolvidos: {o.placaOuEnvolvidos}</span>}
                    {o.acionouPrimeirosSocorros && (
                      <span className="rounded bg-rose-100 px-1.5 py-0.5 text-rose-800">Primeiros Socorros</span>
                    )}
                    {o.avisouRepresentanteSA && (
                      <span className="rounded bg-sky-100 px-1.5 py-0.5 text-sky-900">SA Notificado</span>
                    )}
                  </div>
                </div>
              ))}
              {ocorrencias.length === 0 && (
                <p className="py-4 text-center text-xs text-slate-500">
                  Nenhuma ocorrência registrada até o momento.
                </p>
              )}
            </div>
          </div>

          {/* Protocolos Oficiais de Emergência (CO-23 / S-330) */}
          <div className="no-print grid gap-3 md:grid-cols-2">
            {PROTOCOLOS_EMERGENCIA_INDICADORES.map((p) => (
              <div key={p.titulo} className="hc-card rounded-2xl border border-slate-200 bg-white p-4">
                <h4 className="flex items-center gap-2 text-xs font-extrabold uppercase text-slate-900">
                  <ShieldAlert className="h-4 w-4 text-rose-600" />
                  {p.titulo}
                </h4>
                <ul className="mt-2 space-y-1 text-xs text-slate-700">
                  {p.passos.map((passo, i) => (
                    <li key={i}>• {passo}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {renderSlotEditModal()}
    </div>
  );
};
