import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Droplets,
  MessageCircle,
  Package,
  PackageSearch,
  Plus,
  Printer,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CODIGO_CORES_LIMPEZA } from '../../constants/catalog';
import { computeEstoqueSaldo, computeLimpezaKpis } from '../../services/limpezaService';
import { normalizePhoneForWhatsapp } from '../../services/presidenciaService';
import { generateId } from '../../services/trackingService';
import { useAppStore } from '../../store/useAppStore';
import type { LimpezaFichaExecucao, ProblemaEncontradoItem } from '../../types/domain';
import { VoiceInput } from '../common/VoiceInput';

interface LimpezaViewProps {
  mode: 'fichas' | 'rondas' | 'vistoria';
}

const SANITARIOS_PADRAO = [
  'WC Masculino Principal',
  'WC Feminino Principal',
  'WC Especiais / PCD',
  'Sanitário Pequeno (Apoio)',
  'Vestiário Masculino (Batismo)',
  'Vestiário Feminino (Batismo)',
];

const COR_BADGE: Record<LimpezaFichaExecucao['corPanoPrincipal'], string> = {
  Azul: 'bg-blue-600 text-white',
  Laranja: 'bg-orange-600 text-white',
  Vermelho: 'bg-red-600 text-white',
  Misto: 'bg-gradient-to-r from-blue-600 to-orange-600 text-white',
};

export const LimpezaView: React.FC<LimpezaViewProps> = ({ mode }) => {
  const {
    db,
    activeEvento,
    openNewItemModal,
    generateGuarapariCleaningCards,
    updateLimpezaFicha,
    createLimpezaRonda,
    deleteLimpezaRonda,
    createLimpezaEstoque,
    updateLimpezaEstoque,
    deleteLimpezaEstoque,
    saveVistoriaFinal,
    ensureVistoriaFinalForEvent,
    notify,
  } = useAppStore();

  const evId = activeEvento?.id ?? '';

  const fichas = useMemo(
    () => (evId ? db.limpezaFichas.filter((f) => f.eventoId === evId) : db.limpezaFichas),
    [db.limpezaFichas, evId],
  );
  const rondas = useMemo(
    () => (evId ? db.limpezaRondas.filter((r) => r.eventoId === evId) : db.limpezaRondas),
    [db.limpezaRondas, evId],
  );
  const estoque = useMemo(
    () => (evId ? db.limpezaEstoque.filter((e) => e.eventoId === evId) : db.limpezaEstoque),
    [db.limpezaEstoque, evId],
  );
  const congregacoesEvento = useMemo(
    () => (evId ? db.congregacoes.filter((c) => c.eventoId === evId) : db.congregacoes),
    [db.congregacoes, evId],
  );
  const vistoria = useMemo(
    () => (evId ? db.vistoriasFinais.find((v) => v.eventoId === evId) : db.vistoriasFinais[0]),
    [db.vistoriasFinais, evId],
  );

  const kpis = useMemo(
    () => computeLimpezaKpis(fichas, rondas, estoque, vistoria),
    [fichas, rondas, estoque, vistoria],
  );

  const [expandedFichaId, setExpandedFichaId] = useState<string | null>(null);

  // Form Nova Ronda
  const [rndSanitario, setRndSanitario] = useState(SANITARIOS_PADRAO[0]);
  const [rndHora, setRndHora] = useState(() => new Date().toTimeString().slice(0, 5));
  const [rndResp, setRndResp] = useState(db.config.operadorPadrao);
  const [rndRep, setRndRep] = useState(true);
  const [rndEnc, setRndEnc] = useState(true);
  const [rndCri, setRndCri] = useState(true);
  const [rndLix, setRndLix] = useState(true);
  const [rndObs, setRndObs] = useState('');

  // Form Novo Estoque
  const [showNewEst, setShowNewEst] = useState(false);
  const [estProd, setEstProd] = useState('');
  const [estUnid, setEstUnid] = useState('Unidades');
  const [estIni, setEstIni] = useState(10);
  const [estMin, setEstMin] = useState(3);
  const [estLoc, setEstLoc] = useState('Sala Trancada — Limpeza');

  // Form Novo Problema na Vistoria
  const [probArea, setProbArea] = useState('');
  const [probDesc, setProbDesc] = useState('');
  const [probGrav, setProbGrav] = useState<ProblemaEncontradoItem['gravidade']>('Média');

  const handleAddRonda = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evId) {
      notify('Selecione um evento primeiro.', 'warning');
      return;
    }
    createLimpezaRonda({
      eventoId: evId,
      sanitarioNome: rndSanitario,
      horaRonda: rndHora,
      responsavelNome: rndResp.trim() || db.config.operadorPadrao,
      reposicaoOk: rndRep,
      encanamentoSemVazamento: rndEnc,
      semCriancasBrincando: rndCri,
      lixoRetirado: rndLix,
      observacoes: rndObs.trim(),
    });
    setRndObs('');
  };

  const handleAddEstoque = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evId || !estProd.trim()) return;
    createLimpezaEstoque({
      eventoId: evId,
      produto: estProd.trim(),
      unidade: estUnid,
      qtdInicial: estIni,
      qtdUsada: 0,
      estoqueMinimo: estMin,
      localArmazenamento: estLoc.trim(),
      observacoes: '',
    });
    setEstProd('');
    setShowNewEst(false);
  };

  const handleAddProblema = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evId || !probDesc.trim()) return;
    const base = vistoria ?? ensureVistoriaFinalForEvent(evId);
    const novo: ProblemaEncontradoItem = {
      id: generateId('prb'),
      area: probArea.trim() || 'Geral',
      descricao: probDesc.trim(),
      gravidade: probGrav,
      resolvido: false,
    };
    saveVistoriaFinal({
      ...base,
      problemasEncontrados: [...base.problemasEncontrados, novo],
    });
    setProbArea('');
    setProbDesc('');
    notify('Problema registrado no relatório de Inspeção Final.', 'warning');
  };

  return (
    <div className="space-y-4">
      {/* Cabeçalho */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            {mode === 'fichas' && 'Limpeza — 9 Fichas Oficiais (Guarapari Março/26)'}
            {mode === 'rondas' && 'Limpeza — Rondas de Sanitários & Estoque Trancado'}
            {mode === 'vistoria' && 'Vistoria Final após o Evento (18 Itens + Problemas)'}
          </h2>
          <p className="text-xs text-slate-500">
            Conforme <strong>Manual SA Guarapari (Março/26)</strong>, <strong>DC-93</strong>, <strong>S-330 §§31–40</strong> e{' '}
            <strong>CO-1 §§33–41</strong>.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {mode === 'fichas' && evId && (
            <button
              type="button"
              onClick={() => {
                if (fichas.length === 0 || window.confirm('Recarregar as 9 fichas oficiais de limpeza de Guarapari?')) {
                  generateGuarapariCleaningCards(evId);
                }
              }}
              className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-teal-800"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              Carregar 9 Fichas Guarapari
            </button>
          )}
          <button
            type="button"
            onClick={() => openNewItemModal({ presetCategoria: 'Perdido' })}
            className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
          >
            <PackageSearch className="h-4 w-4" />
            Item Esquecido → Achados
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

      {/* KPIs */}
      <div className="no-print grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Fichas Concluídas</p>
          <p className="mt-0.5 text-xl font-black text-emerald-700">
            {kpis.fichasConcluidas}/{kpis.totalFichas}
          </p>
        </div>
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Voluntários Prev.</p>
          <p className="mt-0.5 text-xl font-black text-[#1e3a5f]">{kpis.totalVoluntariosPrevistos}</p>
        </div>
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Rondas / Alertas</p>
          <p className={`mt-0.5 text-xl font-black ${kpis.rondasComAlerta > 0 ? 'text-rose-600' : 'text-teal-700'}`}>
            {kpis.rondasRegistradas} / {kpis.rondasComAlerta}
          </p>
        </div>
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Baixo Estoque</p>
          <p className={`mt-0.5 text-xl font-black ${kpis.itensBaixoEstoque > 0 ? 'text-amber-600' : 'text-emerald-700'}`}>
            {kpis.itensBaixoEstoque}
          </p>
        </div>
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase text-slate-500">Vistoria Final</p>
          <p className="mt-0.5 text-xl font-black text-sky-700">
            {kpis.vistoriaProgressoPct}% ({kpis.formulariosEntreguesCount}/5 forms)
          </p>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MODO 1: 9 FICHAS OFICIAIS DE LIMPEZA (GUARAPARI MARÇO-26)             */}
      {/* ===================================================================== */}
      {mode === 'fichas' && (
        <div className="space-y-4">
          {/* Aviso DC-93 + Legenda Código de Cores */}
          <div className="grid gap-3 lg:grid-cols-12">
            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-sky-950 lg:col-span-5">
              <p className="font-extrabold">Atualização DC-93 (Manual SA Guarapari Março/26 — p. 9)</p>
              <p className="mt-1 text-slate-700">
                A limpeza <strong>pré-evento</strong> é realizada por equipe fixa do SA com voluntários A-2. Os
                organizadores do evento gerenciam a limpeza <strong>durante o evento</strong>,{' '}
                <strong>pós-batismo (vestiários)</strong>, <strong>final de cada dia</strong>, lavagem/secagem dos panos e{' '}
                <strong>Vistoria Final</strong>.
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-3 lg:col-span-7">
              {CODIGO_CORES_LIMPEZA.map((c) => (
                <div key={c.cor} className="hc-card rounded-2xl border border-slate-200 bg-white p-3 text-xs">
                  <div className="flex items-center gap-2 font-black text-slate-900">
                    <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: c.hex }} />
                    Pano {c.cor}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">{c.uso}</p>
                </div>
              ))}
            </div>
          </div>

          {fichas.length === 0 ? (
            <div className="hc-card rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
              Nenhuma ficha de limpeza carregada para este evento. Clique em{' '}
              <strong>"Carregar 9 Fichas Guarapari"</strong> acima.
            </div>
          ) : (
            <div className="space-y-3">
              {fichas.map((f) => {
                const isOpen = expandedFichaId === f.id;
                const etapasDone = f.etapas.filter((e) => e.concluido).length;
                const kitRetirado = f.kitMateriais.filter((k) => k.retirado).length;
                const wa = normalizePhoneForWhatsapp(f.coordenadorTelefone);
                return (
                  <div
                    key={f.id}
                    className={`hc-card overflow-hidden rounded-2xl border bg-white transition ${
                      f.status === 'Concluída'
                        ? 'border-emerald-300'
                        : f.status === 'Em Andamento'
                          ? 'border-sky-300'
                          : 'border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedFichaId(isOpen ? null : f.id)}
                      className="flex w-full flex-wrap items-center justify-between gap-2 p-4 text-left hover:bg-slate-50"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-md px-2 py-0.5 text-[10px] font-black ${COR_BADGE[f.corPanoPrincipal]}`}>
                            Pano {f.corPanoPrincipal}
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                            {f.momento}
                          </span>
                          <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                            {f.voluntariosPrevistos} voluntários
                          </span>
                        </div>
                        <h3 className="mt-1 text-base font-extrabold text-slate-900">{f.setorNome}</h3>
                        <p className="text-xs text-slate-500">
                          Equipe: <strong>{f.congregacaoOuEquipe || 'Não designada'}</strong> • Coord.:{' '}
                          {f.coordenadorNome || '—'} • Etapas: {etapasDone}/{f.etapas.length} • Kit: {kitRetirado}/
                          {f.kitMateriais.length}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${
                            f.status === 'Concluída'
                              ? 'bg-emerald-100 text-emerald-900'
                              : f.status === 'Em Andamento'
                                ? 'bg-sky-100 text-sky-900'
                                : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {f.status}
                        </span>
                        {isOpen ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="space-y-4 border-t border-slate-100 bg-slate-50/50 p-4">
                        {/* Alerta Crítico de Segurança */}
                        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-950">
                          <p className="flex items-center gap-1.5 font-extrabold">
                            <ShieldAlert className="h-4 w-4 text-rose-600" />
                            Alerta de Segurança & Qualidade
                          </p>
                          <p className="mt-1">{f.alertaSeguranca}</p>
                        </div>

                        {/* Vínculo Congregação / Coordenador / Status */}
                        <div className="grid gap-3 sm:grid-cols-4">
                          <div>
                            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                              Congregação / Equipe
                            </label>
                            <input
                              type="text"
                              list={`cong-list-${f.id}`}
                              value={f.congregacaoOuEquipe}
                              onChange={(e) => updateLimpezaFicha({ ...f, congregacaoOuEquipe: e.target.value })}
                              className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              placeholder="Ex.: Congregação Central"
                            />
                            <datalist id={`cong-list-${f.id}`}>
                              {congregacoesEvento.map((c) => (
                                <option key={c.id} value={c.nome} />
                              ))}
                            </datalist>
                          </div>
                          <div>
                            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                              Irmão Coordenador
                            </label>
                            <input
                              type="text"
                              value={f.coordenadorNome}
                              onChange={(e) => updateLimpezaFicha({ ...f, coordenadorNome: e.target.value })}
                              className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                              WhatsApp Coord.
                            </label>
                            <div className="flex gap-1">
                              <input
                                type="text"
                                value={f.coordenadorTelefone}
                                onChange={(e) => updateLimpezaFicha({ ...f, coordenadorTelefone: e.target.value })}
                                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              />
                              {wa && (
                                <a
                                  href={`https://wa.me/${wa}?text=${encodeURIComponent(
                                    `Olá irmão ${f.coordenadorNome}! Ficha de Limpeza: ${f.setorNome} (${f.voluntariosPrevistos} voluntários • ${f.momento}). Alerta: ${f.alertaSeguranca}`,
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-center rounded-xl bg-emerald-600 px-2.5 text-white"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>
                          </div>
                          <div>
                            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">Status</label>
                            <select
                              value={f.status}
                              onChange={(e) =>
                                updateLimpezaFicha({
                                  ...f,
                                  status: e.target.value as LimpezaFichaExecucao['status'],
                                })
                              }
                              className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                            >
                              <option value="Pendente">Pendente</option>
                              <option value="Em Andamento">Em Andamento</option>
                              <option value="Concluída">Concluída</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid gap-4 lg:grid-cols-2">
                          {/* Kit de Materiais */}
                          <div className="rounded-xl border border-slate-200 bg-white p-3">
                            <h4 className="mb-2 text-xs font-extrabold uppercase text-slate-700">
                              Kit de Materiais (Retirada & Devolução)
                            </h4>
                            <div className="space-y-1.5 text-xs">
                              {f.kitMateriais.map((k, idx) => (
                                <div key={idx} className="flex items-center justify-between gap-2 border-b border-slate-50 pb-1">
                                  <span className="text-slate-800">
                                    <strong>{String(k.quantidade).padStart(2, '0')}×</strong> {k.descricao}
                                  </span>
                                  <div className="flex shrink-0 gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const next = f.kitMateriais.map((it, i) =>
                                          i === idx ? { ...it, retirado: !it.retirado } : it,
                                        );
                                        updateLimpezaFicha({ ...f, kitMateriais: next });
                                      }}
                                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                                        k.retirado ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-600'
                                      }`}
                                    >
                                      {k.retirado ? '✓ Ret.' : 'Retirar'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const next = f.kitMateriais.map((it, i) =>
                                          i === idx ? { ...it, devolvido: !it.devolvido } : it,
                                        );
                                        updateLimpezaFicha({ ...f, kitMateriais: next });
                                      }}
                                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                                        k.devolvido ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                                      }`}
                                    >
                                      {k.devolvido ? '✓ Dev.' : 'Devolver'}
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Checklist das Etapas */}
                          <div className="rounded-xl border border-slate-200 bg-white p-3">
                            <h4 className="mb-2 text-xs font-extrabold uppercase text-slate-700">
                              Procedimentos da Ficha ({etapasDone}/{f.etapas.length})
                            </h4>
                            <div className="space-y-2 text-xs">
                              {f.etapas.map((et, idx) => (
                                <label key={et.id} className="flex cursor-pointer items-start gap-2">
                                  <input
                                    type="checkbox"
                                    checked={et.concluido}
                                    onChange={(e) => {
                                      const nextEtapas = f.etapas.map((x, i) =>
                                        i === idx ? { ...x, concluido: e.target.checked } : x,
                                      );
                                      const allDone = nextEtapas.every((x) => x.concluido);
                                      updateLimpezaFicha({
                                        ...f,
                                        etapas: nextEtapas,
                                        status: allDone ? 'Concluída' : 'Em Andamento',
                                      });
                                    }}
                                    className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600"
                                  />
                                  <span className={et.concluido ? 'line-through text-slate-400' : 'text-slate-800'}>
                                    {et.texto}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODO 2: RONDAS DE SANITÁRIOS (CO-1 §39) & ESTOQUE TRANCADO (CO-1 §36) */}
      {/* ===================================================================== */}
      {mode === 'rondas' && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Coluna Esquerda: Rondas Horárias de Sanitários */}
          <div className="hc-card space-y-4 rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-6">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Droplets className="h-4 w-4 text-sky-600" />
                Rondas Regulares de Sanitários (S-330 / CO-1 §39)
              </h3>
              <p className="text-[11px] text-slate-500">
                Verificar: (1) papel higiênico, papel toalha e sabonete; (2) vazamentos/encanamento; (3) crianças
                brincando; (4) retirada do lixo.
              </p>
            </div>

            <form onSubmit={handleAddRonda} className="no-print space-y-2.5 rounded-xl border border-sky-200 bg-sky-50/50 p-3">
              <div className="grid gap-2 sm:grid-cols-3">
                <select
                  value={rndSanitario}
                  onChange={(e) => setRndSanitario(e.target.value)}
                  className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold sm:col-span-2"
                >
                  {SANITARIOS_PADRAO.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  type="time"
                  value={rndHora}
                  onChange={(e) => setRndHora(e.target.value)}
                  className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold"
                />
              </div>
              <input
                type="text"
                value={rndResp}
                onChange={(e) => setRndResp(e.target.value)}
                placeholder="Voluntário(a) da ronda"
                className="min-h-[36px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
              />
              <div className="grid grid-cols-2 gap-1.5 text-xs font-bold text-slate-700">
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={rndRep} onChange={(e) => setRndRep(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                  Papel / Sabonete OK
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={rndEnc} onChange={(e) => setRndEnc(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                  Sem Vazamentos
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={rndCri} onChange={(e) => setRndCri(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                  Sem Crianças Brincando
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={rndLix} onChange={(e) => setRndLix(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                  Lixo Retirado
                </label>
              </div>
              <VoiceInput label="Observação da Ronda" value={rndObs} onChange={setRndObs} placeholder="Ex.: Repor papel toalha / vazamento pia 2" />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#1e3a5f] py-2 text-xs font-extrabold text-white hover:bg-[#142944]"
              >
                Registrar Ronda
              </button>
            </form>

            <div className="space-y-2">
              {rondas.map((r) => {
                const alerta =
                  !r.reposicaoOk || !r.encanamentoSemVazamento || !r.semCriancasBrincando || !r.lixoRetirado;
                return (
                  <div
                    key={r.id}
                    className={`rounded-xl border p-3 text-xs ${
                      alerta ? 'border-rose-300 bg-rose-50/70' : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-900">
                        {r.horaRonda} — {r.sanitarioNome}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteLimpezaRonda(r.id)}
                        className="no-print rounded p-1 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500">Por: {r.responsavelNome}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1 text-[10px] font-bold">
                      <span className={`rounded px-1.5 py-0.5 ${r.reposicaoOk ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-600 text-white'}`}>
                        {r.reposicaoOk ? '✓ Insumos' : '⚠ Repor Insumos'}
                      </span>
                      <span className={`rounded px-1.5 py-0.5 ${r.encanamentoSemVazamento ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-600 text-white'}`}>
                        {r.encanamentoSemVazamento ? '✓ Hidráulica' : '⚠ Vazamento'}
                      </span>
                      <span className={`rounded px-1.5 py-0.5 ${r.semCriancasBrincando ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-500 text-slate-950'}`}>
                        {r.semCriancasBrincando ? '✓ Ordem' : '⚠ Crianças'}
                      </span>
                      <span className={`rounded px-1.5 py-0.5 ${r.lixoRetirado ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-500 text-slate-950'}`}>
                        {r.lixoRetirado ? '✓ Lixo OK' : '⚠ Lixo Cheio'}
                      </span>
                    </div>
                    {r.observacoes && <p className="mt-1 text-slate-700">{r.observacoes}</p>}
                  </div>
                );
              })}
              {rondas.length === 0 && (
                <p className="py-4 text-center text-xs text-slate-500">Nenhuma ronda registrada ainda.</p>
              )}
            </div>
          </div>

          {/* Coluna Direita: Controle de Estoque de Higiene e Limpeza */}
          <div className="hc-card space-y-4 rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <Package className="h-4 w-4 text-teal-700" />
                  Estoque de Higiene & Limpeza (Sala Trancada — CO-1 §36)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Contagem inicial e final para informar totais usados ao representante de contratos (não comprar fora do contrato).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewEst((v) => !v)}
                className="no-print shrink-0 inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-extrabold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Item
              </button>
            </div>

            {showNewEst && (
              <form onSubmit={handleAddEstoque} className="no-print grid gap-2 rounded-xl border border-teal-200 bg-teal-50/40 p-3 sm:grid-cols-2">
                <input
                  value={estProd}
                  onChange={(e) => setEstProd(e.target.value)}
                  placeholder="Produto (ex.: Sabonete Líquido 5L)"
                  className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs sm:col-span-2"
                  required
                />
                <input
                  value={estUnid}
                  onChange={(e) => setEstUnid(e.target.value)}
                  placeholder="Unidade (Rolos, Litros...)"
                  className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs"
                />
                <input
                  value={estLoc}
                  onChange={(e) => setEstLoc(e.target.value)}
                  placeholder="Sala / Armário"
                  className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs"
                />
                <div>
                  <label className="text-[10px] font-bold text-slate-600">Qtd Inicial</label>
                  <input
                    type="number"
                    min={0}
                    value={estIni}
                    onChange={(e) => setEstIni(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">Alerta Mínimo</label>
                  <input
                    type="number"
                    min={0}
                    value={estMin}
                    onChange={(e) => setEstMin(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2 sm:col-span-2">
                  <button type="button" onClick={() => setShowNewEst(false)} className="rounded-lg border px-3 py-1 text-xs">
                    Cancelar
                  </button>
                  <button type="submit" className="rounded-lg bg-teal-700 px-3 py-1 text-xs font-bold text-white">
                    Salvar
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700">
                    <th className="p-2 text-left font-extrabold">Produto</th>
                    <th className="p-2 text-center font-extrabold">Inicial</th>
                    <th className="p-2 text-center font-extrabold">Usada</th>
                    <th className="p-2 text-center font-extrabold">Saldo</th>
                    <th className="no-print p-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {estoque.map((item) => {
                    const { qtdFinal, baixoEstoque } = computeEstoqueSaldo(item);
                    return (
                      <tr key={item.id} className={baixoEstoque ? 'bg-amber-50' : ''}>
                        <td className="p-2">
                          <p className="font-bold text-slate-900">{item.produto}</p>
                          <p className="text-[10px] text-slate-500">
                            {item.unidade} • {item.localArmazenamento}
                          </p>
                        </td>
                        <td className="p-2 text-center">
                          <input
                            type="number"
                            min={0}
                            value={item.qtdInicial}
                            onChange={(e) =>
                              updateLimpezaEstoque({ ...item, qtdInicial: Number(e.target.value) || 0 })
                            }
                            className="w-14 rounded border border-slate-300 px-1 py-0.5 text-center"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <input
                            type="number"
                            min={0}
                            value={item.qtdUsada}
                            onChange={(e) =>
                              updateLimpezaEstoque({ ...item, qtdUsada: Number(e.target.value) || 0 })
                            }
                            className="w-14 rounded border border-slate-300 px-1 py-0.5 text-center font-bold text-sky-900"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <span
                            className={`rounded-full px-2 py-0.5 font-black ${
                              baixoEstoque ? 'bg-rose-600 text-white' : 'bg-emerald-100 text-emerald-900'
                            }`}
                          >
                            {qtdFinal}
                          </span>
                        </td>
                        <td className="no-print p-2 text-right">
                          <button
                            type="button"
                            onClick={() => deleteLimpezaEstoque(item.id)}
                            className="rounded p-1 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {estoque.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-slate-500">
                        Nenhum item de estoque cadastrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODO 3: VISTORIA FINAL APÓS O EVENTO (18 ITENS + 5 FORMS + PROBLEMAS) */}
      {/* ===================================================================== */}
      {mode === 'vistoria' && (
        <div className="space-y-4">
          {!vistoria && evId ? (
            <div className="hc-card rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <ClipboardCheck className="mx-auto mb-2 h-10 w-10 text-teal-700" />
              <p className="text-sm font-bold text-slate-800">Vistoria Final após o Evento ainda não iniciada.</p>
              <button
                type="button"
                onClick={() => ensureVistoriaFinalForEvent(evId)}
                className="mt-3 rounded-xl bg-[#1e3a5f] px-5 py-2.5 text-xs font-extrabold text-white"
              >
                Iniciar Vistoria Final Oficial (18 Itens — Guarapari)
              </button>
            </div>
          ) : vistoria ? (
            <div className="space-y-4">
              {/* Cabeçalho Vistoria A4 */}
              <div className="hc-card space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <span className="rounded bg-[#1e3a5f] px-2 py-0.5 text-[10px] font-black text-white">
                      MANUAL SA GUARAPARI • PÁG. 19
                    </span>
                    <h3 className="mt-1 text-lg font-black text-slate-900">
                      SALÃO DE ASSEMBLEIAS: VISTORIA FINAL APÓS O EVENTO
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-emerald-700">{kpis.vistoriaProgressoPct}%</span>
                    <p className="text-[10px] font-bold uppercase text-slate-500">Concluído</p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500">Circuito / Congresso</label>
                    <input
                      value={vistoria.circuitoCongresso}
                      onChange={(e) => saveVistoriaFinal({ ...vistoria, circuitoCongresso: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500">Data</label>
                    <input
                      type="date"
                      value={vistoria.dataVistoria}
                      onChange={(e) => saveVistoriaFinal({ ...vistoria, dataVistoria: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500">Responsável pelo Evento</label>
                    <input
                      value={vistoria.responsavelEvento}
                      onChange={(e) => saveVistoriaFinal({ ...vistoria, responsavelEvento: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500">Plantonista do SA</label>
                    <input
                      value={vistoria.plantonistaSA}
                      onChange={(e) => saveVistoriaFinal({ ...vistoria, plantonistaSA: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>

                {/* 5 Formulários Obrigatórios ao Plantonista */}
                <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-3">
                  <p className="mb-2 text-xs font-extrabold text-amber-950">
                    Conferência dos 5 Formulários Entregues ao Plantonista do Evento ({kpis.formulariosEntreguesCount}/5):
                  </p>
                  <div className="flex flex-wrap gap-3 text-xs font-bold text-slate-800">
                    {(
                      [
                        ['formEventoEntregue', '1. Do Evento'],
                        ['formPerdidosEntregue', '2. Perdidos e Achados (+ Lista)'],
                        ['formEstacionamentoEntregue', '3. Do Estacionamento'],
                        ['formInspecaoEntregue', '4. Inspeção Final'],
                        ['formProblemasEntregue', '5. Problemas Encontrados'],
                      ] as const
                    ).map(([field, label]) => (
                      <label key={field} className="inline-flex cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={vistoria[field]}
                          onChange={(e) => saveVistoriaFinal({ ...vistoria, [field]: e.target.checked })}
                          className="h-4 w-4 accent-emerald-600"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Checklist de 18 Itens Oficiais */}
                <div className="grid gap-2 md:grid-cols-2">
                  {vistoria.itensVistoria.map((item, idx) => (
                    <label
                      key={item.id}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition ${
                        item.concluido
                          ? 'border-emerald-300 bg-emerald-50/60 text-emerald-950'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={item.concluido}
                        onChange={(e) => {
                          const next = vistoria.itensVistoria.map((x, i) =>
                            i === idx ? { ...x, concluido: e.target.checked } : x,
                          );
                          saveVistoriaFinal({ ...vistoria, itensVistoria: next });
                        }}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600"
                      />
                      <span>
                        <strong className="mr-1 text-slate-500">{idx + 1}.</strong>
                        {item.texto}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Página 20: Problemas Encontrados */}
              <div className="hc-card space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  Formulário de Problemas Encontrados (Manual SA Guarapari — p. 20)
                </h3>

                <form onSubmit={handleAddProblema} className="no-print grid gap-2 sm:grid-cols-12">
                  <input
                    value={probArea}
                    onChange={(e) => setProbArea(e.target.value)}
                    placeholder="Local / Item (ex.: Torneira WC Masc.)"
                    className="min-h-[38px] rounded-xl border border-slate-300 px-3 text-xs sm:col-span-3"
                  />
                  <input
                    value={probDesc}
                    onChange={(e) => setProbDesc(e.target.value)}
                    placeholder="Descrição do problema encontrado..."
                    className="min-h-[38px] rounded-xl border border-slate-300 px-3 text-xs sm:col-span-5"
                    required
                  />
                  <select
                    value={probGrav}
                    onChange={(e) => setProbGrav(e.target.value as ProblemaEncontradoItem['gravidade'])}
                    className="min-h-[38px] rounded-xl border border-slate-300 px-2.5 text-xs font-bold sm:col-span-2"
                  >
                    <option value="Baixa">Baixa</option>
                    <option value="Média">Média</option>
                    <option value="Alta">Alta</option>
                  </select>
                  <button
                    type="submit"
                    className="min-h-[38px] rounded-xl bg-[#1e3a5f] px-3 text-xs font-extrabold text-white sm:col-span-2"
                  >
                    + Adicionar
                  </button>
                </form>

                {vistoria.problemasEncontrados.length === 0 ? (
                  <p className="text-xs text-slate-500">Nenhum problema registrado — tudo entregue em perfeitas condições.</p>
                ) : (
                  <div className="space-y-2">
                    {vistoria.problemasEncontrados.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs"
                      >
                        <div>
                          <span
                            className={`mr-2 rounded px-1.5 py-0.5 text-[10px] font-black ${
                              p.gravidade === 'Alta'
                                ? 'bg-rose-600 text-white'
                                : p.gravidade === 'Média'
                                  ? 'bg-amber-400 text-slate-950'
                                  : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {p.gravidade}
                          </span>
                          <strong>{p.area}:</strong> {p.descricao}
                        </div>
                        <div className="no-print flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              saveVistoriaFinal({
                                ...vistoria,
                                problemasEncontrados: vistoria.problemasEncontrados.map((x) =>
                                  x.id === p.id ? { ...x, resolvido: !x.resolvido } : x,
                                ),
                              })
                            }
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold ${
                              p.resolvido ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-300 text-slate-700'
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" /> {p.resolvido ? 'Resolvido' : 'Pendente'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              saveVistoriaFinal({
                                ...vistoria,
                                problemasEncontrados: vistoria.problemasEncontrados.filter((x) => x.id !== p.id),
                              })
                            }
                            className="rounded p-1 text-rose-600 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Assinaturas para impressão A4 */}
                <div className="mt-6 grid grid-cols-2 gap-8 border-t border-slate-200 pt-6 text-center text-xs">
                  <div>
                    <div className="mx-auto w-56 border-b border-slate-800 pb-6" />
                    <p className="mt-1 font-bold">{vistoria.responsavelEvento || 'Responsável pelo Evento'}</p>
                  </div>
                  <div>
                    <div className="mx-auto w-56 border-b border-slate-800 pb-6" />
                    <p className="mt-1 font-bold">{vistoria.plantonistaSA || 'Plantonista do Salão de Assembleias'}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};
