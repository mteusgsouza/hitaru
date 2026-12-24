# 15 — Relatórios e calendário

O usuário vê quanto estudou, em quais dias e o que fez em cada um, e pode exportar o relatório.

Mock: ainda não existe. O primeiro passo da etapa é criar `docs/mock/Reports.dc.html` e **aprovar com o usuário antes
do código**.

## Telas

Rota nova `/progress`, aberta pelo Perfil ("Relatórios"). `/report` já é a tela de denúncia.

- **Período:** semana, mês, ano ou personalizado, com navegação para o anterior e o seguinte.
- **Resumo:** horas totais, de cards, de imersão e de simulado; dias ativos; comparação com o período anterior.
- **Calendário mensal:** intensidade pelo tempo do dia e marcas para cards, diário, simulado e desafio. A informação
  não pode depender só da cor. Tocar num dia abre o detalhe:
  - tempo e respostas por modo;
  - registros do diário (abrem `/entry/[id]`) e frases capturadas;
  - simulados com nota e frases escritas nos desafios;
  - treinos da Agenda feitos.
- **Imersão:** horas por tipo, obras com mais tempo, compreensão ao longo do tempo e frases capturadas.
- **Estudo:** um modo por vez: tempo, respostas, cards novos, dominados e retenção.
- **Constância:** sequência atual e maior sequência, dias da semana e horários em que mais estuda.
- **JLPT:** notas dos simulados por seção, ao longo do tempo e por nível.
- Sem dados no período, cada bloco explica o que fazer para preenchê-lo.

## Regras

- **Tempo de cards:** soma de `ReviewLog.durationMs`, com no máximo 60 s por resposta, para um card esquecido aberto
  não inflar as horas. O teto vale só na leitura; o histórico não muda. Respostas importadas do Anki contam.
- **Tempo de imersão:** `ImmersionEntry.minutes`, no dia de `consumedAt`.
- **Modos:** o tempo pode ser somado entre modos; retenção, dominados e respostas nunca se misturam.
- **Dia ativo:** ao menos uma resposta, registro no diário, simulado ou frase de desafio. Dias no horário local.
- **Sequência:** passa a usar o dia ativo, então o diário também a mantém. Muda em Hoje, no Perfil e no aviso de
  sequência em risco, com o mesmo cálculo nos três lugares.
- **"Aula" = treino da Agenda.** Só treinos feitos aparecem: os planos não guardam histórico de edição, então marcar
  "perdido" no passado poderia ser falso. O feito também é calculado pelos planos atuais, com a regra de `GetAgenda`.
- **Simulado:** passa a gravar a duração. Os antigos aparecem com nota, mas sem tempo, e não entram nas horas.

## Como fazer

1. **Mock** da tela, do detalhe do dia e do PDF; aprovação.
2. **Domínio** em `core/src/reports`, em funções puras: `cappedDuration`, `activeDays`, `longestStreak`, agrupamento por
   dia e períodos. Reaproveitar `studyStreak`, `retentionOf`, `masteryDates` e `Range`.
3. **Portas:** `ChallengeRepository.findAll` e `MockExamRepository.findAll`, em memória e SQLite, no teste de contrato.
4. **Migração `009`:** `mock_exams.duration_ms` (opcional). A tabela é sincronizada: seguir a nota de
   `packages/db/src/syncedTables.ts` e zerar `sync_state.cursor` (os gatilhos da `007` já servem).
   `SubmitMockExam` recebe o tempo gasto, limitado à duração da prova.
5. **Casos de uso:** `GetStudyReport(range, template)`, `GetStudyCalendar(month)`, `GetDayActivity(date)` e
   `ExportStudyReport(range, format)`.
6. **Sequência** pelo dia ativo em `GetTodaySummary`, `GetProfileSummary` e `RefreshReminders`.
7. **UI:** `MonthCalendar` em `packages/ui`, só com tokens e rótulo de acessibilidade por dia; gráficos com `StatBars`.
   No desktop, calendário e detalhe do dia lado a lado.
8. **Exportação**, reaproveitando `di/fileExchange` (salvar na web, compartilhar no celular):
   - **CSV:** uma linha por atividade (data, tipo, modo ou mídia, título, minutos, respostas, acertos), em UTF-8 com BOM
     para abrir com acentos no Excel. Neutralizar textos que começam com `=`, `+`, `-` ou `@`.
   - **PDF:** resumo, calendário e gráficos do período. `expo-print` no celular; na web e no desktop, a impressão do
     navegador. Onde isso não funcionar (testar cedo no Tauri), o PDF vem do endpoint abaixo.

### PDF pelo servidor (só se o local não funcionar)

`POST https://hitaru.mateusgsouza.com.br/api/report-pdf`, uma função da Vercel no mesmo projeto (`apps/mobile/api/`). O resto do
relatório e o CSV continuam no aparelho e funcionam offline.

- **Entrada:** o relatório do período já calculado, em JSON, e não o histórico de respostas. Nunca HTML: o modelo do PDF
  fica no servidor, para ninguém usar o endpoint para gerar páginas quaisquer.
- **Privacidade:** o relatório inclui títulos do diário. A função não grava nem registra o conteúdo em log, e a tela
  avisa que o PDF será gerado pela internet.
- **Acesso:** só com conta. O app envia o token da sessão do Supabase e a função o valida antes de gerar; sem token
  válido, responde 401. Também valida o formato e limita o tamanho e o uso por conta. Quem usa sem conta vê o convite
  para entrar e continua com o CSV.
- **CORS:** liberar só as origens do app desktop (`http://tauri.localhost` no Windows, `tauri://localhost` no
  macOS/Linux). O CSP do Tauri já permite `https:`.
- **Fonte:** embutir uma fonte japonesa no PDF, senão os títulos saem em branco.
- **Sem internet ou com erro:** mensagem clara e a opção de exportar em CSV.
- O adaptador fica atrás de uma porta `ReportPrinter` em `core`, escolhido no `di/container.ts`; o endereço vem de uma
  variável `EXPO_PUBLIC_*`.
- Conferir que `/api` não cai na regra de `vercel.json` que manda tudo para `index.html`, e publicar a função **antes**
  do app desktop que a usa.

## Pronto quando

- Os totais batem com um histórico de exemplo calculado à mão, incluindo card esquecido aberto, registro com data
  passada, virada do dia, mês e ano, e período vazio.
- Um dia só com diário mantém a sequência em Hoje, no Perfil e no aviso.
- Um simulado novo grava o tempo e ele chega a outro aparelho pelo sync; um antigo continua abrindo.
- Com 60 mil respostas (como no teste da etapa 07), a tela abre em até 1 s na web; se não, somar por dia no SQL.
- CSV e PDF conferidos na web e no desktop (se o endpoint for usado, também contra a Vercel, sem internet e sem conta); `pnpm test`, `pnpm typecheck` e `pnpm lint` limpos.

## Fora da etapa

- Aulas externas (professor, curso): pediriam um registro novo.
- Envio automático por e-mail, comparação com outras pessoas e link público.
- Histórico de treinos perdidos.
