# Arquitetura e Decisões Técnicas — Suíte Eventos PWA (v3)

## 1. Visão Geral

A **Suíte Eventos PWA (v3)** é uma **suíte offline-first unificada com 6 Apps Embutidos** e **29 entidades** (100% retrocompatível com v1/v2), cobrindo todos os principais departamentos operacionais de Assembleias e Congressos:

1. **App 1 — Perdidos & Achados + Guarda-Volumes**: Foto → Etiqueta Gêmea → Foto, políticas §54–58, Itens Procurados, Deck Swipe Destinar SA (>=60d + reversão <7d), Excel 25 colunas, `PA.txt` Acrobat e impressão A4 (`ANEXO 1` 15 linhas/pág + `Relatório Final`).
2. **App 2 — Presidência do Congresso**: Painel *Evento em Foco*, grade 3 dias × 2 turnos, Oradores + 3 Substitutos (com clonagem rápida e promoção em 1 toque), Check-in em 3 etapas, Ensaio no Palco, Cronômetro Dual-Mode (*Ao Vivo* vs *Ensaio Pessoal*) com alertas `-1 min` e `PASSOU DA HORA`, Participantes de Demonstrações/Entrevistas (`Programa Parte`), Guia de Áudio & Vídeo com `Dica Play` e toggle `Ativar Play`, Agenda, Lembretes filtrados por 7 perfis RBAC e Documentos de Referência.
3. **App 3 — Resumo de A Sentinela**: Cabeçalho do estudo, Ordem de Entrada reordenável (`↑`/`↓`) com **motor cronológico em cascata em segundos** (30s padrão), coreografia de palco `ESQUERDA` / `DIREITA` / `TRIBUNA` com banner dourado `#FFD700` e alerta automático de lado consecutivo repetido, Galeria de Comentaristas, Matriz de Substituições, Deck **Imagens a Exibir** para A/V, Estúdio de Áudio offline (`MediaRecorder` 16 kbps + ditado `pt-BR` + Salvar/Recuperar snapshot), Player sequencial **`Áudio Completo`** com fallback TTS e mural `Conversar Com Todos`.
4. **App 4 — Departamento de Indicadores & Estacionamento**: Planta operacional interativa de **Guarapari/ES** (10 setores coloridos A–J, 6 entradas, Tanque Batismal, Palco/Sala Técnica/Contas, Corredores, Ônibus), Escala de **21 postos × 6 faixas** (incluindo os 2 sub-turnos de intervalo contínuo), **Cartão de Contagem da Assistência (`CO-24`)** com *streaming* (`CO-1 §17`), controle operacional de **Estacionamento (`CO-65`)**, relatório de ocorrências para o Representante do SA e protocolos de emergência (`CO-23` + *Evitar, Negar, Defender*).
5. **App 5 — Departamento de Limpeza**: As **9 Fichas de Limpeza oficiais do Manual SA Guarapari (Março/26)** com kits de materiais, código rígido de cores de panos (`Azul`, `Laranja`, `Vermelho`), aviso `DC-93`, **Rondas de Sanitários (`CO-1 §39`)**, **Controle de Estoque em sala trancada (`CO-1 §36`)**, e **Vistoria Final de 18 itens + 5 formulários obrigatórios + Problemas Encontrados** prontos para impressão A4.
6. **App 6 — Departamento de Transporte (`SCT` + Congregações + `CO-43`)**: Vínculo formal **Evento ↔ Congregações (`SCTCong.pdf`)**, controle financeiro (`S-24`/`S-26` + comprovante único + auditoria/sobra Obra Mundial), **Caronas Solidárias**, **Ônibus compartilhados** entre 2–3 congregações com paradas numeradas (1ª..5ª), **Planilha de Assentos (`SH-Planilha` até 63 lugares + CSV + regras de crianças `0–5` e menores `<12`)**, **Relatório de Controle de Qualidade (9 critérios)**, informativo **Direção Segura** e **Transporte de Equipamentos (`CO-43`/`CO-30`/`CO-31`)**.
7. **Backbone Compartilhado**: Cadastro unificado de **Congregações**, **Equipe & Voluntários**, **Departamentos & Setores auto-numerados** (`Homem-Chave` / `Capitão` / `Voluntários`), comandos de voz `pt-BR`, e mesclagem multi-dispositivo JSON (`SyncBundle` v1/v2/v3).

## 2. Stack e Persistência (Migração v1/v2 → v3)

| Camada | Tecnologia | Decisão |
| --- | --- | --- |
| Build & Tipos | **Vite 6** + **TypeScript 5.8 (strict)** | Code-splitting (`vendor`, `xlsx`, `mermaid`) e tipagem estrita |
| UI & Ergonomia | **React 19** + **Tailwind CSS v4** + **Lucide** | Seletor de 6 Apps no topo, Sidebar no PC, Bottom Nav dinâmica no Mobile, Alto Contraste e `@media print` A4 |
| Offline / PWA | **vite-plugin-pwa (Workbox)** | Pré-cache completo para funcionamento 100% sem internet no Salão |
| Persistência | **`localStorage` (`assembleia_pa_db_v1`, schema v3)** | Migração automática e retrocompatível: bases v1/v2 abrem sem perder nenhum dado |
| Áudio & Voz | **Web Speech API (`pt-BR`)** + **`MediaRecorder` (16 kbps)** | Navegação por voz para todos os 6 apps, ditado, leitura TTS e gravação local leve |
| Mesclagem | **`mergeService.ts` (`SyncBundle` v1/v2/v3)** | Consolida todos os 6 apps entre vários celulares e PCs preservando retrocompatibilidade |
| Testes | **Vitest** | 9 suítes cobrindo Achados, Presidência, Sentinela, Indicadores, Limpeza, Transporte, Voz, Merge e Excel |

## 3. Privacidade e LGPD

- Repositório **público** (necessário para GitHub Pages gratuito): **zero PII / zero dados reais** versionados no Git.
- O conjunto de demonstração (`createDemoSeedData`) contém exclusivamente dados sintéticos fictícios cobrindo todos os 6 apps embutidos.
