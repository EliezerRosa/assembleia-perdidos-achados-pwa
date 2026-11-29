# Estado Atual do Projeto — Suíte Eventos PWA v3 (6 Apps Embutidos)

**Última atualização:** 2026-11-29  
**Workspace local:** `C:\Antigravity - Assembleia`  
**Repositório remoto:** `origin/main` (GitHub `EliezerRosa/assembleia-perdidos-achados-pwa`)  
**Deploy GitHub Pages (HTTPS + PWA):** https://eliezerrosa.github.io/assembleia-perdidos-achados-pwa/  
**CI/CD:** `.github/workflows/deploy-pages.yml` (`typecheck` → `test` → `build` → GitHub Pages)

---

## Status Geral

- **Suíte Eventos PWA v3 (PC + Mobile, `schemaVersion = 3`, 100% retrocompatível com v1/v2):** Concluída, validada com `tsc --noEmit` (0 erros), **9 arquivos de testes Vitest aprovados** e build PWA Workbox limpo.
- **App Embutido 1 — Perdidos & Achados + Guarda-Volumes:** Foto → Etiqueta → Foto, §54–58, Procurados, Destinar SA (>=60d + Reverter <7d), Excel 25 cols, `PA.txt`, `ANEXO 1` 15l/pág A4 + `Relatório Final` A4.
- **App Embutido 2 — Presidência do Congresso:** Painel *Evento em Foco*, Folha Sessão A4, Programa 3 dias × 2 turnos, orador + 3 substitutos, Check-in 3 etapas, Ensaio no Palco, Cronômetro Dual-Mode (*Ao Vivo* vs *Ensaio Pessoal*), Demonstrações/Entrevistas, Guia Áudio & Vídeo (`Dica Play` + `Ativar Play`), Agenda, Lembretes RBAC 7 perfis e Referências.
- **App Embutido 3 — Resumo de A Sentinela:** Estudo + Ordem de Entrada com cascata cronológica em segundos, coreografia `ESQUERDA`/`DIREITA`/`TRIBUNA` (`#FFD700` + alerta lado repetido), Galeria, Substituições, Deck Imagens A/V, Estúdio Áudio offline (`MediaRecorder` 16 kbps) + Salvar/Recuperar + `Áudio Completo` (fallback TTS) + mural `Conversar Com Todos`.
- **App Embutido 4 — Departamento de Indicadores & Estacionamento (`IndicadoresView.tsx`, `indicadoresService.ts`):**
  - Planta operacional interativa de **Guarapari/ES** (10 Setores coloridos `A–J`, 6 Entradas `01–06`, Tanque Batismal, Palco Entrada, Sala Técnica/Contas, Corredores, Hall/Ônibus + horários `07:00/07:30/08:00/08:15`);
  - Escala de **21 postos × 6 faixas horárias** (4 turnos normais + **2 sub-turnos de intervalo contínuo** `12:10–12:40` e `12:40–13:20`), Check-in, crachá `CO-19a`, WhatsApp e impressão A4;
  - **Cartão de Contagem da Assistência (`CO-24`)** simultâneo por setor + *streaming* (`CO-1 §17`) + impressão A4;
  - **Estacionamento (`CO-65`)**: portões, coletes/cones, vagas PCD, área extra, rondas em duplas, relatório de ocorrências para o Representante SA, atalho direto **Pessoa Perdida → Achados (Pol. #56)** e protocolos de emergência (*Evitar, Negar, Defender*).
- **App Embutido 5 — Departamento de Limpeza (`LimpezaView.tsx`, `limpezaService.ts`):**
  - As **9 Fichas de Limpeza oficiais do Manual SA Guarapari (Março/26)** com kits (Retirado/Devolvido), alertas críticos de segurança, **código de cores de panos** (`Azul`/`Laranja`/`Vermelho`), aviso `DC-93` (pré-evento A-2) e atalho **Item Esquecido → Achados**;
  - **Rondas de Sanitários (`CO-1 §39`)** + **Controle de Estoque em Sala Trancada (`CO-1 §36`)** com alerta de estoque mínimo;
  - **Vistoria Final após o Evento (18 itens oficiais pág. 19)** + conferência dos **5 formulários ao Plantonista** + **Problemas Encontrados (pág. 20)** com impressão A4 para assinatura.
- **App Embutido 6 — Departamento de Transporte (`SCT` + Congregações + `CO-43`) (`TransporteView.tsx`, `transporteService.ts`):**
  - Vínculo formal **Evento ↔ Congregações (`SCTCong.pdf`)**: Coordenador local, vagas reservadas, valor único, status do comprovante bancário único, `S-24`/`S-26`, anúncio WhatsApp pronto (`dpa` + documento) e **Caronas Solidárias**;
  - **Ônibus Compartilhados** entre 2–3 congregações com paradas numeradas (1ª..5ª), CRF/ANTT, checklist do Capitão (placa, sobriedade, vistoria ida/volta → Achados) e **Planilha de Assentos (`SH-Planilha` até 63 lugares + CSV + regras de crianças `0–5` colo grátis e menores `<12` com autorização)**;
  - **Controle de Qualidade (`SH-Relatório` — 9 critérios)** com alerta automático para envio ao Regional SCT + informativo **Direção Segura (como evitar colisões com objetos fixos)** + auditoria financeira (sobra Obra Mundial);
  - **Transporte de Equipamentos (`CO-43` / `CO-30` / `CO-31`)**: etiquetas alfanuméricas `10A/10B` ou em lote + Declaração para Transporte em 3 vias.
- **Backbone Compartilhado:** `EquipeVoluntariosView` (Voluntários + **Departamentos & Setores auto-numerados** padrão Glide), `CONGREGACAO`, seletor dos **6 Apps** no topo do `AppShell`, `voiceService` expandido para todos os 6 apps, `mergeService` consolidando todas as coleções v1/v2/v3 e **MER + UML v3 (29 entidades)** atualizados em `docs/MER.md`, `docs/UML.md`, `docs/ARQUITETURA.md`, `docs/mer_uml_visual.html`, `public/mer-uml-visual.html` e `ArchitectureView.tsx`.

---

## Arquitetura de Arquivos

- `src/types/domain.ts` — Contratos estritos das **29 entidades** + `AppSuiteMode` (6 apps) + `SyncBundle` v1/v2/v3.
- `src/constants/catalog.ts` — `SCHEMA_VERSION = 3`, enums oficiais, 21 postos Guarapari, 9 fichas de limpeza Guarapari (Março/26), 18 itens Vistoria Final, protocolos `CO-23`/`CO-65` e `SCTCong`/`Direção Segura`.
- `src/services/` — **11 serviços puros**: `storageService`, `photoService`, `trackingService`, `presidenciaService`, `sentinelaService`, `indicadoresService`, `limpezaService`, `transporteService`, `mergeService`, `excelService`, `voiceService`.
- `src/store/useAppStore.tsx` — Store reativo unificado dos **6 apps** persistido em `localStorage` (`assembleia_pa_db_v1`).
- `src/components/views/` — 18 views/modais cobrindo os **6 apps** + Equipe/Setores + Sync + MER/UML v3.
- `src/__tests__/` — **9 suítes Vitest** (`tracking`, `presidencia`, `sentinela`, `indicadores`, `limpeza`, `transporte`, `voice`, `merge`, `excel`).
