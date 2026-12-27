# SIGMAA

SIGMAA é uma plataforma de gestão escolar construída com Payload CMS e Next.js para administração acadêmica, rotinas docentes e portais de aluno e responsável.

O sistema cobre matrícula, frequência, avaliações, provas, monitoramento de risco, emissão de documentos oficiais e comunicação interna, com controle de acesso por perfil.

## Stack

- Next.js (App Router) + React
- Payload CMS 3
- PostgreSQL
- TypeScript
- SCSS Modules

## Perfis e acesso

- **Administrador**: configura instituição, períodos letivos, disciplinas, turmas, usuários, atribuições e matrículas; revisa alertas de risco; acessa auditoria.
- **Professor**: acessa o painel administrativo (`/admin`) para lançar avaliações, notas, frequência, provas, questões e comunicados das próprias atribuições.
- **Aluno**: acessa o portal (`/sign-in`) com matrícula + senha para consultar disciplinas, notas, frequência, comunicados, documentos e perfil.
- **Responsável**: acessa o portal (`/sign-in`) com matrícula + senha para acompanhar alunos vinculados, comunicados, mensagens e notificações.

## Principais módulos

- **Cadastros base**: instituição, períodos letivos, disciplinas, turmas, usuários e atribuições docente-turma-disciplina.
- **Matrículas**: matrícula ativa por aluno; a turma atual do aluno é resolvida pela matrícula.
- **Diário**: avaliações, notas e frequência com validação de período letivo e vínculo turma/aluno.
- **Provas**: banco de questões, montagem de prova, PDF da prova, gabarito, versões embaralhadas e consolidação de nota.
- **Risco acadêmico**: geração de alertas por média e frequência, revisão administrativa com justificativa e notificação aos responsáveis.
- **Documentos**: boletim, declaração de matrícula e histórico escolar em PDF com identidade visual da instituição.
- **Comunicação**: comunicados por turma, mensagens responsável-professor e notificações.

## Estrutura do projeto

```text
collections/                 # Coleções Payload (schema, acesso e hooks)
domains/                     # Regras de negócio por domínio (DDD)
  <domínio>/
    domain/                  # entidades, políticas e cálculos puros
    application/             # casos de uso
    infrastructure/          # repositórios/adaptadores/PDF
src/app/(payload)/           # Admin Payload e rotas /api
src/app/(frontend)/          # Portal web (aluno/responsável)
components/                  # UI do portal e componentes admin
```

Convenções de nomenclatura em `domains/` são validadas por ESLint (`*-domain.ts`, `*-use-case.ts`, `*-action.ts`, `*-repository.ts`, `*-adapter.ts`, `*-pdf.ts`, `*-policy.ts`, `*-kernel.ts`).

## Configuração

### Pré-requisitos

- Node.js `22.23.5+` (ou versão compatível definida em `package.json`)
- PostgreSQL

### Variáveis de ambiente

Crie um arquivo `.env` na raiz:

```env
DATABASE_URL=postgres://usuario:senha@host:5432/sigmaa
PAYLOAD_SECRET=uma-chave-secreta-segura
```

### Instalação

```bash
npm install
```

### Desenvolvimento

```bash
npm run dev
```

Aplicação local:

- Admin Payload: `http://localhost:3000/admin`
- Portal (aluno/responsável): `http://localhost:3000/sign-in`

Na primeira execução, com banco vazio, o Payload exibe a criação do primeiro usuário administrador.

## Scripts

```bash
npm run dev               # ambiente de desenvolvimento
npm run build             # build de produção
npm run start             # inicia build de produção
npm run lint              # ESLint
npm run generate:types    # gera payload-types.ts
npm run generate:importmap
npm run styles:build      # compila SCSS do portal
npm run styles:watch      # observa SCSS do portal
```

## Observações

- O projeto não possui suíte de testes automatizados no momento.
- Códigos de registros (período, turma, atribuição, avaliação, prova etc.) são gerados automaticamente para reduzir preenchimento manual.
- A turma de um aluno é determinada pela matrícula ativa.
