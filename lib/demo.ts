import "server-only";
import bcrypt from "bcryptjs";
import { token, type Papel } from "./auth";
import { tx } from "./db";
import { inicioBR } from "./validar";
import { lancarPlacar, montarChave, type TorneioChave } from "./chave-db";

/** One-click demo login is on unless LOGIN_DEMO=0 (set that on Render to go back to e-mail and password only). */
export const demoLigado = () => process.env.LOGIN_DEMO !== "0";
/** Short logins for the demo accounts: user and password are the same word. */
export const LOGINS_DEMO: Record<string, Papel> = { arena1: "arena", pai1: "professor", aluno1: "aluno" };

/** Demo accounts see the demo data; everyone else never does (public lists, sign-up). */
export const veDemo = (u: { email: string } | null | undefined) => !!u?.email.endsWith("@demo.areiapro");

const TZ = "America/Sao_Paulo";
/** Brazil date `dias` from today at `hora`. */
const em = (dias: number, hora: string) => inicioBR(new Date(Date.now() + dias * 864e5).toLocaleDateString("en-CA", { timeZone: TZ }), hora)!;
const dia = (dias: number) => new Date(Date.now() + dias * 864e5).toLocaleDateString("en-CA", { timeZone: TZ });

type Q = Parameters<Parameters<typeof tx>[0]>[0];
const ALUNOS: [nome: string, serie: string, notas: Record<string, number>, melhorar: string, treino: string][] = [
  ["Kauã Santos", "B", { saque: 4, devolucao: 3, voleio: 2, smash: 4, lob: 3, defesa: 3, posicionamento: 3 }, "Voleio de backhand: chegar antes na rede e fechar o ângulo.", "2x por semana, 20 min de voleio no fim da aula."],
  ["Bia Lima", "B", { saque: 3, devolucao: 4, voleio: 4, smash: 2, lob: 4, defesa: 4, posicionamento: 4 }, "Smash: subir no tempo certo e bater na frente do corpo.", "Série de 30 smashes com lançamento do professor."],
  ["Rafa Costa", "A", { saque: 5, devolucao: 4, voleio: 4, smash: 5, lob: 3, defesa: 4, posicionamento: 4 }, "Lob de defesa mais alto para ganhar tempo.", "Jogos de pontos começando na defesa."],
  ["Duda Melo", "C", { saque: 2, devolucao: 3, voleio: 3, smash: 2, lob: 2, defesa: 3, posicionamento: 2 }, "Posicionamento: voltar para o meio depois de cada bola.", "Treino de deslocamento com cones, 10 min."],
  ["Theo Ramos", "Iniciante", {}, "", ""],
];

async function criar(q: Q) {
  const hash = await bcrypt.hash(token(), 4); // nobody knows this password; demo accounts are entered by the buttons only
  const novo = async (papel: string, nome: string, email: string, slug: string, extra: Record<string, unknown> = {}) =>
    (await q<{ id: number }>(
      `insert into usuarios (papel, nome, email, senha_hash, slug, cidade, bio, quadras, arena_id) values ($1,$2,$3,$4,$5,'Santos',$6,$7,$8) returning id`,
      [papel, nome, email, hash, slug, extra.bio ?? "", extra.quadras ?? null, extra.arena_id ?? null]))[0].id;
  const arena = await novo("arena", "Arena Sol", "arena@demo.areiapro", "arena-sol-demo", { quadras: 4, bio: "Conta de demonstração. 4 quadras de areia iluminadas, aulas das 6h às 22h." });
  const prof = await novo("professor", "Luana Prado", "professor@demo.areiapro", "luana-prado-demo", { bio: "Conta de demonstração. Professora há 8 anos, atende da Série A aos iniciantes." });
  await q("insert into vinculos (arena_id, professor_id) values ($1, $2)", [arena, prof]);
  const alunos: number[] = [];
  for (const [i, [nome, serie, notas, melhorar, treino]] of ALUNOS.entries()) {
    const id = await novo("aluno", nome, i === 0 ? "aluno@demo.areiapro" : `aluno${i}@demo.areiapro`, `${nome.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").replace(/ /g, "-")}-demo`, { arena_id: arena });
    alunos.push(id);
    if (serie !== "Iniciante") await q("insert into fichas (aluno_id, serie, notas, melhorar, treino, professor_id) values ($1,$2,$3,$4,$5,$6)", [id, serie, JSON.stringify(notas), melhorar, treino, prof]);
  }
  // past lessons, so Desempenho has weeks to show
  for (let s = 1; s <= 6; s++) for (const [d, h, a] of [[1, "07:00", 0], [3, "18:00", 1], [4, "18:00", 2]] as const) {
    if ((s + d) % 4 === 0) continue;
    const [{ id }] = await q<{ id: number }>("insert into horarios (professor_id, arena_id, inicio, duracao, quadra, tipo, vagas) values ($1,$2,$3,60,1,'particular',1) returning id", [prof, arena, em(-7 * s + d, h)]);
    await q("insert into reservas (horario_id, aluno_id, status, origem) values ($1,$2,'confirmada','site')", [id, alunos[a]]);
  }
  // a finished tournament with results
  const [{ id: t }] = await q<{ id: number }>("insert into torneios (arena_id, nome, data, series, regional, descricao) values ($1,'Torneio de Primavera',$2,'{A,B,C}',false,'Torneio interno de demonstração.') returning id", [arena, dia(-20)]);
  const par = async (a: number, b: number, serie: string, c: string) => {
    await q("insert into inscricoes (torneio_id, aluno_id, parceiro_id, serie, colocacao) values ($1,$2,$3,$4,$5),($1,$3,$2,$4,$5)", [t, alunos[a], alunos[b], serie, c]);
  };
  await par(0, 1, "B", "campeao");
  await par(2, 3, "A", "vice");
  return { arena, prof, alunos };
}

const EXTRAS = ["Lia Torres", "Caio Nunes", "Mel Duarte", "Enzo Lopes", "Nina Alves", "Gui Rocha", "Lara Pinto", "Davi Moura", "Isa Freitas", "Leo Barros", "Clara Reis"];

/** More students and a finished bracket tournament, so groups and knockout have something to show. */
async function torneioComChave(q: Q, arena: number, prof: number, alunos: number[]) {
  if (alunos.length < 5 + EXTRAS.length) {
    const hash = await bcrypt.hash(token(), 4);
    for (const [i, nome] of EXTRAS.entries()) {
      if (i + 5 < alunos.length) continue;
      const [{ id }] = await q<{ id: number }>("insert into usuarios (papel, nome, email, senha_hash, slug, cidade, arena_id) values ('aluno',$1,$2,$3,$4,'Santos',$5) returning id",
        [nome, `extra${i}@demo.areiapro`, hash, `${nome.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").replace(/ /g, "-")}-demo`, arena]);
      await q("insert into fichas (aluno_id, serie, professor_id) values ($1,$2,$3)", [id, i % 3 ? "B" : "C", prof]);
      alunos.push(id);
    }
  }
  if ((await q("select 1 from torneios where arena_id = $1 and nome = 'Copa da Areia'", [arena])).length) return;
  const [t] = await q<TorneioChave>(
    "insert into torneios (arena_id, nome, data, series, regional, descricao, formato, pts_vitoria, pts_derrota, por_grupo, classificam) values ($1,'Copa da Areia',$2,'{B}',false,'Torneio de demonstração: dois grupos de quatro duplas e mata-mata.','grupos',3,0,4,2) returning *",
    [arena, dia(-6)]);
  const pares = [[0, 1], [5, 6], [7, 8], [9, 10], [11, 12], [13, 14], [15, 2], [3, 4]];
  for (const [a, b] of pares) await q("insert into inscricoes (torneio_id, aluno_id, parceiro_id, serie) values ($1,$2,$3,'B'),($1,$3,$2,'B')", [t.id, alunos[a], alunos[b]]);
  await montarChave(q, t, "B", false);
  // play every game: the pair with the lower id wins, so the demo student's pair takes the cup
  for (let rodada = 0; rodada < 30; rodada++) {
    const abertos = await q<{ id: number; a: number; b: number }>("select id, a, b from jogos where torneio_id = $1 and a is not null and b is not null and vencedor is null order by id", [t.id]);
    if (!abertos.length) break;
    for (const g of abertos) { const perde = 2 + ((g.a + g.b) % 3); await lancarPlacar(q, t, g.id, g.a < g.b ? 6 : perde, g.a < g.b ? perde : 6); }
  }
}

/** Upcoming lessons and tournament, topped up on each demo login so the demo never goes stale. */
async function renovar(q: Q, arena: number, prof: number, alunos: number[]) {
  await torneioComChave(q, arena, prof, alunos);
  const [{ n }] = await q<{ n: number }>("select count(*)::int as n from horarios where professor_id = $1 and inicio > now()", [prof]);
  if (n < 3) {
    const slots: [number, string, string, number][] = [[0, "18:00", "particular", 1], [1, "07:00", "grupo", 4], [1, "18:00", "particular", 1], [2, "19:00", "experimental", 1], [3, "07:00", "grupo", 4], [5, "09:00", "particular", 1]];
    for (const [i, [d, h, tipo, vagas]] of slots.entries()) {
      if (em(d, h).getTime() < Date.now() + 3600e3) continue;
      const [{ id }] = await q<{ id: number }>("insert into horarios (professor_id, arena_id, inicio, duracao, quadra, tipo, vagas) values ($1,$2,$3,60,$4,$5,$6) returning id", [prof, arena, em(d, h), (i % 4) + 1, tipo, vagas]);
      if (i === 1) await q("insert into reservas (horario_id, aluno_id, status, origem) values ($1,$2,'confirmada','site'),($1,$3,'pendente','site')", [id, alunos[1], alunos[3]]);
      if (i === 2) await q("insert into reservas (horario_id, aluno_id, status, origem) values ($1,$2,'pendente','site')", [id, alunos[0]]);
      if (i === 4) await q("insert into reservas (horario_id, nome_avulso, status, origem) values ($1,'Marina (WhatsApp)','confirmada','whatsapp')", [id]);
    }
  }
  const [prox] = await q("select 1 from torneios where arena_id = $1 and data >= (now() at time zone 'America/Sao_Paulo')::date", [arena]);
  if (!prox) {
    const [{ id }] = await q<{ id: number }>("insert into torneios (arena_id, nome, data, series, regional, descricao, formato) values ($1,'Torneio de Verão',$2,'{A,B,C,D}',true,'Regional de demonstração. Início às 8h, premiação para campeões e vices. Inscrições abertas: a arena sorteia a chave quando fecharem.','grupos') returning id", [arena, dia(14)]);
    await q("insert into inscricoes (torneio_id, aluno_id, parceiro_id, serie) values ($1,$2,$3,'A'),($1,$3,$2,'A')", [id, alunos[2], alunos[1]]);
    // five pairs in Série B, ready to draw; the demo student (alunos[0]) stays free to sign up
    for (let k = 5; k + 1 < Math.min(alunos.length, 15); k += 2) await q("insert into inscricoes (torneio_id, aluno_id, parceiro_id, serie) values ($1,$2,$3,'B'),($1,$3,$2,'B')", [id, alunos[k], alunos[k + 1]]);
  }
}

/** The demo account of this role, created with sample data the first time. */
export async function contaDemo(papel: Papel) {
  return tx(async (q) => {
    await q("select pg_advisory_xact_lock(424242)"); // two first clicks at once must not seed twice
    const ids = await q<{ papel: string; id: number }>("select papel, id from usuarios where email like '%@demo.areiapro' order by id");
    let d: { arena: number; prof: number; alunos: number[] };
    if (!ids.length) d = await criar(q);
    else d = { arena: ids.find((x) => x.papel === "arena")!.id, prof: ids.find((x) => x.papel === "professor")!.id, alunos: ids.filter((x) => x.papel === "aluno").map((x) => x.id) };
    await renovar(q, d.arena, d.prof, d.alunos);
    return papel === "arena" ? d.arena : papel === "professor" ? d.prof : d.alunos[0];
  });
}
