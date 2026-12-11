"use server";
import { redirect } from "next/navigation";
import { sql, tx } from "@/lib/db";
import { exigirUsuario } from "@/lib/auth";
import { COLOCACOES, FUNDAMENTOS, SERIES, podeJogar, emailValido } from "@/lib/validar";
import { FORMATOS, type Formato } from "@/lib/chave";
import { apagarPlacar, lancarPlacar, montarChave, type TorneioChave } from "@/lib/chave-db";

const txt = (f: FormData, k: string, max = 80) => String(f.get(k) ?? "").trim().slice(0, max);
const num = (f: FormData, k: string) => Math.trunc(Number(f.get(k)) || 0);
const ir = (rota: string, chave: "ok" | "erro", msg: string, hash = ""): never => redirect(`${rota}?${chave}=${encodeURIComponent(msg)}${hash}`);

/* ------------------------------------------------------------ ficha do aluno */
export async function salvarFicha(f: FormData) {
  const u = await exigirUsuario("/alunos");
  const alunoId = num(f, "aluno_id"), rota = `/alunos/${alunoId}`;
  if (u.papel !== "professor") ir("/conta", "erro", "Só professores editam fichas.");
  // a coach may edit only students of an arena they teach at
  const [ok] = await sql("select 1 from usuarios a join vinculos v on v.arena_id = a.arena_id where a.id = $1 and a.papel = 'aluno' and v.professor_id = $2", [alunoId, u.id]);
  if (!ok) ir("/alunos", "erro", "Esse aluno não é de uma arena sua.");
  const serie = txt(f, "serie");
  if (!SERIES.includes(serie as never)) ir(rota, "erro", "Escolha a série.");
  const notas = Object.fromEntries(FUNDAMENTOS.map(([k]) => [k, Math.min(5, Math.max(0, num(f, k)))]).filter(([, v]) => v));
  await sql(
    `insert into fichas (aluno_id, serie, notas, fortes, melhorar, treino, professor_id, atualizado) values ($1,$2,$3,$4,$5,$6,$7, now())
     on conflict (aluno_id) do update set serie = $2, notas = $3, fortes = $4, melhorar = $5, treino = $6, professor_id = $7, atualizado = now()`,
    [alunoId, serie, JSON.stringify(notas), txt(f, "fortes", 600), txt(f, "melhorar", 600), txt(f, "treino", 600), u.id]);
  ir(rota, "ok", "Ficha salva. O aluno já vê na conta dele.");
}

/* ------------------------------------------------------------ torneios */
export async function criarTorneio(f: FormData) {
  const u = await exigirUsuario("/torneios");
  if (u.papel !== "arena") ir("/torneios", "erro", "Só arenas criam torneios.");
  const nome = txt(f, "nome"), data = txt(f, "data", 10), series = f.getAll("series").map(String).filter((s) => SERIES.includes(s as never));
  if (nome.length < 3) ir("/torneios", "erro", "Dê um nome ao torneio.", "#novo");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || new Date(`${data}T23:59:59-03:00`).getTime() < Date.now()) ir("/torneios", "erro", "Escolha uma data a partir de hoje.", "#novo");
  if (!series.length) ir("/torneios", "erro", "Marque pelo menos uma série.", "#novo");
  const formato = txt(f, "formato") as Formato;
  if (!(formato in FORMATOS)) ir("/torneios", "erro", "Escolha o formato do torneio.", "#novo");
  const faixa = (k: string, min: number, max: number, padrao: number) => (f.get(k) == null || f.get(k) === "" ? padrao : Math.min(max, Math.max(min, num(f, k))));
  const [t] = await sql<{ id: number }>(
    "insert into torneios (arena_id, nome, data, series, regional, descricao, formato, pts_vitoria, pts_derrota, por_grupo, classificam) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id",
    [u.id, nome, data, series, f.get("regional") === "on", txt(f, "descricao", 800), formato, faixa("pts_vitoria", 1, 10, 3), faixa("pts_derrota", 0, 5, 0), faixa("por_grupo", 3, 6, 4), faixa("classificam", 1, 2, 2)]);
  ir(`/torneios/${t.id}`, "ok", "Torneio criado. Mande o link para os alunos se inscreverem.");
}

type Torneio = TorneioChave & { arena_id: number; series: string[]; regional: boolean; aberto: boolean };
const buscarTorneio = async (id: number) =>
  (await sql<Torneio>("select id, arena_id, series, regional, formato, pts_vitoria, pts_derrota, por_grupo, classificam, data >= (now() at time zone 'America/Sao_Paulo')::date as aberto from torneios where id = $1", [id]))[0];

const sorteado = async (torneio: number, serie: string) => (await sql("select 1 from jogos where torneio_id = $1 and serie = $2 limit 1", [torneio, serie])).length > 0;

/** Who may play: a student of a registered arena; for an internal tournament, of the organizing arena. */
async function jogador(where: string, param: unknown, t: Torneio, voce = false) {
  const [j] = await sql<{ id: number; nome: string; arena_id: number | null; serie: string }>(
    `select u.id, u.nome, u.arena_id, coalesce(f.serie, 'Iniciante') as serie from usuarios u left join fichas f on f.aluno_id = u.id where u.papel = 'aluno' and ${where}`, [param]);
  if (!j) return { erro: "Não achamos aluno com esse e-mail. A dupla precisa ter conta de aluno." };
  const quem = voce ? "Você" : j.nome.split(" ")[0];
  if (!j.arena_id) return { erro: `${quem} ainda não escolheu uma arena na conta. Só alunos de arenas cadastradas jogam.` };
  if (!t.regional && j.arena_id !== t.arena_id) return { erro: `Torneio interno: só alunos da arena organizadora, e ${voce ? "você é" : `${quem} é`} de outra arena.` };
  return { j };
}

export async function inscrever(f: FormData) {
  const id = num(f, "torneio_id"), rota = `/torneios/${id}`;
  const u = await exigirUsuario(rota);
  if (u.papel !== "aluno") ir(rota, "erro", "Só contas de aluno se inscrevem.", "#inscricao");
  const t = await buscarTorneio(id);
  if (!t) ir("/torneios", "erro", "Torneio não encontrado.");
  if (!t.aberto) ir(rota, "erro", "As inscrições já fecharam.", "#inscricao");
  const categoria = txt(f, "serie");
  if (!t.series.includes(categoria)) ir(rota, "erro", "Escolha uma das categorias do torneio.", "#inscricao");
  if (await sorteado(id, categoria)) ir(rota, "erro", "O chaveamento dessa categoria já foi sorteado. Fale com a organização.", "#inscricao");
  const eu = await jogador("u.id = $1", u.id, t, true);
  if (eu.erro) ir(rota, "erro", eu.erro, "#inscricao");
  if (!podeJogar(eu.j!.serie, categoria)) ir(rota, "erro", `Sua ficha está na ${eu.j!.serie === "Iniciante" ? "categoria Iniciante" : `Série ${eu.j!.serie}`}. Você pode jogar nela ou numa mais forte.`, "#inscricao");

  const email = txt(f, "parceiro", 254).toLowerCase();
  let parceiroId: number | null = null;
  if (email) {
    if (!emailValido(email) || email === u.email) ir(rota, "erro", "Digite o e-mail da conta da sua dupla.", "#inscricao");
    const p = await jogador("lower(u.email) = $1", email, t);
    if (p.erro) ir(rota, "erro", p.erro, "#inscricao");
    if (!podeJogar(p.j!.serie, categoria)) ir(rota, "erro", `${p.j!.nome.split(" ")[0]} é de uma série mais forte que essa categoria.`, "#inscricao");
    parceiroId = p.j!.id;
  }
  const ok = await tx(async (q) => {
    const ja = await q("select 1 from inscricoes where torneio_id = $1 and aluno_id = any($2) for update", [id, [u.id, parceiroId].filter(Boolean)]);
    if (ja.length) return false;
    await q("insert into inscricoes (torneio_id, aluno_id, parceiro_id, serie) values ($1,$2,$3,$4)", [id, u.id, parceiroId, categoria]);
    if (parceiroId) await q("insert into inscricoes (torneio_id, aluno_id, parceiro_id, serie) values ($1,$2,$3,$4)", [id, parceiroId, u.id, categoria]);
    return true;
  }).catch(() => false); // unique (torneio_id, aluno_id) also catches a race between two pairs
  if (!ok) ir(rota, "erro", "Você ou sua dupla já estão inscritos nesse torneio.", "#inscricao");
  ir(rota, "ok", parceiroId ? "Dupla inscrita." : "Inscrição feita. A organização forma sua dupla.", "#inscricao");
}

export async function cancelarInscricao(f: FormData) {
  const id = num(f, "torneio_id"), rota = `/torneios/${id}`;
  const u = await exigirUsuario(rota);
  const t = await buscarTorneio(id);
  if (!t?.aberto) ir(rota, "erro", "Esse torneio já aconteceu.", "#inscricao");
  const [minha] = await sql<{ serie: string }>("select serie from inscricoes where torneio_id = $1 and aluno_id = $2", [id, u.id]);
  if (minha && await sorteado(id, minha.serie)) ir(rota, "erro", "O chaveamento já foi sorteado. Para sair, fale com a organização.", "#inscricao");
  await sql("delete from inscricoes i using inscricoes eu where eu.torneio_id = $1 and eu.aluno_id = $2 and i.torneio_id = $1 and (i.aluno_id = eu.aluno_id or i.aluno_id = eu.parceiro_id)", [id, u.id]);
  ir(rota, "ok", "Inscrição cancelada.", "#inscricao");
}

export async function salvarResultado(f: FormData) {
  const id = num(f, "torneio_id"), rota = `/torneios/${id}`;
  const u = await exigirUsuario(rota);
  const t = await buscarTorneio(id);
  if (!t || t.arena_id !== u.id) ir(rota, "erro", "Só a arena organizadora lança resultados.");
  const c = txt(f, "colocacao");
  if (c && !(c in COLOCACOES)) ir(rota, "erro", "Colocação inválida.", "#inscritos");
  const aluno = num(f, "aluno_id");
  // the pair shares one result
  await sql("update inscricoes i set colocacao = $3 from inscricoes eu where eu.torneio_id = $1 and eu.aluno_id = $2 and i.torneio_id = $1 and (i.aluno_id = eu.aluno_id or i.aluno_id = eu.parceiro_id)", [id, aluno, c || null]);
  ir(rota, "ok", "Resultado salvo. Os pontos já contam no ranking.", "#inscritos");
}

/* ------------------------------------------------------------ chaveamento */
async function daArena(f: FormData) {
  const id = num(f, "torneio_id"), rota = `/torneios/${id}`;
  const u = await exigirUsuario(rota);
  const t = await buscarTorneio(id);
  if (!t || t.arena_id !== u.id) ir(rota, "erro", "Só a arena organizadora mexe no chaveamento.");
  return { t: t!, rota };
}

export async function gerarChave(f: FormData) {
  const { t, rota } = await daArena(f);
  const serie = txt(f, "serie");
  if (!t.series.includes(serie)) ir(rota, "erro", "Categoria inválida.", "#chave");
  const ok = await tx((q) => montarChave(q, t, serie));
  if (!ok) ir(rota, "erro", "Precisa de pelo menos duas duplas inscritas nessa categoria.", `#chave-${serie}`);
  ir(rota, "ok", "Chaveamento sorteado. Lance os placares conforme os jogos acabam.", `#chave-${serie}`);
}

export async function salvarPlacar(f: FormData) {
  const { t, rota } = await daArena(f);
  const serie = txt(f, "serie"), jogo = num(f, "jogo_id");
  const erro = f.get("apagar")
    ? await tx((q) => apagarPlacar(q, t, jogo))
    : await tx((q) => lancarPlacar(q, t, jogo, Math.min(99, Math.max(0, num(f, "ga"))), Math.min(99, Math.max(0, num(f, "gb")))));
  if (erro) ir(rota, "erro", erro, `#chave-${serie}`);
  ir(rota, "ok", f.get("apagar") ? "Placar apagado." : "Placar salvo.", `#chave-${serie}`);
}
