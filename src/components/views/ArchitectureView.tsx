import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Network } from 'lucide-react';

interface DiagramSpec {
  id: string;
  title: string;
  subtitle: string;
  code: string;
}

const DIAGRAMS: DiagramSpec[] = [
  {
    id: 'mer',
    title: '1. MER Completo v3 (6 Apps • 29 Entidades)',
    subtitle: 'Achados + Presidência + Sentinela + Indicadores/Estac. + Limpeza + Transporte (SCT/CO-43) + Congregações/Setores.',
    code: `erDiagram
    EVENTO ||--o{ ITEM : "achados (1:N)"
    EVENTO ||--o{ ITEM_PROCURADO : "procurados (1:N)"
    EVENTO ||--o| RELATORIO_FINAL : "relatorio (1:1)"
    ITEM ||--|{ RASTREIO_EVENTO : "rastreio (1:N)"
    ITEM }o--o{ ITEM_PROCURADO : "match (N:M)"

    EVENTO ||--o{ VOLUNTARIO : "equipe (1:N)"
    EVENTO ||--o{ CONGREGACAO : "congregacoes (1:N)"
    EVENTO ||--o{ DEPARTAMENTO_SETOR : "setores_glide (1:N)"
    EVENTO ||--o{ PROGRAMA_PARTE : "programa (1:N)"
    EVENTO ||--o{ LEMBRETE_AGENDA : "agenda_rbac (1:N)"
    EVENTO ||--o{ DOCUMENTO_REFERENCIA : "docs (1:N)"
    EVENTO ||--o{ SENTINELA_ESTUDO : "sentinela (1:N)"
    EVENTO ||--o{ CONVERSA_MENSAGEM : "chat (1:N)"

    PROGRAMA_PARTE ||--o{ PARTICIPACAO_PROGRAMA : "demos (1:N)"
    PROGRAMA_PARTE ||--o{ GUIA_AUDIO_VIDEO : "dicas_play (1:N)"
    SENTINELA_ESTUDO ||--o{ SENTINELA_COMENTARIO : "ordem_cascata (1:N)"

    EVENTO ||--o{ INDICADOR_ESCALA : "21_postos_x_6_turnos (1:N)"
    EVENTO ||--o{ CONTAGEM_ASSISTENCIA : "cartao_CO24 (1:N)"
    EVENTO ||--o{ ESTACIONAMENTO_OCORRENCIA : "ocorrencias_CO65 (1:N)"
    EVENTO ||--o| ESTACIONAMENTO_STATUS : "operacao_patio (1:1)"

    EVENTO ||--o{ LIMPEZA_FICHA : "9_fichas_guarapari (1:N)"
    EVENTO ||--o{ LIMPEZA_RONDA : "rondas_sanitarios (1:N)"
    EVENTO ||--o{ LIMPEZA_ESTOQUE : "estoque_trancado (1:N)"
    EVENTO ||--o| VISTORIA_FINAL : "vistoria_18_itens (1:1)"

    EVENTO ||--o{ TRANSPORTE_ONIBUS : "onibus_SCT (1:N)"
    EVENTO ||--o{ TRANSPORTE_CARONA : "caronas (1:N)"
    EVENTO ||--o{ TRANSPORTE_QUALIDADE : "controle_qualidade (1:N)"
    EVENTO ||--o{ TRANSPORTE_EQUIPAMENTO_CO30 : "equipamentos_CO43 (1:N)"
    TRANSPORTE_ONIBUS ||--o{ TRANSPORTE_PASSAGEIRO : "SH_planilha_63_assentos (1:N)"
    CONGREGACAO ||--o{ TRANSPORTE_PASSAGEIRO : "vincula (1:N)"
    CONGREGACAO ||--o{ TRANSPORTE_CARONA : "organiza (1:N)"
    CONFIG_DISPOSITIVO ||--o{ SYNC_LOG : "audita (1:N)"

    CONGREGACAO {
      string id PK "cng_*"
      string nome
      string circuito
      string coordenadorTransporteNome
      int vagasReservadasOnibus
      string comprovanteStatus "Pendente|Enviado|Auditado"
      string setorLimpezaDesignado
    }
    INDICADOR_ESCALA {
      string id PK "ind_*"
      string postoCodigo "SET-A..J | ENT-01..06 | PALCO | BATISMO"
      string turno "4 turnos + 2 sub-turnos intervalo"
      boolean checkInPresente
      boolean crachaEntregue "CO-19a"
    }
    CONTAGEM_ASSISTENCIA {
      string id PK "cnt_*"
      string diaLabel
      string sessao "Manha | Tarde"
      json setores "10..15 setores CO-24"
      int streamingAssistencia "CO-1 p.17"
    }
    LIMPEZA_FICHA {
      string id PK "lmp_*"
      string fichaCodigo "9 fichas Guarapari Marco-26"
      string corPanoPrincipal "Azul | Laranja | Vermelho | Misto"
      json kitMateriais "Retirado / Devolvido"
      string status "Pendente | Em Andamento | Concluida"
    }
    VISTORIA_FINAL {
      string id PK "vst_*"
      json itensVistoria "18 itens oficiais pag 19"
      boolean formPerdidosEntregue
      boolean formEstacionamentoEntregue
      json problemasEncontrados "pag 20"
    }
    TRANSPORTE_ONIBUS {
      string id PK "bus_*"
      string numeroOnibus
      string crfOuAntt "CRF Estadual / ANTT"
      int capacidade "46 executivo"
      json trechosCongregacoes "Compartilhado 2-3 congs + paradas"
    }
    TRANSPORTE_PASSAGEIRO {
      string id PK "pas_*"
      string onibusId FK
      string nome
      string documentoNumero "RG | CPF | Certidao"
      string faixaEtaria "Adulto | 6-12 | 0-5 colo"
      boolean pagoReciboS24
    }`,
  },
  {
    id: 'states-presidencia',
    title: '2. UML — Estados: Cronômetro Dual-Mode (Presidência)',
    subtitle: 'Fluxo Ao Vivo vs Ensaio Pessoal com alertas de último minuto (-1 min) e estouro.',
    code: `stateDiagram-v2
    [*] --> Parado : Parte cadastrada na grade 3d x 2t
    Parado --> EnsaioPessoal : INICIAR ENSAIO PESSOAL
    EnsaioPessoal --> Parado : Encerrar Ensaio (nao fecha a parte oficial)
    Parado --> AoVivo_Normal : INICIO da Parte (grava inicioRealIso)
    AoVivo_Normal --> AoVivo_UltimoMinuto : Restante <= 60s (Alerta Ambar -1 min)
    AoVivo_UltimoMinuto --> AoVivo_Estourado : Restante < 0s (Alerta Vermelho PASSOU DA HORA)
    AoVivo_Normal --> Concluido : FIM da Parte (congela duracao real)
    AoVivo_UltimoMinuto --> Concluido : FIM da Parte
    AoVivo_Estourado --> Concluido : FIM da Parte
    Concluido --> Parado : RESTAURAR Parte`,
  },
  {
    id: 'states-achados',
    title: '3. UML — Estados: Ciclo de Vida (Achados & GV)',
    subtitle: 'Foto 1 → Etiqueta Gêmea → Foto 2, Políticas §55–58, Contas, Destinar SA >=60d e Reverter <7d.',
    code: `stateDiagram-v2
    [*] --> Recepcao_Foto1 : Item/Pessoa chega ao balcao
    Recepcao_Foto1 --> Etiquetagem_Dupla : Foto 1 (Item + Etiqueta #N)
    Etiquetagem_Dupla --> Registro_Foto2 : Etiqueta gemea Formulario (Pag X)
    Registro_Foto2 --> Ainda_Guardado : Foto 2 + Rastreio
    Registro_Foto2 --> Ja_Entregue : Entrega imediata
    Ainda_Guardado --> Em_Conferencia : Solicitante descreve / Procurado
    Em_Conferencia --> Ainda_Guardado : Nao conferiu
    Em_Conferencia --> Ja_Entregue : Confirmado + Foto 3
    Ainda_Guardado --> Entregue_Contas : Dinheiro (§57)
    Ainda_Guardado --> Retido_60d : >= 60 dias
    Retido_60d --> Despachado_SA : SA escolhe DOAR | VENDER | DESCARTAR
    Despachado_SA --> Ainda_Guardado : Reverter Despacho < 7 dias`,
  },
  {
    id: 'seq-sentinela',
    title: '4. UML — Sequência: Resumo de A Sentinela (Cascata & Áudio)',
    subtitle: 'Reordenação da ordem de entrada, cascata de segundos, alerta de lado repetido e player Áudio Completo.',
    code: `sequenceDiagram
    actor Dir as Dirigente / Palco
    participant View as SentinelaView / DetailModal
    participant Svc as SentinelaService
    participant Audio as MediaRecorder / Web Speech
    participant Store as localStorage v2

    Dir->>View: Reordena pergunta (Subir/Descer) ou altera tempo (30s)
    View->>Svc: reorderSentinelaComentario() + computeSentinelaSchedule()
    Svc-->>View: Recalcula HH:MM:SS em cascata + detecta lado repetido (ESQUERDA/DIREITA)
    Dir->>View: Clica "Salvar Comentario (Backup)"
    View->>Store: Persiste backupSnapshot
    Dir->>Audio: Grava audio offline (16kbps) ou dita texto pt-BR
    Audio-->>Store: Salva audioComentario e texto transcrito
    Dir->>View: Inicia "Audio Completo" (Ensaio Sequencial)
    loop Ordem 1..N
        View->>Audio: Reproduz Pergunta -> Comentario -> Conectivo (audio ou fallback TTS)
    end`,
  },
  {
    id: 'seq-presidencia',
    title: '5. UML — Sequência: Presidência Ao Vivo + Guia A/V',
    subtitle: 'Check-in 3 etapas, WhatsApp Salmo 134:3, Cronômetro Ao Vivo e Dica Play.',
    code: `sequenceDiagram
    actor Pres as Presidente / Sup. Programa
    participant View as PresidenciaHub / ProgramaView
    participant Svc as PresidenciaService
    participant AV as GuiaAV (Ativar Play)
    participant Store as localStorage v2

    Pres->>View: Marca Check-in (1o Dia, 30m Dia, 30m Palco) + Ensaio Palco OK
    View->>Store: Salva flags na ProgramaParte
    Pres->>View: Clica "INICIO da Parte (Ao Vivo)"
    View->>Store: modoCronometro = ao_vivo
    loop A cada 1s
        View->>Svc: computeStopwatchStatus(parte, nowMs)
        Svc-->>View: Atualiza barra + alertas -1 min / PASSOU DA HORA
    end
    Pres->>AV: Acompanha Dica Play e clica "PLAY OK"
    AV->>Store: guiaAV.executado = true
    Pres->>View: Clica "FIM da Parte" -> congela duracao real`,
  },
  {
    id: 'classes',
    title: '6. UML — Classes (Domínio v3 & 11 Serviços Puros)',
    subtitle: 'Separação limpa entre AppDatabase v3 (29 entidades) e 11 serviços puros testados via Vitest.',
    code: `classDiagram
    class AppDatabase {
      +number schemaVersion = 3
      +Evento[] eventos
      +Congregacao[] congregacoes
      +DepartamentoSetor[] departamentosSetores
      +Voluntario[] voluntarios
      +Item[] itens
      +ProgramaParte[] programaPartes
      +SentinelaComentario[] sentinelaComentarios
      +IndicadorEscalaSlot[] indicadoresEscala
      +ContagemAssistencia[] contagensAssistencia
      +LimpezaFichaExecucao[] limpezaFichas
      +VistoriaFinalRegistro[] vistoriasFinais
      +TransporteOnibus[] transporteOnibus
      +TransportePassageiro[] transportePassageiros
      +TransporteQualidadeRelatorio[] transporteQualidade
      +TransporteEquipamentoCO30[] transporteEquipamentos
    }
    class IndicadoresService {
      +buildDefaultGuarapariSchedule()
      +buildDefaultCO24Setores()
      +computeContagemResumo()
      +computeIndicadoresKpis()
    }
    class LimpezaService {
      +buildDefaultGuarapariCleaningCards()
      +buildDefaultVistoriaFinal()
      +computeEstoqueSaldo()
      +computeLimpezaKpis()
    }
    class TransporteService {
      +computeOnibusOcupacao()
      +evaluateQualidadeRelatorio()
      +computeTransporteAuditoria()
      +buildSctAnuncioCongregacaoTexto()
      +buildNextCO30Etiqueta()
    }
    class PresidenciaService {
      +computePresidenciaKpis()
      +computeStopwatchStatus()
    }
    class SentinelaService {
      +reorderSentinelaComentario()
      +computeSentinelaSchedule()
    }
    class MergeService {
      +buildSyncBundle()
      +previewMerge()
      +executeMerge()
    }
    IndicadoresService --> AppDatabase
    LimpezaService --> AppDatabase
    TransporteService --> AppDatabase
    PresidenciaService --> AppDatabase
    SentinelaService --> AppDatabase
    MergeService --> AppDatabase`,
  },
  {
    id: 'usecases',
    title: '7. UML — Casos de Uso (Suíte 6 Apps)',
    subtitle: 'Atores e integrações cruzadas entre os 6 apps embutidos + Congregações + Sync.',
    code: `flowchart LR
    Vol([Voluntario Balcao])
    Pres([Presidente / Sup. Prog])
    Dir([Dirigente Sentinela])
    Ind([Sup. Indicadores / Estac])
    Lmp([Sup. Limpeza / Plantonista])
    Sct([Coord. SCT / Congregacoes])

    subgraph Suite ["Suite Eventos PWA v3 (Offline-First)"]
      A1[App 1: Achados, Guarda-Vol §55-58, ANEXO 1 A4]
      A2[App 2: Presidencia Programa 3d×2t, Cronometro, Guia A/V]
      A3[App 3: Resumo Sentinela Cascata 30s, Palco ESQ/DIR, Audio]
      A4[App 4: Indicadores Mapa Guarapari, 21 Postos, CO-24, CO-65]
      A5[App 5: Limpeza 9 Fichas, Rondas, Estoque, Vistoria 18 Itens]
      A6[App 6: Transporte SCT Congregacoes, Onibus, Assentos, Qualidade, CO-43]
      SH[Backbone: Congregacoes, Equipe/Setores, Voz pt-BR, Merge JSON v3]
    end

    Vol --> A1 & SH
    Pres --> A2 & SH
    Dir --> A3 & SH
    Ind --> A4 & A1 & SH
    Lmp --> A5 & A1 & SH
    Sct --> A6 & A4 & A1 & SH`,
  },
  {
    id: 'seq-sct-fluxo',
    title: '8. UML — Sequência: Fluxo Integrado SCT ↔ Congregações ↔ Evento',
    subtitle: 'Vínculo completo Congregação → Ônibus Compartilhado → Planilha SH → Embarque → Controle de Qualidade & Auditoria.',
    code: `sequenceDiagram
    actor Cong as Coord. Transporte Congregacao
    actor Cap as Capitao do Onibus
    participant App as TransporteView (App 6)
    participant Est as Indicadores/Estacionamento (App 4)
    participant Ach as Achados & Perdidos (App 1)
    actor Aud as Auditoria SCT

    Cong->>App: Reserva vagas, emite S-24/S-26 e envia 1 deposito + Planilha SH (63 assentos)
    App-->>Cap: Gera roteiro compartilhado (paradas 1..5) e lista de embarque
    Cap->>Est: Chegada no SA -> Indicador orienta baia coberta (CO-65)
    Cap->>Ach: Vistoria ida/volta -> encaminha item esquecido ao App 1
    Cap->>App: Preenche Relatorio de Controle de Qualidade (9 criterios)
    App->>Aud: Consolida Comprovantes x Fretamento = Sobra Obra Mundial`,
  },
];

export const ArchitectureView: React.FC = () => {
  const [selectedId, setSelectedId] = useState(DIAGRAMS[0].id);
  const [svgHtml, setSvgHtml] = useState('');
  const [renderError, setRenderError] = useState('');
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current = DIAGRAMS.find((d) => d.id === selectedId) ?? DIAGRAMS[0];

  useEffect(() => {
    let cancelled = false;
    setRenderError('');
    setSvgHtml('');

    (async () => {
      try {
        const mermaidMod = await import('mermaid');
        const mermaid = mermaidMod.default;
        mermaid.initialize({
          startOnLoad: false,
          theme: 'base',
          securityLevel: 'loose',
          themeVariables: {
            primaryColor: '#e0f2fe',
            primaryTextColor: '#0f172a',
            primaryBorderColor: '#1e3a5f',
            lineColor: '#334155',
            secondaryColor: '#fef3c7',
            tertiaryColor: '#ecfdf5',
          },
        });
        const renderId = `mmd_${current.id}_${Date.now()}`;
        const { svg } = await mermaid.render(renderId, current.code);
        if (!cancelled) setSvgHtml(svg);
      } catch (err) {
        if (!cancelled) setRenderError(err instanceof Error ? err.message : 'Erro ao renderizar diagrama.');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [current]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(current.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-4">
      <div className="hc-card rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-[#1e3a5f]">
              <Network className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Arquitetura Interativa — MER & UML v3 (6 Apps Embutidos)</h2>
              <p className="text-xs text-slate-500">
                Documentação viva atualizada com 29 entidades (<code>docs/MER.md</code>, <code>docs/UML.md</code> e{' '}
                <code>docs/mer_uml_visual.html</code>).
              </p>
            </div>
          </div>
          <a
            href={`${import.meta.env.BASE_URL}mer-uml-visual.html`}
            target="_blank"
            rel="noopener noreferrer"
            className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-[#1e3a5f] px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-[#142944] transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Abrir Explorador Gráfico em Tela Cheia
          </a>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {DIAGRAMS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedId(d.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                selectedId === d.id
                  ? 'bg-[#1e3a5f] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {d.title}
            </button>
          ))}
        </div>
      </div>

      <div className="hc-card overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">{current.title}</h3>
            <p className="text-xs text-slate-500">{current.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Mermaid Copiado' : 'Copiar Código Mermaid'}
          </button>
        </div>

        <div ref={containerRef} className="overflow-x-auto bg-white p-5">
          {renderError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
              <p className="font-bold">Não foi possível renderizar o SVG:</p>
              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap">{renderError}</pre>
            </div>
          ) : svgHtml ? (
            <div className="flex justify-center [&>svg]:max-w-full [&>svg]:h-auto" dangerouslySetInnerHTML={{ __html: svgHtml }} />
          ) : (
            <div className="py-16 text-center text-xs font-semibold text-slate-400">Renderizando diagrama Mermaid...</div>
          )}
        </div>
      </div>
    </div>
  );
};
