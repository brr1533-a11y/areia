import "server-only";
import { Pool } from "pg";

// One pool per server process. DATABASE_URL may carry ?sslmode=require (Supabase, Render external URL).
const g = globalThis as unknown as { pool?: Pool; ready?: Promise<unknown> };
const pool = (g.pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 5 }));

// shortcut: schema is created on first use with IF NOT EXISTS; switch to real migrations once tables need to change shape.
const SCHEMA = `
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
create table if not exists sessoes (
  token text primary key,
  usuario_id int not null references usuarios(id) on delete cascade,
  expira timestamptz not null
);`;

export async function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada");
  await (g.ready ??= pool.query(SCHEMA).catch((e) => { g.ready = undefined; throw e; }));
  return (await pool.query(text, params)).rows as T[];
}
