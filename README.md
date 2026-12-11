# Areia Pro

Plataforma de beach tennis para arenas, professores e alunos. Next.js 16, Tailwind e Postgres.

## Páginas

- `/` página de vendas
- `/painel` painel de vidro: logado, o Início mostra os dados da própria conta (professor, aluno ou arena); sem login, mostra o exemplo
- `/cadastro`, `/entrar`, `/conta` cadastro, login e minha conta (arena, professor ou aluno)
- `/convite/<código>` convite da arena para um professor
- `/arena/<nome>` e `/professor/<nome>` páginas públicas
- `/agenda` agenda do professor: abre horários, confirma ou recusa pedidos e inclui alunos que marcaram pelo WhatsApp. O aluno marca na página do professor e acompanha em `/conta` (Minhas aulas)
- `/alunos` alunos do professor por série; `/alunos/<id>` ficha do aluno (série, notas por fundamento, o que melhorar). O aluno vê a ficha em `/conta`
- `/torneios` torneios das arenas (a arena cria; interno só para alunos dela, regional para alunos de qualquer arena cadastrada); `/torneios/<id>` inscrição em dupla e resultados
- `/ranking` pontos dos torneios dos últimos 12 meses por série (campeões 100, vice 60, semifinal 35, participou 10)

## Sem banco configurado

Sem `DATABASE_URL`, o site usa um Postgres embutido (PGlite) na memória do próprio servidor, então os logins de teste funcionam sem configurar nada. Os dados somem a cada reinício ou deploy. Para caber nos 512MB do plano grátis do Render, ele parte de uma pasta de dados pronta (`db/base-pglite.tgz`; gere de novo com `node db/gerar-base.mjs` ao atualizar o pacote) e o `npm run start` liga o Node com `--liftoff-only`. Para guardar contas de verdade, configure `DATABASE_URL` com um Postgres.

Pode ser o mesmo Postgres de outro projeto: todas as tabelas do site ficam no schema `areia`, separadas das tabelas do outro projeto.

## Entrada de demonstração

A tela `/entrar` aceita logins de teste com usuário e senha iguais: `pai1` (professor), `arena1` (arena) e `aluno1` (aluno). Também mostra três botões: entrar como arena, professor ou aluno. Eles abrem contas de demonstração (e-mails `@demo.areiapro`), criadas sozinhas no primeiro clique com aulas, fichas e torneios de exemplo. Contas reais continuam entrando com e-mail e senha, no link abaixo dos botões. Para desligar os botões, crie no Render a variável `LOGIN_DEMO=0`.

## WhatsApp da página de vendas

No Render, em Environment, crie `NEXT_PUBLIC_WHATSAPP` com o número só com dígitos e o 55 na frente (ex.: `5511987654321`). O Render publica de novo e os botões passam a abrir esse número.

## Banco de dados

O login e os perfis precisam de um Postgres. As tabelas são criadas sozinhas no primeiro acesso.

No Render:

1. Crie um banco em **New > Postgres**.
2. Copie a **Internal Database URL**.
3. No Web Service, em **Environment**, crie a variável `DATABASE_URL` com esse valor e faça o deploy.

Também funciona com o Postgres do Supabase: use a connection string e acrescente `?sslmode=require` no fim.

## Rodar no computador

```bash
npm install
DATABASE_URL=postgres://usuario@localhost:5432/areia npm run dev
```

Testes das validações: `node --experimental-strip-types --test lib/validar.test.ts`
