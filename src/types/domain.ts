export type EventoTipo = 'Assembleia' | 'Congresso' | 'Reunião Especial' | string;
export type EventoParte = 'A' | 'B' | 'Única' | '';

export type AppSuiteMode =
  | 'achados'
  | 'presidencia'
  | 'sentinela'
  | 'indicadores'
  | 'limpeza'
  | 'transporte';

export type ValorItem = 'Baixo' | 'Comum' | 'Médio' | 'Alto' | 'Precioso';
export type CategoriaItem = 'Perdido' | 'Guardado' | 'Criança' | 'Idoso' | 'Adulto';
export type StatusItem = 'Ainda Guardado' | 'Em Conferência' | 'Já Entregue' | 'DESPACHADO';
export type DestinoSA = '' | 'DESCARTAR' | 'DOAR' | 'VENDER' | 'CONTAS';

export type EtapaRastreio =
  | 'RECEBIDO'
  | 'ETIQUETADO'
  | 'FOTO_REGISTRADA'
  | 'CONFERENCIA'
  | 'VINCULADO_PROCURADO'
  | 'TRANSFERIDO_DISPOSITIVO'
  | 'RETIDO_ALERTA'
  | 'ENTREGUE'
  | 'ENTREGUE_CONTAS'
  | 'DESPACHADO_SA'
  | 'REABERTO'
  | 'EDITADO';

export interface RastreioEvento {
  id: string;
  timestamp: string; // ISO 8601
  etapa: EtapaRastreio;
  titulo: string;
  detalhes: string;
  operador: string;
  dispositivo: string;
  localizacao?: string;
}

export interface Evento {
  id: string;
  tipo: EventoTipo;
  codigo: string; // Ex.: ES-005.27.1, CO-2027, AC-26-04-25
  circuito: string; // Ex.: ES-005
  parte: EventoParte;
  data: string; // YYYY-MM-DD
  local: string;
  superintendente: string;
  ajudantes: string;
  voluntariosNecessarios: number;
  voluntariosUsados: number;
  proximaEtiqueta: number;
  status: 'ativo' | 'encerrado';
  createdAt: string;
  updatedAt: string;
  deviceId: string;
}

export interface Item {
  id: string; // Row ID / UUID
  eventoId: string;
  etiqueta: number;
  etiquetaCodigo: string; // Ex.: "001" ou "B-001"
  etiquetaOrigem?: string; // Preserva código original em caso de renumeração no merge
  formPagina: number; // Página do formulário físico (onde vai a 2ª etiqueta gêmea)
  tipoItem: string;
  descricao: string;
  valor: ValorItem;
  categoria: CategoriaItem;

  // Fluxo Foto -> Etiqueta -> Foto (+ Foto de Entrega opcional)
  fotoEntrada: string; // Foto 1: Item com etiqueta física colada
  etiquetaConfirmadaNoItem: boolean;
  etiquetaConfirmadaNoFormulario: boolean;
  fotoEtiqueta: string; // Foto 2: Etiqueta no formulário / etiqueta de perto / comprovante
  fotoEntrega: string; // Foto 3 (opcional): Comprovação de entrega / despacho

  // Ciclo de vida
  status: StatusItem;
  destino: DestinoSA;

  // Recepção
  dataHoraGuardado: string; // ISO 8601
  quemTrouxe: string; // Nome e Tels de quem trouxe
  localAchado: string; // Local onde foi encontrado (ou "Balcão Guarda-Volumes")
  recebidoPor: string; // Voluntário que recebeu

  // Entrega / Despacho
  dataHoraDespachado: string; // ISO 8601 ou ''
  quemPegou: string; // Nome e Tels de quem levou (ou "Superintendente de Assembleia" / "Depto de Contas")
  entreguePor: string; // Voluntário que realizou a entrega
  observacaoEntrega: string;

  // Dados do Dono (obrigatórios para Guarda-Volumes exceto roupas — Política #58)
  donoNomeTels: string;
  congregacao: string;
  endereco: string;

  // Rastreio completo da entrada à entrega
  rastreio: RastreioEvento[];

  // Metadados de sincronização multi-dispositivo
  deviceId: string;
  deviceName: string;
  syncedFromDevices?: string[];
  createdAt: string;
  updatedAt: string;
}

export type StatusProcurado = 'PROCURANDO' | 'LOCALIZADO' | 'ENTREGUE' | 'CANCELADO';

export interface ItemProcurado {
  id: string;
  eventoId: string;
  nomeTelefone: string;
  congregacao: string;
  descricao: string;
  foto: string;
  provaveisItensIds: string[];
  status: StatusProcurado;
  createdAt: string;
  updatedAt: string;
  deviceId: string;
  deviceName: string;
}

export interface RelatorioFinal {
  id: string;
  eventoId: string;
  circuito: string;
  eventoTipo: 'Assembleia' | 'Congresso';
  parte: EventoParte;
  data: string;
  departamento: string;
  superintendente: string;
  ajudantes: string;
  voluntariosNecessarios: number;
  voluntariosUsados: number;
  dificuldadeAntes: boolean;
  dificuldadeAntesTexto: string;
  dificuldadeDurante: boolean;
  dificuldadeDuranteTexto: string;
  dificuldadeApos: boolean;
  dificuldadeAposTexto: string;
  sugestoes: string;
  responsavelRelatorio: string;
  congregacaoResponsavel: string;
  salaoAssembleias?: string;
  telefoneResponsavel?: string;
  enderecoRestituicao?: string;
  cidadeAssinatura: string;
  dataAssinatura: string;
  assinaturaNome: string;
  updatedAt: string;
}

/* ============================================================================
 * BACKBONE COMPARTILHADO — EQUIPE, VOLUNTÁRIOS & CONVERSAS (Glide Eventos New)
 * ============================================================================ */

export type DepartamentoCongresso =
  | 'Presidência'
  | 'Comissão do Congresso'
  | 'Áudio e Vídeo'
  | 'Batismo'
  | 'Contas'
  | 'Indicadores'
  | 'Segurança'
  | 'Limpeza'
  | 'Estacionamentos'
  | 'Cuidados Infantis'
  | 'Primeiros Socorros'
  | 'Hospedagem'
  | 'Achados e Perdidos'
  | 'Sistema de Transporte'
  | 'Informações e Serviço Voluntário';

export type AreaDesignacao = 'Departamento' | 'Supervisão' | 'Vídeo' | 'Áudio' | 'Palco';

export type TipoVoluntario =
  | 'Ancião'
  | 'Servo Ministerial'
  | 'Publicador Adulto'
  | 'Publicador Jovem'
  | 'Publicador Menor'
  | 'Irmã';

export type FuncaoSetor =
  | 'Presidente'
  | 'Sup. Programa'
  | 'Presidente Sessão'
  | 'Homem-Chave'
  | 'Capitão'
  | 'Voluntário';

export interface Voluntario {
  id: string;
  eventoId: string;
  nome: string;
  congregacao: string;
  circuito: string;
  telefone: string; // WhatsApp / Telefone
  emailSecular: string;
  emailJwpub: string;
  foto: string; // DataURL ou SVG
  tipoVoluntario: TipoVoluntario;
  departamento: DepartamentoCongresso;
  areaDesignacao: AreaDesignacao;
  funcaoSetor: FuncaoSetor;
  podeServirEm?: DepartamentoCongresso[];
  setorId?: string;
  habilitadoSentinela: boolean;
  habilitadoDemos: boolean;
  observacoes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Congregacao {
  id: string;
  eventoId: string;
  nome: string;
  cidadeEstado: string;
  circuito: string;
  coordenadorTransporteNome: string;
  coordenadorTransporteTelefone: string;
  ajudanteTransporteNome: string;
  vagasReservadasOnibus: number;
  valorPassagemUnitario: number;
  comprovanteStatus: 'Pendente' | 'Enviado' | 'Auditado';
  comprovanteReferencia: string;
  reciboS24Emitido: boolean;
  folhaS26Registrada: boolean;
  setorLimpezaDesignado: string;
  observacoes: string;
  createdAt: string;
  updatedAt: string;
}

export interface DepartamentoSetor {
  id: string;
  eventoId: string;
  departamento: DepartamentoCongresso;
  numero: number; // Auto-numerado 1..N por departamento
  nome: string;
  descricao: string;
  corHex: string;
  supervisorNome: string;
  homemChaveNome: string;
  capitaoNome: string;
  voluntariosNomes: string[];
  capacidadeAlvo: number;
  createdAt: string;
  updatedAt: string;
}

export interface ConversaMensagem {
  id: string;
  eventoId: string;
  contextoTipo: 'sentinela_estudo' | 'sentinela_comentario' | 'programa_parte';
  contextoId: string;
  autorNome: string;
  texto: string;
  timestamp: string;
}

/* ============================================================================
 * APP EMBUTIDO 1 — PRESIDÊNCIA DO CONGRESSO (Glide ANL4cdICJTsLdTONT7Hp)
 * ============================================================================ */

export type DiaCongresso = 'Sexta-feira' | 'Sábado' | 'Domingo';
export type TurnoCongresso = 'Manhã' | 'Tarde';

export type TipoPartePrograma =
  | 'Introdução'
  | 'Cântico'
  | 'Oração'
  | 'Cronômetro'
  | 'Discurso'
  | 'Anúncio'
  | 'Reunião'
  | 'Programa Musical'
  | 'Intervalo'
  | 'Relatório'
  | 'Tema do Dia'
  | 'Ensaio no Palco'
  | 'Leitura Dramatizada'
  | 'Drama';

export type FormatoPartePrograma = 'Ao Vivo' | 'Vídeo' | 'Áudio';

export type TipoParticipacao =
  | 'Experiências'
  | 'Demonstração'
  | 'Encenação'
  | 'Entrevista'
  | 'Comentários';

export type AudienciaLembrete =
  | 'Todos'
  | 'Presidente'
  | 'Equipe Presidência'
  | 'Sup. Programa'
  | 'Presidente Sessão'
  | 'Áudio e Vídeo'
  | 'Orador';

export interface SubstitutoOrador {
  ordem: 1 | 2 | 3;
  voluntarioId?: string;
  nome: string;
  congregacao: string;
  telefone: string;
}

export interface ComunicacaoLog {
  id: string;
  timestamp: string;
  canal: 'WhatsApp' | 'SMS' | 'Ligação' | 'E-mail';
  resumo: string;
  operador: string;
}

export type ModoCronometroParte = 'parado' | 'ao_vivo' | 'ensaio_pessoal' | 'concluido';

export interface ProgramaParte {
  id: string;
  eventoId: string;
  dia: DiaCongresso;
  /** Formato "YYYY-MM-DDTHH:mm" (hora local do evento) */
  dataHoraInicioProgramada: string;
  tempoProgramadoMin: number;
  tipo: TipoPartePrograma;
  formato: FormatoPartePrograma;
  tema: string;
  ehSerie: boolean;
  linkEsboco: string;

  // Orador titular + 3 substitutos (1º 🥇, 2º 🥈, 3º 🥉)
  oradorId?: string;
  oradorNome: string;
  oradorCongregacao: string;
  oradorCircuito: string;
  oradorTelefone: string;
  oradorEmailSecular: string;
  oradorEmailJwpub: string;
  oradorConfirmado: boolean;
  substitutos: SubstitutoOrador[];

  // Check-in em 3 etapas + Ensaio no Palco (Espelho fiel do Glide)
  checkInDia1: boolean; // (1) Apresentou-se no 1º dia do congresso
  checkIn30MinDia: boolean; // (2) Apresentou-se 30 min antes do início do dia
  checkIn30MinPalco: boolean; // (3) Apresentou-se 30 min antes da hora de entrar no palco
  ensaioPalcoFeito: boolean; // JÁ FEZ ENSAIO NO PALCO?
  ensaioPalcoHorario: string;

  // Cronômetro Dual-Mode (Ao Vivo vs Ensaio Pessoal)
  modoCronometro: ModoCronometroParte;
  inicioRealIso: string;
  fimRealIso: string;
  duracaoRealSegundos: number;
  ensaioInicioIso: string;
  ensaioDuracaoSegundos: number;

  // Comunicação & Notas
  observacoes: string;
  mensagensLog: ComunicacaoLog[];

  // Sync
  deviceId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ParticipacaoPrograma {
  id: string;
  eventoId: string;
  programaParteId: string;
  voluntarioId?: string;
  participanteNome: string;
  participanteCongregacao: string;
  participanteTelefone: string;
  tipoParticipacao: TipoParticipacao;
  descricao: string;
  orientacoes: string;
  diaHoraEnsaio: string; // YYYY-MM-DDTHH:mm ou texto
  presenteDia1: boolean;
  ensaioConfirmado: boolean;
  createdAt: string;
  updatedAt: string;
}

export type MidiaTipoAV = 'Vídeo' | 'Áudio' | 'Imagem' | 'Slide' | 'Cântico' | 'Cronômetro';

export interface GuiaAudioVideo {
  id: string;
  eventoId: string;
  programaParteId: string;
  secaoSequencia: number;
  secaoTopico: string;
  secaoTempoMin: number;
  midiaTipo: MidiaTipoAV;
  midiaSequencia: number;
  midiaTempoSeg: number;
  dicaPlay: string; // Exata deixa verbal/visual para o operador de A/V
  linkMidia: string;
  executado: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LembreteAgenda {
  id: string;
  eventoId: string;
  ehAgenda: boolean; // true = Agenda / Ensaio agendado; false = Lembrete / Aviso RBAC
  titulo: string;
  descricao: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  visivelDesde: string;
  visivelAte: string;
  audiencia: AudienciaLembrete;
  programaParteId?: string;
  referenciaId?: string;
  concluidoPorOperadores: string[]; // "Já Lido e Feito" por operador
  createdAt: string;
  updatedAt: string;
}

export type CategoriaDocumentoRef = 'Presidência' | 'Programa' | 'Áudio e Vídeo' | 'Sentinela' | 'Geral';

export interface DocumentoReferencia {
  id: string;
  eventoId: string;
  codigo: string; // Ex.: S-329, CO-10, CO-90, CO-160, CCO-pgm
  titulo: string;
  categoria: CategoriaDocumentoRef;
  descricao: string;
  linkUrl: string;
  observacoes: string;
  createdAt: string;
  updatedAt: string;
}

/* ============================================================================
 * APP EMBUTIDO 2 — RESUMO DE A SENTINELA (Glide Resumo de A Sentinela Grok)
 * ============================================================================ */

export type PosicaoPalco = 'ESQUERDA' | 'DIREITA' | 'TRIBUNA';

export interface SentinelaEstudo {
  id: string;
  eventoId: string;
  tituloArtigo: string;
  edicaoSemana: string;
  textoBase: string;
  objetivo: string;
  canticoInicial: string;
  canticoFinal: string;
  linkArtigoJw: string;
  dia: DiaCongresso;
  horaInicio: string; // Ex.: "10:30"
  duracaoPrevistaMin: number; // Ex.: 30
  dirigenteNome: string;
  dirigenteTelefone: string;
  observacoesPalco: string;
  createdAt: string;
  updatedAt: string;
}

export interface SentinelaBackupSnapshot {
  savedAt: string;
  comentarioSugerido: string;
  comentarioTextoBiblico: string;
  conectivo: string;
  audioComentario: string;
}

export interface SentinelaComentario {
  id: string;
  eventoId: string;
  estudoId: string;
  ordenacao: number; // 1..N (controla a ordem de entrada e o encadeamento de tempo!)
  subtopico: string;
  paragrafos: string; // Ex.: "1-2", "5", "8-9"
  parteAB: '' | 'a' | 'b';
  linkParagrafo: string;
  pergunta: string;
  paragrafoResposta: string;
  respostaLiteral: string;
  comentarioSugerido: string;
  comentarioTextoBiblico: string;
  conectivo: string;

  // Cronograma em cascata & Coreografia de Palco
  tempoSegundos: number; // Padrão 30s
  posicaoPalco: PosicaoPalco; // ESQUERDA | DIREITA | TRIBUNA

  // Comentarista titular + Substituto + Check-ins
  comentaristaId?: string;
  comentaristaNome: string;
  comentaristaCongregacao: string;
  comentaristaTelefone: string;
  comentaristaFoto: string;
  ehCasal: boolean;

  substitutoId?: string;
  substitutoNome: string;
  substitutoTelefone: string;
  substitutoCongregacao: string;

  presenteDia1: boolean; // 1º Dia - Já no Local
  ensaioPalcoFeito: boolean; // Ensaio Palco Já Feito (Domingo 8:30)
  jaFeito: boolean; // Checkoff do dirigente durante o estudo

  // Imagem relacionada para A/V ("EXIBIR esta imagem")
  imagemRelacionada: string;
  imagemLegenda: string;

  // Estúdio de Áudio offline (MediaRecorder) + Snapshot de Backup
  audioPergunta: string;
  audioComentario: string;
  audioConectivo: string;
  backupSnapshot?: SentinelaBackupSnapshot;

  createdAt: string;
  updatedAt: string;
}

/* ============================================================================
 * APP EMBUTIDO 4 — DEPARTAMENTO DE INDICADORES & ESTACIONAMENTO (CO-23/24/65)
 * ============================================================================ */

export type CategoriaPostoIndicador =
  | 'Auditorio'
  | 'Entrada'
  | 'Palco_Contas'
  | 'Batismo'
  | 'Corredor'
  | 'Onibus';

export type FaixaTurnoIndicador =
  | '08:00-10:15'
  | '10:15-12:10'
  | '12:10-12:40'
  | '12:40-13:20'
  | '13:20-14:35'
  | '14:35-16:00';

export interface IndicadorEscalaSlot {
  id: string;
  eventoId: string;
  postoCodigo: string; // Ex.: "SET-A", "ENT-01", "PALCO-ENT", "BATISMO"
  postoNome: string;
  categoriaPosto: CategoriaPostoIndicador;
  corHex: string;
  coberturaContinuaIntervalo: boolean;
  turno: FaixaTurnoIndicador;
  indicadorNome: string;
  congregacao: string;
  telefone: string;
  capitaoNome: string;
  checkInPresente: boolean;
  crachaEntregue: boolean; // CO-19a
  reuniaoMatinalOk: boolean;
  observacoes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContagemSetorLinha {
  setorCodigo: string; // A..J + extras
  setorNome: string;
  assentosCapacidade: number;
  indicadorNome: string;
  contagem: number;
}

export interface ContagemAssistencia {
  id: string;
  eventoId: string;
  diaLabel: string; // Ex.: "Dia 1 (Sexta)", "Sábado", "Domingo", "Assembleia"
  sessao: TurnoCongresso;
  horaContagem: string; // Ex.: "10:45"
  capitaoResponsavel: string;
  setores: ContagemSetorLinha[];
  streamingAssistencia: number; // CO-1 §17
  streamingCongregacoes: string;
  anunciadaPresidente: boolean;
  observacoes: string;
  createdAt: string;
  updatedAt: string;
}

export type TipoOcorrenciaIndicador =
  | 'Veículo / Estacionamento'
  | 'Vaga PCD / Idoso'
  | 'Ônibus / Embarque'
  | 'Pessoa Perdida (Pol. #56)'
  | 'Emergência Médica'
  | 'Pessoa Agitada / Ordem'
  | 'Alarme / Segurança'
  | 'Outro';

export interface EstacionamentoOcorrencia {
  id: string;
  eventoId: string;
  dataHora: string; // ISO ou HH:mm
  tipo: TipoOcorrenciaIndicador;
  local: string;
  descricao: string;
  placaOuEnvolvidos: string;
  providencia: string;
  responsavelRegistro: string;
  acionouPrimeirosSocorros: boolean;
  avisouRepresentanteSA: boolean;
  status: 'Aberta' | 'Resolvida';
  createdAt: string;
  updatedAt: string;
}

export interface EstacionamentoStatusOperacional {
  eventoId: string;
  portoesAbertosHora: string;
  coletesDisponiveis: number;
  coletesEmUso: number;
  conesDisponiveis: number;
  vagasPcdOcupadas: number;
  vagasPcdTotal: number;
  onibusEstacionados: number;
  areaExtraAtivada: boolean;
  rondaDuplaAtiva: boolean;
  observacoes: string;
  updatedAt: string;
}

/* ============================================================================
 * APP EMBUTIDO 5 — DEPARTAMENTO DE LIMPEZA (Manual Guarapari Março-26 + S-330)
 * ============================================================================ */

export type MomentoLimpeza = 'Durante o Evento' | 'Após o Batismo' | 'Final do Dia' | 'Durante e Final';
export type CorPanoLimpeza = 'Azul' | 'Laranja' | 'Vermelho' | 'Misto';

export interface LimpezaKitItem {
  descricao: string;
  quantidade: number;
  retirado: boolean;
  devolvido: boolean;
}

export interface LimpezaEtapaItem {
  id: string;
  texto: string;
  concluido: boolean;
}

export interface LimpezaFichaExecucao {
  id: string;
  eventoId: string;
  fichaCodigo: string; // AUDITORIO, CUIDADOS_INFANTIS, PALCO, CURATIVOS, SANITARIOS, SANITARIO_PEQ, VESTIARIOS, RUAS, LIXO
  setorNome: string;
  voluntariosPrevistos: number;
  momento: MomentoLimpeza;
  corPanoPrincipal: CorPanoLimpeza;
  alertaSeguranca: string;
  congregacaoOuEquipe: string;
  coordenadorNome: string;
  coordenadorTelefone: string;
  kitMateriais: LimpezaKitItem[];
  etapas: LimpezaEtapaItem[];
  status: 'Pendente' | 'Em Andamento' | 'Concluída';
  observacoes: string;
  createdAt: string;
  updatedAt: string;
}

export interface LimpezaRondaSanitario {
  id: string;
  eventoId: string;
  sanitarioNome: string; // WC Masculino, WC Feminino, WC PCD, Sanitário Pequeno, Vestiários
  horaRonda: string;
  responsavelNome: string;
  reposicaoOk: boolean; // (1) Papel higiênico, papel toalha e sabonete
  encanamentoSemVazamento: boolean; // (2) Sem vazamentos / entupimentos
  semCriancasBrincando: boolean; // (3) Ordem / sem crianças brincando
  lixoRetirado: boolean;
  observacoes: string;
  createdAt: string;
  updatedAt: string;
}

export interface LimpezaEstoqueItem {
  id: string;
  eventoId: string;
  produto: string;
  unidade: string; // Rolos, Litros, Pacotes, Pares, Unidades
  qtdInicial: number;
  qtdUsada: number;
  qtdFinal: number;
  estoqueMinimo: number;
  localArmazenamento: string;
  observacoes: string;
  createdAt: string;
  updatedAt: string;
}

export interface VistoriaChecklistItem {
  id: string;
  texto: string;
  concluido: boolean;
}

export interface ProblemaEncontradoItem {
  id: string;
  area: string;
  descricao: string;
  gravidade: 'Baixa' | 'Média' | 'Alta';
  resolvido: boolean;
}

export interface VistoriaFinalRegistro {
  id: string;
  eventoId: string;
  circuitoCongresso: string;
  dataVistoria: string;
  responsavelEvento: string;
  plantonistaSA: string;
  itensVistoria: VistoriaChecklistItem[]; // 18 itens oficiais Manual Guarapari p.19
  formEventoEntregue: boolean;
  formPerdidosEntregue: boolean;
  formEstacionamentoEntregue: boolean;
  formInspecaoEntregue: boolean;
  formProblemasEntregue: boolean;
  problemasEncontrados: ProblemaEncontradoItem[];
  observacoesGerais: string;
  updatedAt: string;
}

/* ============================================================================
 * APP EMBUTIDO 6 — DEPARTAMENTO DE TRANSPORTE (SCT + CONGREGAÇÕES + CO-43)
 * ============================================================================ */

export interface OnibusCongregacaoTrecho {
  id: string;
  congregacaoId?: string;
  congregacaoNome: string;
  passageirosPrevistos: number;
  horaSaida: string;
  saidaInicial: string;
  capitaoNome: string;
  capitaoTelefone: string;
  paradas: string[]; // 1ª..5ª parada durante o trajeto
}

export interface TransporteOnibus {
  id: string;
  eventoId: string;
  numeroOnibus: string; // Ex.: "ÔNIBUS 1"
  diaParte: string; // Ex.: "Sábado • Parte B", "Domingo • Parte A", "Congresso 3 Dias"
  empresa: string;
  crfOuAntt: string;
  crfValidade: string;
  placas: string;
  motoristaNome: string;
  motoristaTelefone: string;
  capacidade: number; // Padrão 46 executivo
  valorFretamento: number;
  valorPassagemUnitario: number;
  horarioRetornoPrevisto: string; // +1h após término
  destinoLocal: string;
  trechosCongregacoes: OnibusCongregacaoTrecho[];
  // Checklist operacional do Capitão (Manual SCO + Carta ES-005B)
  placaCongregacaoVisivel: boolean;
  motoristaCondicoesOk: boolean;
  vistoriaIdaOk: boolean;
  vistoriaVoltaOk: boolean;
  observacoes: string;
  createdAt: string;
  updatedAt: string;
}

export type FaixaEtariaPassageiro = 'Adulto/Jovem' | 'Criança 6-12 (paga)' | 'Criança 0-5 (colo gratuito)';

export interface TransportePassageiro {
  id: string;
  eventoId: string;
  onibusId: string;
  congregacaoId?: string;
  congregacaoNome: string;
  assentoNumero?: number;
  nome: string;
  documentoTipo: 'RG' | 'CPF' | 'Certidão' | 'CTPS';
  documentoNumero: string;
  faixaEtaria: FaixaEtariaPassageiro;
  responsavelMenor12: string; // Obrigatório se menor de 12 anos desacompanhado dos pais
  autorizacaoMenorOk: boolean;
  dpaLembrado: boolean;
  pagoReciboS24: boolean;
  embarcouIda: boolean;
  embarcouVolta: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TransporteCarona {
  id: string;
  eventoId: string;
  congregacaoId?: string;
  congregacaoNome: string;
  motoristaNome: string;
  motoristaTelefone: string;
  veiculoModelo: string;
  vagasTotais: number;
  vagasOcupadas: number;
  passageirosNomes: string;
  pontoSaida: string;
  horaSaida: string;
  rateioDespesas: boolean;
  observacoes: string;
  createdAt: string;
  updatedAt: string;
}

export type NotaQualidade4 = 'Excelente' | 'Boa' | 'Regular' | 'Má';
export type NotaQualidadePessima = 'Excelente' | 'Boa' | 'Regular' | 'Péssima';

export interface TransporteQualidadeRelatorio {
  id: string;
  eventoId: string;
  onibusId?: string;
  congregacaoNome: string;
  empresa: string;
  numeroOnibus: string;
  placas: string;
  capitaoNome: string;
  capitaoTelefone: string;
  motoristaNome: string;
  dataRelatorio: string;
  // 9 critérios oficiais SH-Relatório_de_controle_de_qualidade-T.docx
  aparenciaMotorista: NotaQualidade4;
  educacao: NotaQualidade4;
  condicaoPneus: NotaQualidadePessima;
  extintorDisponivel: boolean;
  problemasHorario: boolean;
  limpezaCarro: NotaQualidadePessima;
  problemasEmbarque: boolean;
  trafegouAcostamento: boolean;
  velocidadePermitida: boolean; // true = Dentro do permitido | false = Acima do permitido
  observacoesSugestoes: string;
  enviadoCoordenadorSct: boolean;
  createdAt: string;
  updatedAt: string;
}

export type StatusEquipamentoCO30 =
  | 'Pedido Retirada (CO-31)'
  | 'Em Uso no Depto'
  | 'Devolvido ao Transporte'
  | 'Devolvido ao Dono';

export interface TransporteEquipamentoCO30 {
  id: string;
  eventoId: string;
  numeroRegistro: number; // Sequencial CO-30
  etiquetaCodigo: string; // Ex.: "10A", "10B" ou "12" (lote)
  descricaoItem: string;
  quantidade: number;
  origemTipo: 'Emprestado (Irmão)' | 'Alugado (Empresa)' | 'Associação Jurídica';
  donoNome: string;
  donoTelefone: string;
  enderecoDevolucao: string;
  departamentoDestino: DepartamentoCongresso;
  valorEstimado: number;
  motoristaTransporte: string;
  placaCaminhao: string;
  status: StatusEquipamentoCO30;
  dataRetirada: string;
  dataDevolucao: string;
  reciboAssinadoPor: string;
  observacoes: string;
  createdAt: string;
  updatedAt: string;
}

/* ============================================================================
 * LOGS, CONFIGURAÇÃO, BANCO LOCAL & SINCRONIZAÇÃO MULTI-DISPOSITIVO
 * ============================================================================ */

export interface SyncLogEntry {
  id: string;
  timestamp: string;
  tipo: 'EXPORT_JSON' | 'IMPORT_MERGE_JSON' | 'IMPORT_EXCEL' | 'EXPORT_EXCEL' | 'EXPORT_CSV';
  origemDispositivo: string;
  eventosAdicionados: number;
  itensAdicionados: number;
  itensAtualizados: number;
  colisoesResolvidas: number;
  procuradosAdicionados: number;
  detalhes: string;
}

export type TemaUI = 'light' | 'dark' | 'high-contrast';
export type TamanhoFonte = 'normal' | 'grande' | 'extra';

export interface ConfiguracaoDispositivo {
  deviceId: string;
  deviceName: string;
  operadorPadrao: string;
  prefixoEtiqueta: string; // Ex.: "" ou "B-"
  etiquetaInicial: number; // Ex.: 1, 101, 201
  prazoRetencaoDias: number; // Padrão 60 dias ("mais de 2 meses")
  vozFeedbackFalado: boolean;
  tema: TemaUI;
  tamanhoFonte: TamanhoFonte;
  autoMarcaDaguaEtiqueta: boolean;
}

export interface AppDatabase {
  schemaVersion: number;
  activeEventoId: string | null;
  config: ConfiguracaoDispositivo;
  // Módulo 1: Perdidos & Achados + Guarda-Volumes
  eventos: Evento[];
  itens: Item[];
  procurados: ItemProcurado[];
  relatorios: RelatorioFinal[];
  tiposPersonalizados: string[];
  // Backbone compartilhado
  voluntarios: Voluntario[];
  congregacoes: Congregacao[];
  departamentosSetores: DepartamentoSetor[];
  conversas: ConversaMensagem[];
  // Módulo 2: Presidência do Congresso
  programaPartes: ProgramaParte[];
  participacoes: ParticipacaoPrograma[];
  guiaAV: GuiaAudioVideo[];
  lembretes: LembreteAgenda[];
  referencias: DocumentoReferencia[];
  // Módulo 3: Resumo de A Sentinela
  sentinelaEstudos: SentinelaEstudo[];
  sentinelaComentarios: SentinelaComentario[];
  // Módulo 4: Indicadores & Estacionamento
  indicadoresEscala: IndicadorEscalaSlot[];
  contagensAssistencia: ContagemAssistencia[];
  estacionamentoOcorrencias: EstacionamentoOcorrencia[];
  estacionamentoStatus: EstacionamentoStatusOperacional[];
  // Módulo 5: Limpeza
  limpezaFichas: LimpezaFichaExecucao[];
  limpezaRondas: LimpezaRondaSanitario[];
  limpezaEstoque: LimpezaEstoqueItem[];
  vistoriasFinais: VistoriaFinalRegistro[];
  // Módulo 6: Transporte (SCT + Equipamentos CO-43)
  transporteOnibus: TransporteOnibus[];
  transportePassageiros: TransportePassageiro[];
  transporteCaronas: TransporteCarona[];
  transporteQualidade: TransporteQualidadeRelatorio[];
  transporteEquipamentos: TransporteEquipamentoCO30[];
  // Auditoria de Sync
  syncHistory: SyncLogEntry[];
}

export interface SyncBundle {
  format: 'ASSEMBLEIA_PA_SYNC_V1';
  exportedAt: string;
  sourceDeviceId: string;
  sourceDeviceName: string;
  scope: 'all' | 'single_event';
  eventos: Evento[];
  itens: Item[];
  procurados: ItemProcurado[];
  relatorios: RelatorioFinal[];
  tiposPersonalizados: string[];
  // Campos opcionais (v2) mantendo 100% compatibilidade com pacotes v1
  voluntarios?: Voluntario[];
  conversas?: ConversaMensagem[];
  programaPartes?: ProgramaParte[];
  participacoes?: ParticipacaoPrograma[];
  guiaAV?: GuiaAudioVideo[];
  lembretes?: LembreteAgenda[];
  referencias?: DocumentoReferencia[];
  sentinelaEstudos?: SentinelaEstudo[];
  sentinelaComentarios?: SentinelaComentario[];
  // Campos opcionais (v3) mantendo 100% compatibilidade com v1/v2
  congregacoes?: Congregacao[];
  departamentosSetores?: DepartamentoSetor[];
  indicadoresEscala?: IndicadorEscalaSlot[];
  contagensAssistencia?: ContagemAssistencia[];
  estacionamentoOcorrencias?: EstacionamentoOcorrencia[];
  estacionamentoStatus?: EstacionamentoStatusOperacional[];
  limpezaFichas?: LimpezaFichaExecucao[];
  limpezaRondas?: LimpezaRondaSanitario[];
  limpezaEstoque?: LimpezaEstoqueItem[];
  vistoriasFinais?: VistoriaFinalRegistro[];
  transporteOnibus?: TransporteOnibus[];
  transportePassageiros?: TransportePassageiro[];
  transporteCaronas?: TransporteCarona[];
  transporteQualidade?: TransporteQualidadeRelatorio[];
  transporteEquipamentos?: TransporteEquipamentoCO30[];
}

export type EstrategiaColisaoEtiqueta = 'renumerar' | 'prefixo_dispositivo' | 'manter';
export type EstrategiaConflitoId = 'mais_recente' | 'manter_local' | 'sobrescrever_importado';

export interface ColisaoEtiquetaPreview {
  incomingItem: Item;
  existingItem: Item;
  eventoCodigo: string;
}

export interface ConflitoIdPreview {
  incomingItem: Item;
  existingItem: Item;
  diferencas: string[];
}

export interface MergePreview {
  sourceDeviceName: string;
  exportedAt: string;
  novosEventos: Evento[];
  eventosExistentesMesclados: number;
  novosItens: Item[];
  itensIdenticos: number;
  conflitosId: ConflitoIdPreview[];
  colisoesEtiqueta: ColisaoEtiquetaPreview[];
  novosProcurados: ItemProcurado[];
  novosRelatorios: RelatorioFinal[];
  // Contadores dos apps embutidos (Presidência + Sentinela + Indicadores + Limpeza + Transporte + Equipe)
  novosVoluntarios: number;
  novasPartesPrograma: number;
  partesAtualizadas: number;
  novasParticipacoes: number;
  novosGuiasAV: number;
  novosLembretes: number;
  novosEstudosSentinela: number;
  novosComentariosSentinela: number;
  comentariosAtualizados: number;
  novasConversas: number;
  novasCongregacoes: number;
  novosSetoresDepto: number;
  novosSlotsIndicadores: number;
  novasContagens: number;
  novasOcorrenciasEstacionamento: number;
  novasFichasLimpeza: number;
  novasRondasLimpeza: number;
  novosOnibus: number;
  novosPassageiros: number;
  novosRelatoriosQualidade: number;
  novosEquipamentosCO30: number;
}

export type NavTab =
  // App 1: Perdidos & Achados + Guarda-Volumes
  | 'evento'
  | 'itens'
  | 'procurados'
  | 'destinar'
  | 'relatorio'
  // App 2: Presidência do Congresso
  | 'presidencia_foco'
  | 'presidencia_programa'
  | 'presidencia_demos'
  | 'presidencia_av'
  | 'presidencia_agenda'
  // App 3: Resumo de A Sentinela
  | 'sentinela_estudo'
  | 'sentinela_palco'
  | 'sentinela_imagens'
  | 'sentinela_audio'
  // App 4: Indicadores & Estacionamento
  | 'indicadores_mapa'
  | 'indicadores_escala'
  | 'indicadores_contagem'
  | 'indicadores_estacionamento'
  // App 5: Limpeza
  | 'limpeza_fichas'
  | 'limpeza_rondas'
  | 'limpeza_vistoria'
  // App 6: Transporte (SCT + Congregações + CO-43)
  | 'transporte_congregacoes'
  | 'transporte_onibus'
  | 'transporte_qualidade'
  | 'transporte_equipamentos'
  // Ferramentas Compartilhadas
  | 'equipe'
  | 'sincronizar'
  | 'arquitetura';

export type VoiceActionType =
  | { type: 'NAVIGATE'; tab: NavTab }
  | { type: 'OPEN_NEW_ITEM'; presetCategoria?: CategoriaItem; presetValor?: ValorItem }
  | { type: 'OPEN_NEW_EVENT' }
  | { type: 'OPEN_NEW_WANTED' }
  | { type: 'OPEN_POLICIES' }
  | { type: 'SEARCH'; query: string }
  | { type: 'FILTER_STATUS'; status: StatusItem | 'TODOS' | 'RETIDOS' }
  | { type: 'FILTER_CATEGORIA'; categoria: CategoriaItem | 'TODAS' }
  | { type: 'SPEAK_SUMMARY' }
  | { type: 'FILL_ITEM_FIELDS'; fields: Partial<Item> }
  | { type: 'SAVE_FORM' }
  | { type: 'CANCEL_FORM' }
  | { type: 'UNKNOWN'; transcript: string };
