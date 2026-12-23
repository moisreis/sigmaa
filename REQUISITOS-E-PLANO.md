# SIGMAA — Requisitos e Plano de Implementação

> Documento de trabalho gerado em 2026-12-22 para consolidar os requisitos enviados, a situação atual do projeto e o plano acordado.

## 1. Contexto

- Projeto: SIGMAA (Sistema Integrado de Gestão Acadêmica Aplicada).
- Stack observada: Next.js (App Router) + Payload CMS + Postgres (`payload.config.ts`, `package.json`).
- Objetivo deste documento: registrar o baseline atual e o plano por etapas para atingir 100% dos requisitos funcionais (RF).

## 2. Dados enviados

### 2.1 Lista de requisitos (RF)

| ID | Requisito | Prioridade |
|---|---|---:|
| RF-ACE-001 | O sistema deve autenticar o usuário por e-mail e senha. | M |
| RF-ACE-002 | O sistema deve associar cada conta a um dos perfis: administrator, teacher, student ou guardian. | M |
| RF-ACE-003 | O sistema deve restringir o acesso às funcionalidades conforme o perfil da conta. | M |
| RF-ACE-004 | O sistema deve permitir que o coordenador cadastre, edite e desative contas de usuário. | M |
| RF-ACE-005 | O sistema deve vincular cada responsável a um ou mais alunos. | M |
| RF-GAC-001 | O sistema deve permitir que o coordenador configure a identidade visual da instituição. | M |
| RF-GAC-002 | O sistema deve permitir que o coordenador cadastre períodos letivos com data de início e de término. | M |
| RF-GAC-003 | O sistema deve permitir que o coordenador cadastre disciplinas e turmas. | M |
| RF-GAC-004 | O sistema deve permitir que o coordenador aloque um professor a uma disciplina em uma turma. | M |
| RF-GAC-005 | O sistema deve permitir que o coordenador cadastre alunos com seus dados pessoais. | M |
| RF-GAC-006 | O sistema deve permitir que o coordenador matricule um aluno em uma turma. | M |
| RF-GAC-007 | O sistema deve permitir que o coordenador encerre ou transfira uma matrícula, preservando o histórico do aluno. | S |
| RF-GAC-008 | O sistema deve permitir que o coordenador defina a regra de cálculo da média e a média mínima de aprovação. | M |
| RF-DIA-001 | O sistema deve permitir que o professor registre a frequência dos alunos por aula. | M |
| RF-DIA-002 | O sistema deve permitir que o professor lance notas por avaliação. | M |
| RF-DIA-003 | O sistema deve calcular a média de cada aluno por período, conforme a regra definida em RF-GAC-008. | M |
| RF-DIA-004 | O sistema deve calcular o percentual de faltas de cada aluno por disciplina e período. | M |
| RF-DIA-005 | O sistema deve registrar, em cada alteração de nota ou frequência, o autor, a data, o valor anterior e o novo valor. | M |
| RF-DIA-006 | O sistema deve permitir que o coordenador bloqueie lançamentos de um período encerrado. | S |
| RF-DIA-007 | O sistema deve permitir que o aluno consulte suas próprias notas e frequência. | M |
| RF-DIA-008 | O sistema deve permitir que o responsável consulte as notas e a frequência dos alunos vinculados a ele. | M |
| RF-AVA-001 | O sistema deve permitir que o professor cadastre questões objetivas com alternativas e indicação da resposta correta. | M |
| RF-AVA-002 | O sistema deve permitir que o professor cadastre questões discursivas. | M |
| RF-AVA-003 | O sistema deve permitir que o professor classifique cada questão por disciplina, assunto e nível de dificuldade. | S |
| RF-AVA-004 | O sistema deve permitir que o professor monte uma prova ou atividade selecionando questões do banco de questões. | M |
| RF-AVA-005 | O sistema deve gerar a prova ou atividade em arquivo PDF com a identidade visual configurada em RF-GAC-001. | M |
| RF-AVA-006 | O sistema deve preencher automaticamente o cabeçalho do documento com instituição, disciplina, turma, professor e data. | M |
| RF-AVA-007 | O sistema deve gerar o gabarito de cada prova com questões objetivas. | M |
| RF-AVA-008 | O sistema deve permitir a geração de versões da mesma prova com ordem de questões e alternativas embaralhada. | C |
| RF-AVA-009 | O sistema deve corrigir automaticamente as questões objetivas, comparando as respostas informadas com o gabarito. | M |
| RF-AVA-010 | O sistema deve permitir que o professor lance manualmente a nota das questões discursivas. | M |
| RF-AVA-011 | O sistema deve consolidar a nota final da avaliação e lançá-la no diário após confirmação do professor. | M |
| RF-DES-001 | O sistema deve exibir ao professor o desempenho por aluno, turma e disciplina. | M |
| RF-DES-002 | O sistema deve exibir a evolução das notas do aluno ao longo dos períodos letivos. | S |
| RF-DES-003 | O sistema deve permitir que o coordenador defina os limites de média e de faltas que caracterizam risco. | M |
| RF-DES-004 | O sistema deve gerar um alerta de risco quando a média ou o percentual de faltas do aluno ultrapassar os limites definidos em RF-DES-003. | M |
| RF-DES-005 | O sistema deve exibir, em cada alerta, o critério e os dados que o originaram. | M |
| RF-DES-006 | O sistema deve permitir que o professor ou o coordenador confirme ou descarte um alerta, registrando justificativa. | M |
| RF-DES-007 | O sistema deve exibir ao coordenador um painel consolidado de alertas e indicadores por turma. | S |
| RF-DES-008 | O sistema não deve utilizar dados sensíveis, como raça e cor, como critério de geração de alertas. | M |
| RF-DES-009 | O sistema deve permitir que o coordenador visualize indicadores agregados desagregados por raça e cor, sem identificação individual. | C |
| RF-COM-001 | O sistema deve permitir que o coordenador e o professor publiquem comunicados para uma turma. | M |
| RF-COM-002 | O sistema deve permitir que o responsável visualize os comunicados das turmas dos alunos vinculados a ele. | M |
| RF-COM-003 | O sistema deve notificar o responsável quando for registrada falta ou alerta de risco confirmado de aluno vinculado. | S |
| RF-COM-004 | O sistema deve permitir troca de mensagens entre responsável e professor. | C |
| RF-DOC-001 | O sistema deve emitir o boletim do aluno por período em PDF, com a identidade visual da instituição. | M |
| RF-DOC-002 | O sistema deve emitir declaração de matrícula em PDF, com a identidade visual da instituição. | S |
| RF-DOC-003 | O sistema deve emitir o histórico escolar do aluno em PDF. | C |

### 2.2 Restrição de escopo de UI (definida em discussão)

- O projeto já usa Payload CMS; **não recriar no frontend telas que o Payload já fornece**.
- **`src/app/(frontend)/`**: apenas experiência de **`student` e `guardian`** (login/acesso, consultas próprias, comunicados, documentos/ações permitidas ao perfil).
- **Payload Admin (`/admin`)**: backoffice de **`administrator` e `teacher`** (e gestão interna). CRUDs/listagens como usuários, questões, turmas, disciplinas, avaliações etc. devem usar o Payload nativo.
- Quando um RF exigir comportamento além do CRUD nativo (PDF, gabarito, correção, consolidação, painéis, notificações), implementar como **customização do Payload** (hooks, endpoints, actions/buttons, views/components admin, jobs/rotas server-side), e não como tela em `src/app/(frontend)/`.

## 3. Situação atual (baseline)

### 3.1 O que já existe

**Infra/estrutura**
- Next.js 16 + Payload 3 + Postgres (`payload.config.ts`, `src/app/(payload)/*`).
- Admin Payload em `/admin`; import map/admin layout configurados.
- Branding inicial do admin: `src/app/(payload)/custom.scss`, `src/components/graphics/Logo.tsx`, `src/components/graphics/Icon.tsx`, `public/images/identity/logo.svg`, `public/favicon.ico`.

**Coleções Payload (registradas em `payload.config.ts`)**
- `Attendance`, `Assessments`, `Exams`, `Grades`, `Institutions`, `Media`, `Questions`, `Users`, `TeachingAssignments`, `SchoolClasses`, `Subjects`.
- `RiskAlerts` existe em `collections/RiskAlerts.ts`, mas **não está registrada** em `payload.config.ts`.

**Acesso/autenticação (parcial)**
- `Users` com `auth: true` e perfis `administrator/teacher/student/guardian` (`collections/Users.ts`).
- Login custom de aluno por **matrícula + senha** em `src/app/(frontend)/(auth)/sign-in/*` e `src/lib/auth.ts` (não atende literalmente RF-ACE-001, que pede e-mail+senha).
- Regras de `access` por role em parte das coleções (Users, Attendance, Grades, Exams, Questions, Subjects/Classes/Assignments/Institutions).

**Dados acadêmicos (base)**
- Usuário/aluno com dados pessoais, endereço, responsáveis (`guardians`) e turma (`schoolClass`) em `Users`.
- Disciplinas (`Subject`), turmas (`SchoolClasses`), atribuição professor-disciplina-turma (`TeachingAssignments`).
- Avaliações (`Assessments`), frequência (`Attendance`), notas (`Grades`), questões (`Questions`), provas (`Exams`).

**Frontend student/guardian (inicial)**
- Layout principal: `src/app/(frontend)/main/layout.tsx`.
- Painel do aluno: `src/app/(frontend)/main/student/page.tsx` (CRM real, frequência geral real, próximas avaliações real; cards/listas ainda mock).
- Perfil do aluno: `src/app/(frontend)/main/student/[id]/page.tsx` + `student-profile-form.tsx` (edição de campos permitidos/avatar).
- Disciplinas do aluno: `src/app/(frontend)/main/student/subjects/page.tsx` (cards clicáveis com professor e gráfico de notas recentes quando houver) e detalhe `.../subjects/[id]/page.tsx`.

**Cálculos/serviços existentes**
- `lib/calculateCrm.ts` (média/CR por turma/atribuição com peso/carga horária).
- `lib/calculateAverageAttendance.ts` (frequência média geral do aluno).
- `lib/evaluateRisk.ts` (motor de risco por média/faltas; precisa correção/integração).

### 3.2 Bloqueadores/gaps técnicos

- `collections/RiskAlerts.ts` não registrada em `payload.config.ts`.
- Erros de TypeScript pré-existentes conhecidos (`npx tsc --noEmit`): `collections/Attendance.ts`, `collections/Grades.ts`, `collections/RiskAlerts.ts`, `lib/evaluateRisk.ts`.
- `evaluateRisk.ts` referencia fluxo de `risk-alerts` com desalinhamento de tipos/campos/slug no contexto atual.
- Não existem coleções/fluxos para: períodos letivos, matrículas com histórico, comunicados, mensagens, auditoria de alterações, notificações.
- Não existe geração de PDFs (prova, gabarito, boletim, declaração, histórico).
- Não existem painéis/consultas completas para professor/coordenador/responsável (além do Payload CRUD e do painel inicial do aluno).
- `Institutions` tem média mínima/faltas máximas, mas a regra de cálculo da média não é configurável de ponta a ponta.

## 4. Status por requisito (análise atual)

Legenda: **Feito** = atende ao requisito no estado atual; **Parcial** = há base, mas falta regra/fluxo/UI/integração; **Não feito** = não implementado.

| ID | P | Status | Evidência / lacuna principal |
|---|---:|---|---|
| RF-ACE-001 | M | Parcial | Auth Payload por e-mail/senha existe (`Users.auth`), mas login frontend atual é matrícula+senha (`src/lib/auth.ts`, sign-in). |
| RF-ACE-002 | M | Feito | Roles `administrator/teacher/student/guardian` em `collections/Users.ts`. |
| RF-ACE-003 | M | Parcial | Há `access` por role em coleções; falta cobertura completa por módulo/perfil e fluxos frontend guardian/student. |
| RF-ACE-004 | M | Parcial | Admin gerencia usuários no Payload; falta desativar/reativar conta (sem exclusão). |
| RF-ACE-005 | M | Feito | `Users.guardians` vincula responsável a alunos. |
| RF-GAC-001 | M | Parcial | `Institutions` possui identidade básica; falta aplicar identidade visual em documentos/PDFs e config visual completa. |
| RF-GAC-002 | M | Não feito | Sem coleção/cadastro de períodos letivos. |
| RF-GAC-003 | M | Feito | `Subjects` e `SchoolClasses` existem. |
| RF-GAC-004 | M | Feito | `TeachingAssignments` vincula professor+disciplina+turma. |
| RF-GAC-005 | M | Feito | Cadastro de aluno em `Users` com dados pessoais. |
| RF-GAC-006 | M | Feito (básico) | Matrícula por `Users.schoolClass` (sem entidade de matrícula). |
| RF-GAC-007 | S | Não feito | Sem histórico de matrícula/transferência/encerramento. |
| RF-GAC-008 | M | Parcial | `Institutions.minAverage/maxAbsence` existem; regra de média não é configurável. |
| RF-DIA-001 | M | Parcial | Coleção `Attendance` existe; falta fluxo operacional completo (uso no admin) e validações de período. |
| RF-DIA-002 | M | Parcial | `Grades`/`Assessments` existem; falta fluxo operacional completo e consolidação de avaliação. |
| RF-DIA-003 | M | Parcial | Há cálculos (`calculateCrm`, `evaluateRisk`), mas não por período nem por regra configurável. |
| RF-DIA-004 | M | Parcial | Há frequência média geral; falta % por disciplina/período em consulta/painel. |
| RF-DIA-005 | M | Não feito | Sem trilha de auditoria de alterações (autor/data/antes/depois). |
| RF-DIA-006 | S | Não feito | Sem período encerrado/bloqueio de lançamentos. |
| RF-DIA-007 | M | Parcial | Aluno vê resumo (CRM/frequência/próximas); falta consulta detalhada de notas/frequência. |
| RF-DIA-008 | M | Parcial | Backend permite leitura por responsável vinculado; falta frontend do responsável. |
| RF-AVA-001 | M | Feito (schema) | `Questions` suporta objetiva com alternativas e correta. |
| RF-AVA-002 | M | Feito (schema) | `Questions` suporta discursiva. |
| RF-AVA-003 | S | Feito (schema) | `Questions` tem disciplina/assunto/dificuldade. |
| RF-AVA-004 | M | Feito (schema) | `Exams` monta prova com questões do banco. |
| RF-AVA-005 | M | Não feito | Sem geração de PDF de prova/atividade. |
| RF-AVA-006 | M | Não feito | Sem cabeçalho automático em documento. |
| RF-AVA-007 | M | Não feito | Sem gabarito em PDF. |
| RF-AVA-008 | C | Não feito | Sem versões embaralhadas. |
| RF-AVA-009 | M | Não feito | Sem correção automática de objetivas. |
| RF-AVA-010 | M | Parcial | Nota manual existe em `Grades`; falta fluxo específico de correção discursiva da prova. |
| RF-AVA-011 | M | Não feito | Sem consolidação/lançamento no diário com confirmação. |
| RF-DES-001 | M | Não feito | Sem painel de desempenho para professor (usar custom Payload, não frontend). |
| RF-DES-002 | S | Não feito | Sem evolução por períodos letivos (gráficos atuais são mock). |
| RF-DES-003 | M | Feito (schema) | Limites em `Institutions.minAverage/maxAbsence`. |
| RF-DES-004 | M | Parcial | `evaluateRisk.ts` implementa lógica base; integração/tipos/registro da coleção pendentes. |
| RF-DES-005 | M | Parcial | `RiskAlerts` modela critério/valor observado; falta integração/UI. |
| RF-DES-006 | M | Parcial | `RiskAlerts` tem status/justificativa/revisor; falta fluxo de revisão e permissões completas. |
| RF-DES-007 | S | Não feito | Sem painel consolidado por turma. |
| RF-DES-008 | M | Feito (implementação atual) | `evaluateRisk.ts` não usa raça/cor como critério. |
| RF-DES-009 | C | Não feito | Sem indicadores agregados por raça/cor. |
| RF-COM-001 | M | Não feito | Sem comunicados. |
| RF-COM-002 | M | Não feito | Sem visualização de comunicados para responsável. |
| RF-COM-003 | S | Não feito | Sem notificações por falta/alerta confirmado. |
| RF-COM-004 | C | Não feito | Sem mensagens responsável-professor. |
| RF-DOC-001 | M | Não feito | Sem boletim PDF. |
| RF-DOC-002 | S | Não feito | Sem declaração de matrícula PDF. |
| RF-DOC-003 | C | Não feito | Sem histórico escolar PDF. |

## 5. Plano por etapas (até 100%)

### Princípios
- Ordem por dependência: **modelo de dados -> regras/acesso -> UI -> documentos/notificações -> QA**.
- Definição de pronto por RF: critério de aceite, permissão por perfil, teste (manual/automatizado), migração/seed quando necessário, sem regressão de TS/lint.
- **Sem recriar CRUD do Payload**. Frontend (`src/app/(frontend)`) somente para `student` e `guardian`.

### Etapa 0 — Estabilização técnica (1 sprint)
**Objetivo:** remover bloqueadores.
- Registrar `RiskAlerts` em `payload.config.ts`.
- Corrigir `lib/evaluateRisk.ts` e tipos/acessos em `Attendance.ts`, `Grades.ts`, `RiskAlerts.ts`.
- Padronizar helpers de permissão (admin/professor/aluno/responsável) e tratamento de IDs de relacionamento.
- Rodar/normalizar: `npm run generate:types`, `npm run generate:importmap`, `npx tsc --noEmit`.
**RFs impactados:** base para DES-004/005/006 e estabilidade geral.  
**Pronto quando:** typecheck sem os erros atuais; risco/alertas operam corretamente no backend.

### Etapa 1 — Acesso e cadastros (Payload) + Auth student/guardian (Frontend) (1–2 sprints)
**Objetivo:** fechar acesso e configuração base.
- **Payload (nativo):** ajustar `Users` para e-mail+senha (RF-ACE-001), desativar/reativar usuário (RF-ACE-004), manter gestão de perfis/vínculos.
- **Frontend:** login/refatoração em `src/app/(frontend)/(auth)` para `student` e `guardian` com e-mail+senha (matrícula pode ficar como identificador visual/auxiliar, não como substituto do requisito).
- **Payload:** reforçar regras de acesso por perfil em coleções.
- **Payload:** completar `Institutions` para identidade visual de documentos e regra de média/mínimos (RF-GAC-001/008).
**RFs:** ACE-001–005, GAC-001, GAC-005, GAC-006, GAC-008.

### Etapa 2 — Estrutura acadêmica e ciclo letivo (Payload) (1–2 sprints)
**Objetivo:** suportar período e histórico.
- Criar `academic-periods` (início/fim, status aberto/encerrado).
- Criar `enrollments` (aluno, turma, período/ano, status matriculado/transferido/encerrado, datas).
- Migrar `Users.schoolClass` para matrícula vigente + histórico (preservar dados).
- Ajustar consultas/cálculos para usar matrícula vigente.
- Bloquear lançamentos em período encerrado (`Attendance`/`Grades`/`Assessments`).
**RFs:** GAC-002, GAC-003, GAC-004, GAC-007, DIA-006.

### Etapa 3 — Diário escolar (Payload + Frontend student/guardian) (2 sprints)
**Objetivo:** consulta e operação ponta a ponta.
- **Payload (nativo, professor/admin):** lançamento de frequência/notas nas coleções existentes (sem recriar telas frontend).
- **Backend/lib:** média por aluno/disciplina/período conforme regra configurada; % faltas por disciplina/período.
- **Payload:** auditoria de alterações de nota/frequência (autor, data, valor anterior, novo valor) via versions/hooks/log.
- **Frontend (student):** consulta detalhada de notas e frequência (filtros por disciplina/período).
- **Frontend (guardian):** selecionar aluno vinculado e consultar notas/frequência.
**RFs:** DIA-001–008.

### Etapa 4 — Banco de questões, provas e correção (Payload customizado) (2 sprints)
**Objetivo:** completar fluxo de avaliação.
- **Payload nativo (professor):** CRUD de questões/provas (objetiva/discursiva, classificação, montagem por banco).
- **Payload custom:** gerar PDF de prova com identidade visual e cabeçalho automático.
- **Payload custom:** gerar gabarito para objetivas.
- **Payload custom:** versões embaralhadas da mesma prova (C).
- **Payload custom:** correção automática de objetivas; lançamento manual de discursivas.
- **Payload custom:** consolidar nota final e lançar no diário somente após confirmação do professor.
**RFs:** AVA-001–011.

### Etapa 5 — Desempenho e risco (Payload customizado + Frontend student/guardian) (1–2 sprints)
**Objetivo:** acompanhamento e intervenção.
- **Backend:** consolidar motor de risco (média/faltas vs limites), sem usar dados sensíveis no critério.
- **Payload (professor/coordenador):** revisão de alerta (confirmar/descartar com justificativa); views/painéis custom para desempenho por aluno/turma/disciplina, evolução por período, consolidado por turma.
- **Frontend (student/guardian):** visualização de alertas confirmados e dados permitidos.
- **Payload (coordenador, acesso restrito):** indicadores agregados por raça/cor, sem identificação individual.
**RFs:** DES-001–009.

### Etapa 6 — Comunicação e notificações (1 sprint)
**Objetivo:** comunicação com responsáveis.
- **Payload (coord/prof):** coleção `announcements` e publicação por turma (admin nativo).
- **Frontend (guardian/student conforme regra):** leitura de comunicados das turmas vinculadas.
- **Backend:** notificações em falta registrada e alerta de risco confirmado (in-app; e-mail opcional).
- **Mensagens:** responsável↔professor com coleção/thread e permissões.
**RFs:** COM-001–004.

### Etapa 7 — Documentos oficiais e aceite final (1 sprint)
**Objetivo:** concluir requisitos documentais e validar 100%.
- **Payload custom/endpoints:** emissão de boletim, declaração de matrícula e histórico escolar em PDF com identidade visual.
- **Frontend (student/guardian):** download dos próprios documentos permitidos.
- **QA/rollout:** testes por perfil (admin/teacher no Payload; student/guardian no frontend), migração/seed, checklist de aceite por RF.
**RFs:** DOC-001–003 + validação final de todos os RFs.

## 6. Regra de implementação (acordada)

- Professor/coordenador precisa de ação além de CRUD? **Customizar Payload**.
- Aluno/responsável precisa consultar/baixar algo próprio? **Frontend (`src/app/(frontend)`)**.
- CRUD já existe no Payload? **Usar o nativo; não recriar**.

## 7. Observações

- Este documento reflete a análise do código no estado atual do workspace e os requisitos enviados na conversa.
- Existem alterações pré-existentes no workspace; o plano assume evolução incremental sem reverter trabalho não relacionado.
- Próximo passo sugerido: iniciar pela **Etapa 0** (estabilização técnica), pois ela destrava risco/alertas e reduz regressões nas próximas etapas.
