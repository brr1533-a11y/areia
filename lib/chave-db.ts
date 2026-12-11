import "server-only";
import type { tx } from "./db";
import { classificacao, classificados, grupos, potencia2, primeiraRodada, todosContraTodos, type Formato, type Jogo } from "./chave";

type Q = Parameters<Parameters<typeof tx>[0]>[0];
export type TorneioChave = { id: number; formato: Formato; pts_vitoria: number; pts_derrota: number; por_grupo: number; classificam: number };

/** One id per pair: the lower student id of the two (or the student alone, while the organizer forms the pair). */
export const duplasDe = async (q: Q, torneio: number, serie: string) =>
  (await q<{ id: number }>("select aluno_id as id from inscricoes where torneio_id = $1 and serie = $2 and (parceiro_id is null or aluno_id < parceiro_id) order by criado, id", [torneio, serie])).map((r) => r.id);

export const jogosDe = (q: Q, torneio: number, serie: string) =>
  q<Jogo>("select id, fase, grupo, rodada, pos, a, b, ga, gb, vencedor from jogos where torneio_id = $1 and serie = $2 order by fase desc, grupo, rodada, pos", [torneio, serie]);

/** Empty knockout bracket for these seeds; byes advance at once. */
async function criarMata(q: Q, t: TorneioChave, serie: string, seeds: number[]) {
  const total = Math.log2(potencia2(seeds.length));
  for (const [p, [a, b]] of primeiraRodada(seeds).entries())
    await q("insert into jogos (torneio_id, serie, fase, rodada, pos, a, b, vencedor) values ($1,$2,'mata',1,$3,$4,$5,$6)", [t.id, serie, p, a, b, a == null ? b : b == null ? a : null]);
  for (let r = 2; r <= total; r++) for (let p = 0; p < 2 ** (total - r); p++)
    await q("insert into jogos (torneio_id, serie, fase, rodada, pos) values ($1,$2,'mata',$3,$4)", [t.id, serie, r, p]);
  for (const g of await q<Jogo>("select * from jogos where torneio_id = $1 and serie = $2 and fase = 'mata' and rodada = 1 and vencedor is not null", [t.id, serie])) await avancar(q, t.id, serie, g);
}

/** Puts a knockout winner into their slot of the next round. */
async function avancar(q: Q, torneio: number, serie: string, g: Jogo) {
  await q(`update jogos set ${g.pos % 2 ? "b" : "a"} = $5 where torneio_id = $1 and serie = $2 and fase = 'mata' and rodada = $3 and pos = $4`, [torneio, serie, g.rodada + 1, Math.floor(g.pos / 2), g.vencedor]);
}

/** Draws the category from scratch (results of a previous draw are discarded). Pairs are shuffled. */
export async function montarChave(q: Q, t: TorneioChave, serie: string, embaralhar = true) {
  const d = await duplasDe(q, t.id, serie);
  if (d.length < 2) return false;
  if (embaralhar) for (let i = d.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [d[i], d[k]] = [d[k], d[i]]; }
  await q("delete from jogos where torneio_id = $1 and serie = $2", [t.id, serie]);
  await q("update inscricoes set colocacao = null where torneio_id = $1 and serie = $2", [t.id, serie]);
  if (t.formato === "mata") await criarMata(q, t, serie, d);
  else for (const [gi, g] of (t.formato === "corridos" ? [d] : grupos(d, t.por_grupo)).entries())
    for (const [p, j] of todosContraTodos(g).entries())
      await q("insert into jogos (torneio_id, serie, fase, grupo, rodada, pos, a, b) values ($1,$2,'grupo',$3,$4,$5,$6,$7)", [t.id, serie, gi, j.rodada, p, j.a, j.b]);
  return true;
}

/** Saves a score, then moves the tournament on: next knockout slot, knockout after the groups, final placings. */
export async function lancarPlacar(q: Q, t: TorneioChave, jogoId: number, ga: number, gb: number): Promise<string | null> {
  const [g] = await q<Jogo & { serie: string }>("select * from jogos where id = $1 and torneio_id = $2 for update", [jogoId, t.id]);
  if (!g) return "Jogo não encontrado.";
  if (g.a == null || g.b == null) return "Esse jogo ainda espera as duas duplas.";
  if (ga === gb) return "Não existe empate: lance o placar com um vencedor.";
  const vencedor = ga > gb ? g.a : g.b;
  if (g.fase === "mata" && g.vencedor != null && g.vencedor !== vencedor) {
    const [prox] = await q<{ vencedor: number | null }>("select vencedor from jogos where torneio_id = $1 and serie = $2 and fase = 'mata' and rodada = $3 and pos = $4", [t.id, g.serie, g.rodada + 1, Math.floor(g.pos / 2)]);
    if (prox?.vencedor != null) return "O jogo seguinte já tem resultado. Apague o placar dele antes de mudar este.";
  }
  if (g.fase === "grupo" && await q("select 1 from jogos where torneio_id = $1 and serie = $2 and fase = 'mata' limit 1", [t.id, g.serie]).then((r) => r.length))
    return "O mata-mata já começou. Para mudar a fase de grupos, refaça o chaveamento.";
  await q("update jogos set ga = $2, gb = $3, vencedor = $4 where id = $1", [g.id, ga, gb, vencedor]);
  if (g.fase === "mata") await avancar(q, t.id, g.serie, { ...g, vencedor });
  await fecharFases(q, t, g.serie);
  return null;
}

/** Erases a score (and nothing downstream may depend on it). */
export async function apagarPlacar(q: Q, t: TorneioChave, jogoId: number): Promise<string | null> {
  const [g] = await q<Jogo & { serie: string }>("select * from jogos where id = $1 and torneio_id = $2", [jogoId, t.id]);
  if (!g) return "Jogo não encontrado.";
  if (g.fase === "mata") {
    const [prox] = await q<{ vencedor: number | null }>("select vencedor from jogos where torneio_id = $1 and serie = $2 and fase = 'mata' and rodada = $3 and pos = $4", [t.id, g.serie, g.rodada + 1, Math.floor(g.pos / 2)]);
    if (prox?.vencedor != null) return "O jogo seguinte já tem resultado. Apague o placar dele primeiro.";
    await q(`update jogos set ${g.pos % 2 ? "b" : "a"} = null where torneio_id = $1 and serie = $2 and fase = 'mata' and rodada = $3 and pos = $4`, [t.id, g.serie, g.rodada + 1, Math.floor(g.pos / 2)]);
  } else if (await q("select 1 from jogos where torneio_id = $1 and serie = $2 and fase = 'mata' limit 1", [t.id, g.serie]).then((r) => r.length)) {
    return "O mata-mata já começou. Para mudar a fase de grupos, refaça o chaveamento.";
  }
  await q("update jogos set ga = null, gb = null, vencedor = null where id = $1", [g.id]);
  await q("update inscricoes set colocacao = null where torneio_id = $1 and serie = $2", [t.id, g.serie]);
  return null;
}

async function colocar(q: Q, torneio: number, dupla: number, c: string) {
  await q("update inscricoes i set colocacao = $3 from inscricoes eu where eu.torneio_id = $1 and eu.aluno_id = $2 and i.torneio_id = $1 and (i.aluno_id = eu.aluno_id or i.aluno_id = eu.parceiro_id)", [torneio, dupla, c]);
}

async function fecharFases(q: Q, t: TorneioChave, serie: string) {
  const jogos = await jogosDe(q, t.id, serie);
  const gr = jogos.filter((g) => g.fase === "grupo"), mata = jogos.filter((g) => g.fase === "mata");
  const tabelas = () => {
    const nG = Math.max(...gr.map((g) => g.grupo!)) + 1;
    return Array.from({ length: nG }, (_, i) => {
      const meus = gr.filter((g) => g.grupo === i);
      return classificacao([...new Set(meus.flatMap((g) => [g.a!, g.b!]))], meus, t.pts_vitoria, t.pts_derrota);
    });
  };
  if (gr.length && !mata.length && gr.every((g) => g.vencedor != null)) {
    if (t.formato === "corridos") {
      const [tab] = tabelas();
      for (const [i, l] of tab.entries()) await colocar(q, t.id, l.dupla, i === 0 ? "campeao" : i === 1 ? "vice" : i < 4 ? "semi" : "participou");
    } else {
      const tabs = tabelas(); // a single group must send at least two pairs to the knockout
      await criarMata(q, t, serie, classificados(tabs, tabs.length === 1 ? Math.max(2, t.classificam) : t.classificam));
      return fecharFases(q, t, serie);
    }
  }
  const final = mata.find((g) => g.rodada === Math.max(...mata.map((m) => m.rodada)));
  if (final?.vencedor != null) {
    await q("update inscricoes set colocacao = 'participou' where torneio_id = $1 and serie = $2", [t.id, serie]);
    for (const g of mata) {
      const perdeu = g.vencedor === g.a ? g.b : g.a;
      if (perdeu == null || g.vencedor == null) continue;
      if (g === final) await colocar(q, t.id, perdeu, "vice");
      else if (g.rodada === final.rodada - 1) await colocar(q, t.id, perdeu, "semi");
    }
    await colocar(q, t.id, final.vencedor, "campeao");
  }
}
