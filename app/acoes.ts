"use server";
import bcrypt from "bcryptjs";
import { redirect, unstable_rethrow } from "next/navigation";
import { sql } from "@/lib/db";
import { LOGINS_DEMO, contaDemo, demoLigado } from "@/lib/demo";
import { abrirSessao, emailValido, exigirUsuario, fecharSessao, normalizarWhats, slugLivre, token, type Papel } from "@/lib/auth";

const txt = (f: FormData, k: string, max = 120) => String(f.get(k) ?? "").trim().slice(0, max);
const voltarSeguro = (v: string) => (v.startsWith("/") && !v.startsWith("//") ? v : "/conta");
const erro = (rota: string, msg: string, extra: Record<string, string> = {}): never =>
  redirect(`${rota}?${new URLSearchParams({ erro: msg, ...extra })}`);

/** Links a professor to the arena behind an invite. Returns the arena id, or null for an unknown invite. */
async function usarConvite(t: string, professorId: number) {
  const [c] = await sql<{ arena_id: number }>("select arena_id from convites where token = $1", [t]);
  if (!c) return null;
  await sql("insert into vinculos (arena_id, professor_id) values ($1, $2) on conflict do nothing", [c.arena_id, professorId]);
  return c.arena_id;
}

export async function cadastrar(f: FormData) {
  const papel = txt(f, "papel") as Papel;
  const nome = txt(f, "nome", 80), email = txt(f, "email", 254).toLowerCase(), senha = String(f.get("senha") ?? "");
  const cidade = txt(f, "cidade", 60), whats = normalizarWhats(txt(f, "whatsapp", 30));
  const arenaId = Number(f.get("arena_id")) || null, convite = txt(f, "convite", 80);
  const volta = { papel, nome, email, cidade, ...(convite ? { convite } : {}) };
  if (!["arena", "professor", "aluno"].includes(papel)) erro("/cadastro", "Escolha se você é arena, professor ou aluno.", volta);
  if (nome.length < 2) erro("/cadastro", "Digite seu nome.", volta);
  if (!emailValido(email)) erro("/cadastro", "Esse e-mail não parece certo.", volta);
  if (senha.length < 8 || senha.length > 200) erro("/cadastro", "A senha precisa ter pelo menos 8 caracteres.", volta);
  if (whats === null) erro("/cadastro", "WhatsApp inválido. Use DDD e número, como (11) 98765-4321.", volta);
  if (papel === "aluno" && arenaId) {
    const [a] = await sql("select 1 from usuarios where id = $1 and papel = 'arena' and email not like '%@demo.areiapro'", [arenaId]);
    if (!a) erro("/cadastro", "Arena não encontrada.", volta);
  }
  const hash = await bcrypt.hash(senha, 11);
  let id: number;
  try {
    [{ id }] = await sql<{ id: number }>(
      "insert into usuarios (papel, nome, email, senha_hash, slug, cidade, whatsapp, quadras, arena_id) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id",
      [papel, nome, email, hash, await slugLivre(nome), cidade, whats, papel === "arena" ? 1 : null, papel === "aluno" ? arenaId : null]);
  } catch (e) {
    if ((e as { code?: string }).code === "23505") erro("/cadastro", "Já existe uma conta com esse e-mail. Entre com ela.", volta);
    throw e;
  }
  await abrirSessao(id);
  if (papel === "professor" && convite) await usarConvite(convite, id);
  redirect("/conta?ok=Conta criada. Complete seu perfil.");
}

export async function entrar(f: FormData) {
  const email = txt(f, "email", 254).toLowerCase(), senha = String(f.get("senha") ?? "").slice(0, 200);
  const voltar = voltarSeguro(txt(f, "voltar", 200));
  const papelDemo = demoLigado() && senha === email ? LOGINS_DEMO[email] : undefined;
  if (papelDemo) {
    try {
      await abrirSessao(await contaDemo(papelDemo));
    } catch (e) {
      falhou(e);
    }
    redirect("/painel");
  }
  let u: { id: number; senha_hash: string } | undefined;
  try {
    [u] = await sql<{ id: number; senha_hash: string }>("select id, senha_hash from usuarios where email = $1", [email]);
  } catch (e) {
    falhou(e);
  }
  // Same message for unknown e-mail and wrong password, so the form does not reveal who has an account.
  if (!u || !(await bcrypt.compare(senha, u.senha_hash))) erro("/entrar", "Usuário ou senha incorretos.", { email, voltar });
  await abrirSessao(u.id);
  redirect(voltar);
}

/** A database failure while logging in goes back to /entrar with the reason, instead of a blank error page. */
function falhou(e: unknown): never {
  unstable_rethrow(e);
  console.error("login: banco de dados", e);
  return erro("/entrar", `Não consegui falar com o banco de dados (${String((e as Error)?.message ?? e).slice(0, 140)}). Confira a DATABASE_URL no Render.`);
}

/** One-click entry into a demonstration account (no password); see lib/demo.ts. */
export async function entrarDemo(f: FormData) {
  const papel = txt(f, "papel");
  if (!demoLigado() || (papel !== "arena" && papel !== "professor" && papel !== "aluno")) erro("/entrar", "Entrada de demonstração desligada.");
  try {
    await abrirSessao(await contaDemo(papel as Papel));
  } catch (e) {
    falhou(e);
  }
  redirect("/painel");
}

export async function sair() {
  await fecharSessao();
  redirect("/");
}

export async function salvarPerfil(f: FormData) {
  const u = await exigirUsuario();
  const nome = txt(f, "nome", 80), cidade = txt(f, "cidade", 60), bio = txt(f, "bio", 800), whats = normalizarWhats(txt(f, "whatsapp", 30));
  if (nome.length < 2) erro("/conta", "O nome não pode ficar vazio.");
  if (whats === null) erro("/conta", "WhatsApp inválido. Use DDD e número, como (11) 98765-4321.");
  const quadras = u.papel === "arena" ? Math.min(50, Math.max(1, Number(f.get("quadras")) || 1)) : null;
  let arenaId: number | null = null;
  if (u.papel === "aluno") {
    arenaId = Number(f.get("arena_id")) || null;
    if (arenaId && !(await sql("select 1 from usuarios where id = $1 and papel = 'arena' and (email not like '%@demo.areiapro' or id = $2)", [arenaId, u.arena_id])).length) erro("/conta", "Arena não encontrada.");
  }
  const slug = nome === u.nome ? u.slug : await slugLivre(nome, u.id);
  await sql("update usuarios set nome=$1, cidade=$2, bio=$3, whatsapp=$4, quadras=$5, arena_id=$6, slug=$7 where id=$8", [nome, cidade, bio, whats, quadras, arenaId, slug, u.id]);
  redirect("/conta?ok=Perfil salvo.");
}

export async function gerarConvite() {
  const u = await exigirUsuario();
  if (u.papel !== "arena") erro("/conta", "Só arenas convidam professores.");
  const t = token();
  await sql("insert into convites (token, arena_id) values ($1, $2)", [t, u.id]);
  redirect(`/conta?convite=${t}#professores`);
}

export async function removerProfessor(f: FormData) {
  const u = await exigirUsuario();
  if (u.papel !== "arena") erro("/conta", "Só arenas gerenciam professores.");
  await sql("delete from vinculos where arena_id = $1 and professor_id = $2", [u.id, Number(f.get("professor_id"))]);
  redirect("/conta?ok=Professor removido da arena.#professores");
}

export async function aceitarConvite(f: FormData) {
  const t = txt(f, "convite", 80);
  const u = await exigirUsuario(`/convite/${encodeURIComponent(t)}`);
  if (u.papel !== "professor") erro(`/convite/${encodeURIComponent(t)}`, "Esse convite é para contas de professor.");
  if (!(await usarConvite(t, u.id))) erro("/conta", "Convite não encontrado.");
  redirect("/conta?ok=Pronto, você agora faz parte da arena.");
}
