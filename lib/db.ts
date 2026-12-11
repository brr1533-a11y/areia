import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Pool } from "pg";
import type { PGlite } from "@electric-sql/pglite";

// One pool per server process. DATABASE_URL may carry ?sslmode=require (Supabase, Render external URL).
const g = globalThis as unknown as { pool?: Promise<Pool>; lite?: Promise<PGlite>; ready?: Promise<unknown> };
const url = process.env.DATABASE_URL?.trim();
// Render's External URL and other hosted databases require SSL; the Internal URL (host without dots) and localhost do not.
const remoto = (u: string) => { try { const h = new URL(u).hostname; return h.includes(".") && h !== "127.0.0.1" && !u.includes("sslmode="); } catch { return false; } };
// All tables live in their own schema, so this site can share one database with another project without clashing.
const ESQUEMA = "areia";
function criarPool(u: string) {
  const p = new Pool({ connectionString: u, max: 5, ssl: remoto(u) ? { rejectUnauthorized: false } : undefined });
  p.on("connect", (c) => { c.query(`set search_path to ${ESQUEMA}`).catch(() => {}); });
  return p;
}
const pool = () => (g.pool ??= Promise.resolve(criarPool(url!)));
// Without DATABASE_URL the site runs on PGlite, a Postgres embedded in the process, so the test logins work with no setup.
// It needs node --liftoff-only (see package.json "start") to fit Render's 512MB free plan.
// shortcut: PGlite data lives in memory and is lost on each restart or deploy; set DATABASE_URL for real accounts.
const lite = () => (g.lite ??= import("@electric-sql/pglite").then(async ({ PGlite }) => {
  // Starts from a ready data dir (db/gerar-base.mjs) to skip initdb, and with small buffers: either alone would pass 512MB.
  const loadDataDir = new Blob([readFileSync(join(process.cwd(), "db/base-pglite.tgz"))]);
  const startParams = [...PGlite.defaultStartParams, "-c", "shared_buffers=8MB", "-c", "work_mem=1MB", "-c", "temp_buffers=1MB"];
  const db = await PGlite.create("memory://", { loadDataDir, startParams });
  await db.exec(`create schema if not exists ${ESQUEMA}; set search_path to ${ESQUEMA}`);
  return db;
}));

// shortcut: schema is created on first use with IF NOT EXISTS; switch to real migrations once tables need to change shape.
const SCHEMA = `
create schema if not exists ${ESQUEMA};
create table if not exists usuarios (
  id serial primary key,
  papel text not null check (papel in ('arena', 'professor', 'aluno')),
  nome text not null,
  email text not null unique,
  senha_hash text not null,
  slug text not null unique,
  cidade text not null default '',
  whatsapp text not null default '',
  bio text not null default '',
  quadras int,
  arena_id int references usuarios(id) on delete set null,
  criado timestamptz not null default now()
);
create table if not exists vinculos (
  arena_id int not null references usuarios(id) on delete cascade,
  professor_id int not null references usuarios(id) on delete cascade,
  criado timestamptz not null default now(),
  primary key (arena_id, professor_id)
);
create table if not exists convites (
  token text primary key,
  arena_id int not null references usuarios(id) on delete cascade,
  criado timestamptz not null default now()
);
create table if not exists horarios (
  id serial primary key,
  professor_id int not null references usuarios(id) on delete cascade,
  arena_id int not null references usuarios(id) on delete cascade,
  inicio timestamptz not null,
  duracao int not null check (duracao between 15 and 240),
  quadra int not null default 1,
  tipo text not null check (tipo in ('particular', 'grupo', 'experimental')),
  vagas int not null check (vagas between 1 and 12),
  criado timestamptz not null default now()
);
create index if not exists horarios_prof_inicio on horarios (professor_id, inicio);
create table if not exists reservas (
  id serial primary key,
  horario_id int not null references horarios(id) on delete cascade,
  aluno_id int references usuarios(id) on delete cascade,
  nome_avulso text,
  status text not null check (status in ('pendente', 'confirmada', 'recusada', 'cancelada')),
  origem text not null check (origem in ('site', 'whatsapp')),
  criado timestamptz not null default now(),
  check (aluno_id is not null or nome_avulso is not null)
);
create unique index if not exists reservas_um_por_aluno on reservas (horario_id, aluno_id) where aluno_id is not null;
create table if not exists fichas (
  aluno_id int primary key references usuarios(id) on delete cascade,
  serie text not null default 'Iniciante' check (serie in ('A', 'B', 'C', 'D', 'Iniciante')),
  notas jsonb not null default '{}',
  fortes text not null default '',
  melhorar text not null default '',
  treino text not null default '',
  professor_id int references usuarios(id) on delete set null,
  atualizado timestamptz not null default now()
);
create table if not exists torneios (
  id serial primary key,
  arena_id int not null references usuarios(id) on delete cascade,
  nome text not null,
  data date not null,
  series text[] not null,
  regional boolean not null default false,
  descricao text not null default '',
  criado timestamptz not null default now()
);
create table if not exists inscricoes (
  id serial primary key,
  torneio_id int not null references torneios(id) on delete cascade,
  aluno_id int not null references usuarios(id) on delete cascade,
  parceiro_id int references usuarios(id) on delete set null,
  serie text not null,
  colocacao text check (colocacao in ('campeao', 'vice', 'semi', 'participou')),
  criado timestamptz not null default now(),
  unique (torneio_id, aluno_id)
);
alter table torneios add column if not exists formato text not null default 'mata';
alter table torneios add column if not exists pts_vitoria int not null default 3;
alter table torneios add column if not exists pts_derrota int not null default 0;
alter table torneios add column if not exists por_grupo int not null default 4;
alter table torneios add column if not exists classificam int not null default 2;
create table if not exists jogos (
  id serial primary key,
  torneio_id int not null references torneios(id) on delete cascade,
  serie text not null,
  fase text not null check (fase in ('grupo', 'mata')),
  grupo int,
  rodada int not null,
  pos int not null,
  a int references usuarios(id) on delete set null,
  b int references usuarios(id) on delete set null,
  ga int,
  gb int,
  vencedor int references usuarios(id) on delete set null
);
create index if not exists jogos_torneio on jogos (torneio_id, serie);
create table if not exists sessoes (
  token text primary key,
  usuario_id int not null references usuarios(id) on delete cascade,
  expira timestamptz not null
);`;

async function pronto() {
  await (g.ready ??= (url ? pool().then((p) => p.query(SCHEMA)) : lite().then((db) => db.exec(SCHEMA))).catch((e) => { g.ready = undefined; throw e; }));
}

export async function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  await pronto();
  return url ? ((await (await pool()).query(text, params)).rows as T[]) : ((await (await lite()).query(text, params)).rows as T[]);
}

type Q = <R = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<R[]>;

/** Runs fn inside one transaction on one connection; rolls back if fn throws. */
export async function tx<T>(fn: (q: Q) => Promise<T>): Promise<T> {
  await pronto();
  if (!url) return (await lite()).transaction((t) => fn(async (text, params = []) => (await t.query(text, params)).rows as never));
  const c = await (await pool()).connect();
  try {
    await c.query("begin");
    const out = await fn(async (text, params = []) => (await c.query(text, params)).rows);
    await c.query("commit");
    return out;
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}
