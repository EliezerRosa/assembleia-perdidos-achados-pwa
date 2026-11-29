import type {
  AreaDesignacao,
  AudienciaLembrete,
  CategoriaDocumentoRef,
  CategoriaItem,
  DepartamentoCongresso,
  DestinoSA,
  DiaCongresso,
  FormatoPartePrograma,
  FuncaoSetor,
  MidiaTipoAV,
  PosicaoPalco,
  StatusItem,
  TipoPartePrograma,
  TipoParticipacao,
  TipoVoluntario,
  ValorItem,
} from '../types/domain';

export const SCHEMA_VERSION = 3;

/**
 * Catálogo normalizado derivado dos 170 registros reais da planilha
 * "Perdidos e Achados (Guarda-Volumes).xlsx" (deduplicado e acentuado corretamente).
 */
export const DEFAULT_ITEM_TYPES: string[] = [
  'Agenda',
  'Almofada',
  'Anel',
  'Batom',
  'Bíblia',
  'Blazer',
  'Blusa',
  'Bola',
  'Bolsa',
  'Bolsa Térmica',
  'Brinco',
  'Broche',
  'Brochura',
  'Cadeira',
  'Caixa Térmica',
  'Caneta',
  'Carrinho de Bebê',
  'Carro (Chave / Estacionamento)',
  'Carteira',
  'Casaco',
  'Celular',
  'Chave',
  'Cobertor de Bebê',
  'Colher / Talher',
  'Copo',
  'Criança / Pessoa',
  'Dinheiro',
  'Diversos Itens',
  'Fralda',
  'Garrafa',
  'Garrafa Térmica',
  'Guarda-chuva',
  'Lancheira Térmica',
  'Lápis',
  'Lenço',
  'Leque',
  'Maquiagem',
  'Mochila',
  'Mouse / Periférico',
  'Óculos',
  'Paletó',
  'Pano / Toalha de Prato',
  'Pente',
  'Pingente',
  'Pochete',
  'Prendedor de Cabelo',
  'Presilha',
  'Pulseira',
  'Relógio',
  'Sacola com Itens',
  'Sandália / Chinelo',
  'Sapato',
  'Tablet / Lousa',
  'Teclado',
  'Toalha',
  'Tupperware / Pote',
  'Xícara / Caneca',
];

export const VALORES_ITEM: ValorItem[] = ['Baixo', 'Comum', 'Médio', 'Alto', 'Precioso'];
export const CATEGORIAS_ITEM: CategoriaItem[] = ['Perdido', 'Guardado', 'Criança', 'Idoso', 'Adulto'];
export const STATUS_ITEM: StatusItem[] = ['Ainda Guardado', 'Em Conferência', 'Já Entregue', 'DESPACHADO'];
export const DESTINOS_SA: Exclude<DestinoSA, ''>[] = ['DESCARTAR', 'DOAR', 'VENDER', 'CONTAS'];

/* ============================================================================
 * ENUMS DO APP EMBUTIDO 1 — PRESIDÊNCIA DO CONGRESSO (Glide Listas Padrões)
 * ============================================================================ */

export const DIAS_CONGRESSO: DiaCongresso[] = ['Sexta-feira', 'Sábado', 'Domingo'];

export const PROGRAMA_TIPOS: TipoPartePrograma[] = [
  'Introdução',
  'Cântico',
  'Oração',
  'Cronômetro',
  'Discurso',
  'Anúncio',
  'Reunião',
  'Programa Musical',
  'Intervalo',
  'Relatório',
  'Tema do Dia',
  'Ensaio no Palco',
  'Leitura Dramatizada',
  'Drama',
];

export const PROGRAMA_FORMATOS: FormatoPartePrograma[] = ['Ao Vivo', 'Vídeo', 'Áudio'];

export const PARTICIPACAO_TIPOS: TipoParticipacao[] = [
  'Experiências',
  'Demonstração',
  'Encenação',
  'Entrevista',
  'Comentários',
];

export const MIDIA_TIPOS_AV: MidiaTipoAV[] = ['Vídeo', 'Áudio', 'Imagem', 'Slide', 'Cântico', 'Cronômetro'];

export const DEPARTAMENTOS_CONGRESSO: DepartamentoCongresso[] = [
  'Presidência',
  'Comissão do Congresso',
  'Áudio e Vídeo',
  'Batismo',
  'Contas',
  'Indicadores',
  'Segurança',
  'Limpeza',
  'Estacionamentos',
  'Cuidados Infantis',
  'Primeiros Socorros',
  'Hospedagem',
  'Achados e Perdidos',
  'Sistema de Transporte',
  'Informações e Serviço Voluntário',
];

export const AREAS_DESIGNACAO: AreaDesignacao[] = ['Departamento', 'Supervisão', 'Vídeo', 'Áudio', 'Palco'];

export const TIPOS_VOLUNTARIO: TipoVoluntario[] = [
  'Ancião',
  'Servo Ministerial',
  'Publicador Adulto',
  'Publicador Jovem',
  'Publicador Menor',
  'Irmã',
];

export const FUNCOES_SETOR: FuncaoSetor[] = [
  'Presidente',
  'Sup. Programa',
  'Presidente Sessão',
  'Homem-Chave',
  'Capitão',
  'Voluntário',
];

export const PRESIDENCIA_AUDIENCIAS: AudienciaLembrete[] = [
  'Todos',
  'Presidente',
  'Equipe Presidência',
  'Sup. Programa',
  'Presidente Sessão',
  'Áudio e Vídeo',
  'Orador',
];

export const CATEGORIAS_DOCUMENTO_REF: CategoriaDocumentoRef[] = [
  'Presidência',
  'Programa',
  'Áudio e Vídeo',
  'Sentinela',
  'Geral',
];

export const PRESIDENCIA_CHECKIN_ETAPAS = [
  { key: 'checkInDia1' as const, numero: 1, curto: '1º Dia', label: 'Apresentou-se no 1º dia do congresso' },
  { key: 'checkIn30MinDia' as const, numero: 2, curto: '30m Dia', label: 'Apresentou-se 30 min antes do início do dia' },
  { key: 'checkIn30MinPalco' as const, numero: 3, curto: '30m Palco', label: 'Apresentou-se 30 min antes de entrar no palco' },
];

/* ============================================================================
 * ENUMS & ORIENTAÇÕES DO APP EMBUTIDO 2 — RESUMO DE A SENTINELA
 * ============================================================================ */

export const POSICOES_PALCO: PosicaoPalco[] = ['ESQUERDA', 'DIREITA', 'TRIBUNA'];

export const POSICAO_PALCO_STYLE: Record<
  PosicaoPalco,
  { bg: string; text: string; border: string; bannerBg: string; label: string }
> = {
  ESQUERDA: {
    bg: 'bg-amber-100',
    text: 'text-amber-950',
    border: 'border-amber-400',
    bannerBg: 'bg-[#FFD700] text-slate-950',
    label: '⬅️ ESQUERDA',
  },
  DIREITA: {
    bg: 'bg-sky-100',
    text: 'text-sky-950',
    border: 'border-sky-400',
    bannerBg: 'bg-[#FFD700] text-slate-950',
    label: 'DIREITA ➡️',
  },
  TRIBUNA: {
    bg: 'bg-purple-100',
    text: 'text-purple-950',
    border: 'border-purple-400',
    bannerBg: 'bg-[#FFD700] text-slate-950',
    label: '🎙️ TRIBUNA',
  },
};

export const SENTINELA_ORIENTACOES = {
  palco: [
    'Entrar no palco somente na sua vez, seguindo a sinalização do irmão do Palco.',
    'Alternar rigorosamente os dois lados do palco (ESQUERDA ↔ DIREITA) para dar dinamismo e evitar filas no mesmo acesso.',
    'Casais entram juntos pelo mesmo lado; publicadores solteiros entram sozinhos.',
    'Sair discretamente pelo mesmo lado logo após concluir o comentário.',
  ],
  comentarios: [
    'Comentários devem ser breves (~30 segundos), naturais e com suas próprias palavras — NÃO ler no celular ou papel.',
    'Falar olhando para o dirigente na tribuna, como numa conversa calorosa — não discursar para a assistência.',
    'Irmãs devem responder de forma modesta e edificante, evitando tom de conselho ou ensino direto à assistência.',
    'Ao confirmar presença no 1º dia e participar do Ensaio no Palco (Domingo 8:30), alinhar microfone, postura e sinalização visual.',
  ],
  referencias: [
    { codigo: 'w19.01 p. 13 §18', tema: 'Como dar comentários breves, claros e edificantes' },
    { codigo: 'w16.09 pp. 18-19 §§5-8', tema: 'Modéstia, preparação e participação no estudo' },
    { codigo: 'th lição 5 p. 8', tema: 'Leitura exata, tom conversante e naturalidade' },
  ],
};

/**
 * Orientações oficiais do Departamento de Achados e Perdidos e Guarda-Volumes
 * (transcritas fielmente do quadro de instruções S-330 parágrafos 54 a 58 exibido no app Glide).
 */
export const ORIENTACOES_OFICIAIS = [
  {
    paragrafo: '54',
    titulo: 'Cobertura contínua do departamento',
    texto:
      'O Departamento de Achados e Perdidos e Guarda-Volumes deve ter voluntários durante todo o tempo em que o local da assembleia estiver aberto.',
    destaque: 'info' as const,
  },
  {
    paragrafo: '55',
    titulo: 'Achados e perdidos — Exposição e segurança',
    texto:
      'Itens de pouco valor devem ficar à mostra. Mas carteiras, bolsas e artigos de valor NÃO devem ficar expostos. As pessoas que procuram esses itens devem descrevê-los detalhadamente antes da conferência.',
    destaque: 'warning' as const,
  },
  {
    paragrafo: '56',
    titulo: 'Pessoas e crianças perdidas — Protocolo prioritário',
    texto:
      'Pessoas que se perdem de seus grupos, especialmente crianças que se perdem dos pais, devem ser levadas para o Departamento de Achados e Perdidos e Guarda-Volumes. Não se devem fazer anúncios sobre pessoas que se perderam. Sempre que isso acontecer, avisem imediatamente o Departamento de Indicadores, o Superintendente de Assembleia e o Superintendente de Circuito.',
    destaque: 'danger' as const,
  },
  {
    paragrafo: '57',
    titulo: 'Pós-evento, dinheiro e destinação pelo SA',
    texto:
      'Depois da assembleia, todos os itens perdidos que não forem retirados devem ficar com o encarregado do departamento. Dinheiro não procurado deve ser entregue ao Departamento de Contas no fim da assembleia. Objetos caros (como relógios, anéis e câmeras) ficam com o Superintendente de Assembleia até a próxima assembleia de circuito (ou prazo de retenção de 2 meses); depois disso, podem ser vendidos (valor depositado na conta do circuito), doados ou descartados conforme decisão do SA.',
    destaque: 'amber' as const,
  },
  {
    paragrafo: '58',
    titulo: 'Guarda-volumes — Identificação obrigatória',
    texto:
      'Os voluntários desse setor devem usar método seguro de etiquetas gêmeas (uma no item, outra no formulário) para identificar casacos, bagagens, pacotes e outros itens deixados ali. Todos os itens, com exceção de roupas, devem ser identificados com nome, congregação, endereço e telefone do dono.',
    destaque: 'teal' as const,
  },
];

export const COMANDOS_VOZ_GUIA = [
  { categoria: 'Achados & Perdidos', exemplo: '"Abrir itens" / "Novo item" / "Abrir guarda-volumes" / "Criança perdida"' },
  { categoria: 'Destinação & Relatório', exemplo: '"Abrir destinar" / "Abrir procurados" / "Abrir relatório"' },
  { categoria: 'Presidência do Congresso', exemplo: '"Abrir presidência" / "Abrir programa" / "Abrir demonstrações" / "Abrir guia áudio e vídeo" / "Abrir agenda"' },
  { categoria: 'Resumo de A Sentinela', exemplo: '"Abrir sentinela" / "Abrir palco" / "Abrir galeria" / "Abrir imagens" / "Abrir áudio completo"' },
  { categoria: 'Indicadores & Estacionamento', exemplo: '"Abrir indicadores" / "Abrir escala indicadores" / "Abrir contagem assistência" / "Abrir estacionamento"' },
  { categoria: 'Limpeza', exemplo: '"Abrir limpeza" / "Abrir fichas limpeza" / "Abrir rondas banheiros" / "Abrir vistoria final"' },
  { categoria: 'Transporte (SCT)', exemplo: '"Abrir transporte" / "Abrir ônibus" / "Abrir qualidade transporte" / "Abrir equipamentos transporte"' },
  { categoria: 'Equipe, Sync & UML', exemplo: '"Abrir equipe" / "Abrir sincronização" / "Abrir arquitetura" / "Ler resumo"' },
  { categoria: 'Busca & Filtros', exemplo: '"Buscar garrafa" / "Filtrar guardados" / "Filtrar entregues"' },
  {
    categoria: 'Preencher Formulário',
    exemplo: '"Celular Samsung capa verde, valor alto, categoria perdido, quem trouxe Maria no banheiro"',
  },
  { categoria: 'Ações no Formulário', exemplo: '"Valor precioso" / "Categoria guardado" / "Salvar item"' },
];

/* ============================================================================
 * ENUMS & MODELOS OFICIAIS — APP 4: INDICADORES & ESTACIONAMENTO (GUARAPARI)
 * ============================================================================ */

export const TURN_FAIXAS_INDICADORES: Array<{
  codigo: '08:00-10:15' | '10:15-12:10' | '12:10-12:40' | '12:40-13:20' | '13:20-14:35' | '14:35-16:00';
  label: string;
  ehIntervalo: boolean;
}> = [
  { codigo: '08:00-10:15', label: 'Turno 1 (08:00–10:15)', ehIntervalo: false },
  { codigo: '10:15-12:10', label: 'Turno 2 (10:15–12:10)', ehIntervalo: false },
  { codigo: '12:10-12:40', label: 'Intervalo 1 (12:10–12:40)', ehIntervalo: true },
  { codigo: '12:40-13:20', label: 'Intervalo 2 (12:40–13:20)', ehIntervalo: true },
  { codigo: '13:20-14:35', label: 'Turno 3 (13:20–14:35)', ehIntervalo: false },
  { codigo: '14:35-16:00', label: 'Turno 4 (14:35–16:00)', ehIntervalo: false },
];

export interface PostoGuarapariTemplate {
  codigo: string;
  nome: string;
  categoria: 'Auditorio' | 'Entrada' | 'Palco_Contas' | 'Batismo' | 'Corredor' | 'Onibus';
  corHex: string;
  capacidadeAssentos: number;
  coberturaIntervalo: boolean;
  observacaoPadrao: string;
}

/**
 * 21 postos reais baseados na Planta Operacional e Escala de Turnos do Salão de Assembleias de Guarapari/ES
 * (10 Setores A–J + 6 Entradas + Tanque Batismal + Corredor + Palco Entrada + Sala Técnica/Contas + Hall Palco/Ônibus).
 */
export const POSTOS_GUARAPARI_PADRAO: PostoGuarapariTemplate[] = [
  { codigo: 'SET-A', nome: 'Setor A (Azul)', categoria: 'Auditorio', corHex: '#3b82f6', capacidadeAssentos: 180, coberturaIntervalo: false, observacaoPadrao: 'Mín. 2 indicadores (frente/fundo)' },
  { codigo: 'SET-B', nome: 'Setor B (Amarelo — Batizandos/Idosos/PCD)', categoria: 'Auditorio', corHex: '#eab308', capacidadeAssentos: 170, coberturaIntervalo: false, observacaoPadrao: 'Área reservada Batizandos (manhã), Idosos 65+ e PCD' },
  { codigo: 'SET-C', nome: 'Setor C (Verde)', categoria: 'Auditorio', corHex: '#22c55e', capacidadeAssentos: 180, coberturaIntervalo: false, observacaoPadrao: 'Mín. 2 indicadores (frente/fundo)' },
  { codigo: 'SET-D', nome: 'Setor D (Rosa)', categoria: 'Auditorio', corHex: '#ec4899', capacidadeAssentos: 160, coberturaIntervalo: false, observacaoPadrao: 'Mín. 2 indicadores (frente/fundo)' },
  { codigo: 'SET-E', nome: 'Setor E (Marrom)', categoria: 'Auditorio', corHex: '#92400e', capacidadeAssentos: 160, coberturaIntervalo: false, observacaoPadrao: 'Mín. 2 indicadores (frente/fundo)' },
  { codigo: 'SET-F', nome: 'Setor F (Azul-Escuro)', categoria: 'Auditorio', corHex: '#1e3a8a', capacidadeAssentos: 160, coberturaIntervalo: false, observacaoPadrao: 'Mín. 2 indicadores (frente/fundo)' },
  { codigo: 'SET-G', nome: 'Setor G (Cinza — Som)', categoria: 'Auditorio', corHex: '#64748b', capacidadeAssentos: 140, coberturaIntervalo: false, observacaoPadrao: 'Próximo à cabine de Áudio e Vídeo' },
  { codigo: 'SET-H', nome: 'Setor H (Verde-Limão)', categoria: 'Auditorio', corHex: '#84cc16', capacidadeAssentos: 160, coberturaIntervalo: false, observacaoPadrao: 'Mín. 2 indicadores (frente/fundo)' },
  { codigo: 'SET-I', nome: 'Setor I (Vermelho)', categoria: 'Auditorio', corHex: '#ef4444', capacidadeAssentos: 160, coberturaIntervalo: false, observacaoPadrao: 'Mín. 2 indicadores (frente/fundo)' },
  { codigo: 'SET-J', nome: 'Setor J (Laranja)', categoria: 'Auditorio', corHex: '#f97316', capacidadeAssentos: 150, coberturaIntervalo: false, observacaoPadrao: 'Mín. 2 indicadores (frente/fundo)' },
  { codigo: 'ENT-01', nome: 'Entrada 01', categoria: 'Entrada', corHex: '#0284c7', capacidadeAssentos: 0, coberturaIntervalo: false, observacaoPadrao: 'Idosos 08:00 • Geral 08:15' },
  { codigo: 'ENT-02', nome: 'Entrada 02', categoria: 'Entrada', corHex: '#0284c7', capacidadeAssentos: 0, coberturaIntervalo: false, observacaoPadrao: 'Controle de fluxo e carrinhos' },
  { codigo: 'ENT-03', nome: 'Entrada 03', categoria: 'Entrada', corHex: '#0284c7', capacidadeAssentos: 0, coberturaIntervalo: false, observacaoPadrao: 'Acesso lateral auditório' },
  { codigo: 'ENT-04', nome: 'Entrada 04', categoria: 'Entrada', corHex: '#0284c7', capacidadeAssentos: 0, coberturaIntervalo: false, observacaoPadrao: 'Acesso lateral auditório' },
  { codigo: 'ENT-05', nome: 'Entrada 05', categoria: 'Entrada', corHex: '#0284c7', capacidadeAssentos: 0, coberturaIntervalo: false, observacaoPadrao: 'Acesso principal' },
  { codigo: 'ENT-06', nome: 'Entrada 06', categoria: 'Entrada', corHex: '#0284c7', capacidadeAssentos: 0, coberturaIntervalo: false, observacaoPadrao: 'Acesso apoio / sanitários' },
  { codigo: 'BATISMO', nome: 'Tanque Batismal', categoria: 'Batismo', corHex: '#06b6d4', capacidadeAssentos: 0, coberturaIntervalo: true, observacaoPadrao: 'Indicador o tempo todo (segurança piscina + vestiários)' },
  { codigo: 'CORR-01', nome: 'Corredores / Apoio', categoria: 'Corredor', corHex: '#6366f1', capacidadeAssentos: 0, coberturaIntervalo: false, observacaoPadrao: 'Manter corredores livres (sem cadeiras/carrinhos)' },
  { codigo: 'PALCO-ENT', nome: 'Palco Entrada', categoria: 'Palco_Contas', corHex: '#7c3aed', capacidadeAssentos: 0, coberturaIntervalo: true, observacaoPadrao: 'Acesso exclusivo autorizados — cobertura contínua no intervalo' },
  { codigo: 'SALA-TEC', nome: 'Sala Técnica & Contas', categoria: 'Palco_Contas', corHex: '#be123c', capacidadeAssentos: 0, coberturaIntervalo: true, observacaoPadrao: 'Indicador o tempo todo até o fechamento das contas' },
  { codigo: 'HALL-ONIBUS', nome: 'Hall Palco / Desembarque Ônibus', categoria: 'Onibus', corHex: '#0f766e', capacidadeAssentos: 0, coberturaIntervalo: true, observacaoPadrao: 'Cobertura no intervalo + orientação de desembarque coberto dos ônibus' },
];

export const HORARIOS_ACESSO_GUARAPARI = [
  { hora: '07:00', titulo: 'Voluntários dos Departamentos', detalhe: 'Entrada antecipada e ronda de segurança (inclusive sob o palco)' },
  { hora: '07:30', titulo: 'Portões do Estacionamento', detalhe: 'Antecipável se a fila paralisar a rodovia (entrada supervisionada)' },
  { hora: '08:00', titulo: 'Idosos (65+), PCD e Doentes', detalhe: 'Entrada prioritária no auditório com acompanhante (Setor B)' },
  { hora: '08:15', titulo: 'Demais Irmãos (Público Geral)', detalhe: 'Todas as áreas liberadas simultaneamente • Posicionar ≥15 min antes' },
];

export const PROTOCOLOS_EMERGENCIA_INDICADORES = [
  {
    titulo: 'Emergência Médica (CO-23 / S-330)',
    cor: 'rose',
    passos: [
      'Acionar imediatamente o Departamento de Primeiros Socorros (nunca administrar medicamentos).',
      'Liberar corredores e isolar a área com calma para acesso da equipe certificada.',
      'Notificar o Superintendente de Indicadores e, se grave, a administração do local.',
    ],
  },
  {
    titulo: 'Pessoa / Criança Perdida (Política #56 + CO-23)',
    cor: 'amber',
    passos: [
      'Encaminhar pessoa encontrada ao Departamento de Achados e Perdidos (NUNCA anunciar no microfone).',
      'Se desaparecida: contatar pais/responsáveis imediatamente, distribuir foto rápida a todos os indicadores e monitorar TODAS as portas/portões de saída.',
      'Avisar Superintendente de Indicadores, Superintendente de Assembleia/Comissão e SC.',
    ],
  },
  {
    titulo: 'Pessoa que Causa Problemas (CO-23 §§23-24)',
    cor: 'indigo',
    passos: [
      'Ignorar problemas menores; abordar sempre em DUPLA (pelo menos 2 indicadores), com calma e fora do auditório.',
      'Intervir se tentar se aproximar do palco. Nunca usar força física para remover.',
      'Se recusar sair, informar que a polícia será acionada e notificar o Superintendente de Indicadores.',
    ],
  },
  {
    titulo: 'Pessoa Violenta / Atirador Ativo — Evitar, Negar, Defender (CO-23 §§25-26)',
    cor: 'red',
    passos: [
      '1. EVITAR: ligar para a polícia imediatamente, direcionar fuga segura longe da ameaça (deixar pertences).',
      '2. NEGAR: trancar/bloquear portas com objetos grandes, apagar luzes, colocar celulares no silencioso e ficar fora de vista.',
      '3. DEFENDER (último recurso): se atacados fisicamente sem fuga, vários irmãos juntos agem defensivamente (nunca portar armas).',
    ],
  },
];

/* ============================================================================
 * ENUMS & 9 FICHAS OFICIAIS — APP 5: LIMPEZA (MANUAL GUARAPARI MARÇO-26)
 * ============================================================================ */

export interface LimpezaFichaTemplate {
  codigo: string;
  setorNome: string;
  voluntariosPrevistos: number;
  momento: 'Durante o Evento' | 'Após o Batismo' | 'Final do Dia' | 'Durante e Final';
  corPanoPrincipal: 'Azul' | 'Laranja' | 'Vermelho' | 'Misto';
  alertaSeguranca: string;
  kit: Array<{ descricao: string; quantidade: number }>;
  etapas: string[];
}

export const CODIGO_CORES_LIMPEZA = [
  { cor: 'Azul', hex: '#2563eb', uso: 'Limpeza geral, móveis, pias e área de alimentos/cozinha (Cuidados Infantis).' },
  { cor: 'Laranja', hex: '#ea580c', uso: 'Vasos sanitários, colchonetes/banheiras (bebês) e emergências biológicas (descartável).' },
  { cor: 'Vermelho', hex: '#dc2626', uso: 'Pisos e paredes exclusivas de sanitários (nunca usar fora dos banheiros).' },
];

export const FICHAS_LIMPEZA_GUARAPARI: LimpezaFichaTemplate[] = [
  {
    codigo: 'AUDITORIO',
    setorNome: 'Auditório (Setores A–J)',
    voluntariosPrevistos: 20,
    momento: 'Final do Dia',
    corPanoPrincipal: 'Azul',
    alertaSeguranca: 'PROIBIDO usar vassoura de piaçava no piso do auditório — utilize somente o mop pó. Respeite irmãos conversando ao fim do programa (Heb. 10:24, 25).',
    kit: [
      { descricao: 'Luva Nitrílica (pares)', quantidade: 2 },
      { descricao: 'Pano descartável azul (limpeza geral)', quantidade: 21 },
      { descricao: 'Borrifador com detergente', quantidade: 7 },
      { descricao: 'Mop pó 40cm', quantidade: 5 },
      { descricao: 'Mop pó 1,20m', quantidade: 3 },
      { descricao: 'Regador com detergente ou água', quantidade: 8 },
      { descricao: 'Mop úmido azul', quantidade: 4 },
      { descricao: 'Refil de microfibra azul (Mop)', quantidade: 8 },
      { descricao: 'Saco de lixo 40L', quantidade: 2 },
      { descricao: 'Vassoura de nylon + Pá coletora', quantidade: 2 },
    ],
    etapas: [
      'Durante o evento: atuar somente em emergências (derramamento/piso molhado — sinalizar).',
      'Ao final do dia: passar mop pó em todo o piso e recolher todo o lixo.',
      'Usar mop úmido com detergente apenas onde houver manchas de alimentos/bebidas.',
      'Levar todos os itens esquecidos para o Departamento de Perdidos e Achados.',
      'Devolver todo o material limpo e organizado ao Departamento de Limpeza.',
    ],
  },
  {
    codigo: 'CUIDADOS_INFANTIS',
    setorNome: 'Cuidados Infantis e Amamentação',
    voluntariosPrevistos: 2,
    momento: 'Durante e Final',
    corPanoPrincipal: 'Misto',
    alertaSeguranca: 'SEPARAÇÃO RÍGIDA DE CORES: Cozinha/alimentos usa APENAS esponja e pano AZUL. Colchonetes/banheiras usam APENAS esponja ROSA + pano descartável LARANJA.',
    kit: [
      { descricao: 'Luva Nitrílica (pares)', quantidade: 2 },
      { descricao: 'Pano descartável azul (geral + cozinha)', quantidade: 6 },
      { descricao: 'Esponja azul (cozinha)', quantidade: 1 },
      { descricao: 'Esponja rosa + Pano descartável laranja (colchonete/banheira)', quantidade: 6 },
      { descricao: 'Borrifador com desinfetante', quantidade: 3 },
      { descricao: 'Detergente para louça + Porta esponja', quantidade: 1 },
      { descricao: 'Sacos de lixo 20L', quantidade: 6 },
      { descricao: 'Vassoura de nylon + Pá + Mop úmido azul + Regador', quantidade: 1 },
    ],
    etapas: [
      'Cozinha: manter pia e eletrodomésticos limpos e secos com esponja/pano AZUL (nunca abrasivos).',
      'Trocadores e banheiras: higienizar com esponja ROSA + desinfetante e secar com pano LARANJA.',
      'Piso e lixeiras: varrer se necessário, borrifar desinfetante, passar mop úmido e retirar o lixo.',
      'Repor sacos de lixo (se houver evento no dia seguinte) e descartar panos usados.',
      'Encaminhar itens esquecidos para Perdidos e Achados.',
    ],
  },
  {
    codigo: 'PALCO',
    setorNome: 'Palco e Escritórios',
    voluntariosPrevistos: 4,
    momento: 'Final do Dia',
    corPanoPrincipal: 'Azul',
    alertaSeguranca: 'ATENÇÃO: NÃO limpe o bebedouro (equipe específica). A limpeza da Sala Técnica é feita EXCLUSIVAMENTE por irmãos de Áudio e Vídeo.',
    kit: [
      { descricao: 'Borrifador com detergente', quantidade: 4 },
      { descricao: 'Pano descartável azul (geral)', quantidade: 8 },
      { descricao: 'Vassoura de nylon + Pá coletora', quantidade: 2 },
      { descricao: 'Saco de lixo 40L', quantidade: 4 },
      { descricao: 'Mop úmido azul + Refil microfibra azul (2) + Regador', quantidade: 1 },
      { descricao: 'Suporte limpa tudo + Fibra azul (piso)', quantidade: 1 },
    ],
    etapas: [
      'Varrer o piso com vassoura de nylon; aplicar detergente + mop úmido se necessário.',
      'Colocar as capas protetoras nos móveis do palco sem alterar o posicionamento.',
      'Recolher lixo dos escritórios e levar à lixeira em frente à sala de limpeza.',
      'Conferir e levar itens esquecidos para Perdidos e Achados.',
    ],
  },
  {
    codigo: 'CURATIVOS',
    setorNome: 'Pequenos Curativos',
    voluntariosPrevistos: 2,
    momento: 'Durante e Final',
    corPanoPrincipal: 'Laranja',
    alertaSeguranca: 'RISCO BIOLÓGICO: Use luvas nitrílicas o tempo todo. Em caso de vômito/secreções, aplicar desinfetante e aguardar 10 MINUTOS de ação antes de remover com pano LARANJA descartável.',
    kit: [
      { descricao: 'Pares de luva nitrílica', quantidade: 2 },
      { descricao: 'Borrifador com desinfetante', quantidade: 2 },
      { descricao: 'Borrifador com detergente (vidros)', quantidade: 1 },
      { descricao: 'Pano descartável azul (geral)', quantidade: 4 },
      { descricao: 'Esponja rosa + Pano descartável laranja (maca/emergência)', quantidade: 5 },
      { descricao: 'Sacos de lixo 40L', quantidade: 6 },
      { descricao: 'Vassoura nylon + Pá + Mop úmido azul + Refis (2) + Regador', quantidade: 1 },
    ],
    etapas: [
      'Higienizar macas, cadeiras de rodas e superfícies de apoio com desinfetante e pano laranja.',
      'Protocolo vômito/secreções: isolar área, desinfetante agindo 10 min, descartar pano/luvas em saco fechado.',
      'Limpar piso com mop úmido azul e repor sacos de lixo.',
      'Levar pertences esquecidos para Perdidos e Achados.',
    ],
  },
  {
    codigo: 'SANITARIOS',
    setorNome: 'Sanitários (Masculino / Feminino / PCD)',
    voluntariosPrevistos: 4,
    momento: 'Durante e Final',
    corPanoPrincipal: 'Vermelho',
    alertaSeguranca: 'Obrigatório uso de luvas nitrílicas. 1–2 voluntários fazem ronda periódica (reposição + vazamentos + crianças). Usar pano LARANJA para vasos e VERMELHO para piso/paredes.',
    kit: [
      { descricao: 'Luva Nitrílica (pares)', quantidade: 4 },
      { descricao: 'Escova sanitária + Desinfetante / Detergente', quantidade: 4 },
      { descricao: 'Pano descartável laranja (vasos sanitários)', quantidade: 10 },
      { descricao: 'Pano/Mop vermelho (piso e paredes de sanitários)', quantidade: 4 },
      { descricao: 'Pano azul (pias, torneiras e espelhos)', quantidade: 6 },
      { descricao: 'Sacos de lixo 40L / 100L + Rodo + Balde', quantidade: 6 },
    ],
    etapas: [
      '10 min antes de cada sessão: conferir papel higiênico, papel toalha, sabonete e cestos.',
      'Durante o evento: realizar rondas periódicas (reposição, checar vazamentos e crianças brincando).',
      'Ao final do dia: higienizar pias/espelhos (azul), vasos/mictórios com desinfetante (laranja) e pisos (vermelho).',
      'Esvaziar todos os cestos, lavar/pendurar panos laváveis e levar esquecidos a Perdidos e Achados.',
    ],
  },
  {
    codigo: 'SANITARIO_PEQ',
    setorNome: 'Sanitário Pequeno (Apoio)',
    voluntariosPrevistos: 1,
    momento: 'Durante e Final',
    corPanoPrincipal: 'Vermelho',
    alertaSeguranca: 'Manter kits separados por cor (azul = pia/espelho, laranja = vaso, vermelho = piso). Luvas obrigatórias.',
    kit: [
      { descricao: 'Luva Nitrílica (par)', quantidade: 1 },
      { descricao: 'Borrifador desinfetante + detergente', quantidade: 2 },
      { descricao: 'Panos azul / laranja / vermelho', quantidade: 6 },
      { descricao: 'Mop úmido + Rodo + Sacos de lixo 20L/40L', quantidade: 4 },
    ],
    etapas: [
      'Verificar reposição de insumos durante os intervalos.',
      'Higienizar pia, espelho, vaso sanitário e piso ao final do dia.',
      'Esvaziar lixeira, aplicar desinfetante no vaso e desligar lâmpada.',
    ],
  },
  {
    codigo: 'VESTIARIOS',
    setorNome: 'Vestiários (Batismo)',
    voluntariosPrevistos: 2,
    momento: 'Após o Batismo',
    corPanoPrincipal: 'Vermelho',
    alertaSeguranca: 'ATENÇÃO A PISO MOLHADO: Secar continuamente durante e logo após o batismo para evitar quedas entre piscina e vestiários (CO-1 §26).',
    kit: [
      { descricao: 'Luva Nitrílica (pares)', quantidade: 2 },
      { descricao: 'Rodo com cabo + Balde espremedor + Mop úmido', quantidade: 2 },
      { descricao: 'Desinfetante + Detergente + Panos azul/laranja/vermelho', quantidade: 6 },
      { descricao: 'Sacos de lixo 40L', quantidade: 4 },
    ],
    etapas: [
      'Logo após o batismo: recolher lixo, puxar excesso de água com rodo e secar o piso completamente.',
      'Higienizar bancos, cabides, duchas e sanitários internos.',
      'Verificar roupas/toalhas esquecidas e entregar em Perdidos e Achados.',
      'Ao término: fechar portas e desligar todas as lâmpadas.',
    ],
  },
  {
    codigo: 'RUAS',
    setorNome: 'Ruas e Calçadas (Área Externa)',
    voluntariosPrevistos: 4,
    momento: 'Final do Dia',
    corPanoPrincipal: 'Azul',
    alertaSeguranca: 'Atenção à movimentação de veículos/ônibus no estacionamento e objetos cortantes ao recolher resíduos.',
    kit: [
      { descricao: 'Luva de proteção / nitrílica (pares)', quantidade: 4 },
      { descricao: 'Vassourão externo + Pá coletora', quantidade: 4 },
      { descricao: 'Sacos de lixo reforçados 100L', quantidade: 8 },
    ],
    etapas: [
      'Varrer e recolher papéis, copos e resíduos nas calçadas, pátio e área de alimentação externa.',
      'Separar recicláveis (latas/garrafas) conforme orientação local.',
      'Depositar todos os sacos fechados na lixeira principal.',
    ],
  },
  {
    codigo: 'LIXO',
    setorNome: 'Remoção do Lixo e Lixeiras',
    voluntariosPrevistos: 2,
    momento: 'Durante e Final',
    corPanoPrincipal: 'Laranja',
    alertaSeguranca: 'CUIDADO COM OBJETOS CORTANTES (S-330 §39 / CO-1 §40): nunca comprimir sacos com as mãos; segurar pela boca do saco usando luvas nitrílicas.',
    kit: [
      { descricao: 'Luva Nitrílica reforçada (pares)', quantidade: 2 },
      { descricao: 'Sacos de lixo 20L (sanitários/salas)', quantidade: 20 },
      { descricao: 'Sacos de lixo 100L (coletores centrais)', quantidade: 15 },
      { descricao: 'Carrinho coletor de lixo', quantidade: 1 },
    ],
    etapas: [
      'No intervalo do meio-dia: recolher sacos cheios dos banheiros e área de alimentação e repor sacos limpos.',
      'Ao final do dia: recolher todo o lixo de todos os setores e levar até a lixeira em frente à sala de limpeza.',
      'Higienizar lixeiras sujas e separar recicláveis quando aplicável.',
    ],
  },
];

/**
 * 18 itens literais da "VISTORIA FINAL APÓS O EVENTO" — Manual de Funcionamento SA Guarapari [Março-26], p. 19.
 */
export const VISTORIA_FINAL_18_ITENS: string[] = [
  'A área (piso) de alimentação foi devidamente limpa.',
  'Os setores de Cuidados Infantis e Pequenos Curativos estão limpos, com portas e janelas fechadas e lâmpadas desligadas.',
  'Itens esquecidos no salão foram levados pelo responsável de Perdidos e Achados, e a lista foi deixada com o Plantonista de Evento.',
  'As portas dos departamentos do palco estão fechadas.',
  'Todas as janelas das salas administrativas foram fechadas.',
  'Todas as luzes das salas administrativas foram apagadas.',
  'Todas as portas do auditório e acesso ao palco foram fechadas.',
  'Os vestiários do batismo estão limpos, portas fechadas e lâmpadas desligadas.',
  'Os banheiros estão limpos e foi jogado desinfetante nos vasos sanitários e mictórios.',
  'Todos os cestos dos sanitários foram esvaziados.',
  'Todas as portas dos sanitários foram fechadas e as lâmpadas desligadas.',
  'Todas as lâmpadas do auditório foram apagadas.',
  'Todas as vassouras, rodos e vassourões foram pendurados corretamente nos armários do departamento de limpeza.',
  'Todo o lixo foi recolhido e colocado nas lixeiras.',
  'Todos os panos sujos foram lavados e pendurados no varal.',
  'Todos os itens e materiais de limpeza foram recolhidos ao departamento de limpeza.',
  'As chaves dos departamentos foram devolvidas ao Plantonista de Evento.',
  'Foram deixados com o Plantonista os 5 formulários obrigatórios (Evento, Perdidos e Achados, Estacionamento, Inspeção Final e Problemas Encontrados).',
];

/* ============================================================================
 * ENUMS & ORIENTAÇÕES — APP 6: TRANSPORTE (SCT + CONGREGAÇÕES + CO-43)
 * ============================================================================ */

export const DIRECAO_SEGURA_ALERTAS = [
  {
    titulo: 'Evite pressa e distrações',
    detalhe: 'Planeje o horário de saída com antecedência e mantenha atenção total ao trânsito (Informativo Transportes).',
  },
  {
    titulo: 'Observe o ambiente antes de manobrar',
    detalhe: 'Cheque postes, marquises, cones, veículos estacionados e pedestres — peça auxílio de um indicador nas manobras.',
  },
  {
    titulo: 'Tenha cuidado com os pontos cegos',
    detalhe: 'Atenção redobrada em ônibus, vans e caminhões; nunca permita passageiros desembarcando enquanto o ônibus vizinho manobra.',
  },
];

export const REGRAS_SCT_RESUMO = [
  'Valor da passagem definido exclusivamente pelo Coordenador do SCT do evento (nenhum ancião pode alterar). Sem reembolso por desistência de última hora.',
  'Congregação registra pagamentos com Recibo (S-24) e Folha de Contas (S-26) separada, realizando 1 transferência bancária única direto à empresa + envio do comprovante.',
  'Crianças 0–5 anos: gratuitas no colo (levar Certidão de Nascimento). Maiores de 5 anos pagam assento. Menores de 12 anos desacompanhados dos pais exigem autorização com firma reconhecida.',
  'Anúncio na última reunião de meio de semana: levar o MESMO documento com foto informado na lista de passageiros + cartão Diretivas Antecipadas (dpa).',
  'Nunca contratar ônibus de prefeitura (risco de responsabilidade civil). Conferir CRF estadual / ANTT válido e auditar contas ao final do evento.',
];

export const VALOR_STYLE: Record<ValorItem, { bg: string; text: string; border: string; restricted: boolean }> = {
  Baixo: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300', restricted: false },
  Comum: { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200', restricted: false },
  Médio: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-300', restricted: false },
  Alto: { bg: 'bg-orange-100', text: 'text-orange-900', border: 'border-orange-300', restricted: true },
  Precioso: { bg: 'bg-rose-100', text: 'text-rose-900', border: 'border-rose-300', restricted: true },
};

export const STATUS_STYLE: Record<StatusItem, { bg: string; text: string; dot: string }> = {
  'Ainda Guardado': { bg: 'bg-amber-100', text: 'text-amber-900', dot: 'bg-amber-500' },
  'Em Conferência': { bg: 'bg-indigo-100', text: 'text-indigo-900', dot: 'bg-indigo-500' },
  'Já Entregue': { bg: 'bg-emerald-100', text: 'text-emerald-900', dot: 'bg-emerald-500' },
  DESPACHADO: { bg: 'bg-slate-200', text: 'text-slate-800', dot: 'bg-slate-600' },
};

export const DESTINO_STYLE: Record<Exclude<DestinoSA, ''>, { bg: string; text: string; label: string }> = {
  DESCARTAR: { bg: 'bg-rose-100', text: 'text-rose-900', label: 'Descartar' },
  DOAR: { bg: 'bg-emerald-100', text: 'text-emerald-900', label: 'Doar' },
  VENDER: { bg: 'bg-amber-100', text: 'text-amber-900', label: 'Vender (Conta Circuito)' },
  CONTAS: { bg: 'bg-blue-100', text: 'text-blue-900', label: 'Entregue Depto. Contas' },
};
