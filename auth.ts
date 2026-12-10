import "server-only";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sql } from "./db";
import { slugDe } from "./validar";
export { emailValido, normalizarWhats } from "./validar";

export type Papel = "arena" | "professor" | "aluno";
export type Usuario = {
  id: number; papel: Papel; nome: string; email: string; slug: string; cidade: string;
  whatsapp: string; bio: string; quadras: number | null; arena_id: number | null;
};
export const PAPEL_NOME: Record<Papel, string> = { arena: "Arena", professor: "Professor", aluno: "Aluno" };

const COOKIE = "areia_sessao";
const DIAS = 30;
const CAMPOS = "id, papel, nome, email, slug, cidade, whatsapp, bio, quadras, arena_id";

export const token = () => randomBytes(32).toString("base64url");

export async function abrirSessao(usuarioId: number) {
  const t = token();
  const expira = new Date(Date.now() + DIAS * 864e5);
  await sql("insert into sessoes (token, usuario_id, expira) values ($1, $2, $3)", [t, usuarioId, expira]);
  (await cookies()).set(COOKIE, t, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires: expira });
}

export async function fecharSessao() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await sql("delete from sessoes where token = $1", [t]);
  jar.delete(COOKIE);
}

/** The signed-in user, or null. */
export async function usuarioAtual(): Promise<Usuario | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const [u] = await sql<Usuario>(`select ${CAMPOS.split(", ").map((c) => "u." + c).join(", ")} from sessoes s join usuarios u on u.id = s.usuario_id where s.token = $1 and s.expira > now()`, [t]);
  return u ?? null;
}

/** The signed-in user, or a redirect to the login page that comes back here. */
export async function exigirUsuario(voltar = "/conta"): Promise<Usuario> {
  return (await usuarioAtual()) ?? redirect(`/entrar?voltar=${encodeURIComponent(voltar)}`);
}

export async function buscarPorSlug(papel: Papel, slug: string) {
  const [u] = await sql<Usuario>(`select ${CAMPOS} from usuarios where papel = $1 and slug = $2`, [papel, slug]);
  return u ?? null;
}

export async function slugLivre(nome: string, ignorarId = 0) {
  const base = slugDe(nome);
  const usados = new Set((await sql<{ slug: string }>("select slug from usuarios where (slug = $1 or slug like $1 || '-%') and id <> $2", [base, ignorarId])).map((r) => r.slug));
  let s = base, i = 2;
  while (usados.has(s)) s = `${base}-${i++}`;
  return s;
}
