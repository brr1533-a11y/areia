/* Tournament draw rules, free of the database so they can be checked on their own (lib/chave.test.mjs). */

export const FORMATOS = {
  mata: ["Mata-mata", "Chave eliminatória direto: quem perde sai."],
  grupos: ["Grupos + mata-mata", "Fase de grupos por pontos; os melhores de cada grupo vão para a chave."],
  corridos: ["Pontos corridos", "Todos jogam contra todos; a colocação sai da tabela de pontos."],
} as const;
export type Formato = keyof typeof FORMATOS;

export type Jogo = { id: number; fase: "grupo" | "mata"; grupo: number | null; rodada: number; pos: number; a: number | null; b: number | null; ga: number | null; gb: number | null; vencedor: number | null };
export type Linha = { dupla: number; j: number; v: number; d: number; gp: number; gc: number; pts: number };

export const potencia2 = (n: number) => 2 ** Math.ceil(Math.log2(Math.max(2, n)));

/** Seed order of a bracket of size S: slots (0,1), (2,3)... hold seeds that meet, 1 and 2 only in the final. */
export function ordemSementes(S: number): number[] {
  let o = [1, 2];
  while (o.length < S) { const m = o.length * 2 + 1; o = o.flatMap((s) => [s, m - s]); }
  return o;
}

/** First round of a knockout: seeds[i] is seed i+1; missing seeds are byes (null), which always face top seeds. */
export function primeiraRodada<T>(seeds: T[]): [T | null, T | null][] {
  const o = ordemSementes(potencia2(seeds.length));
  return Array.from({ length: o.length / 2 }, (_, p) => [seeds[o[2 * p] - 1] ?? null, seeds[o[2 * p + 1] - 1] ?? null]);
}

/** Splits pairs into groups of about `porGrupo`, dealing them out one by one so groups differ by at most one. */
export function grupos<T>(lista: T[], porGrupo: number): T[][] {
  const g = Math.max(1, Math.round(lista.length / Math.max(2, porGrupo)));
  return Array.from({ length: g }, (_, i) => lista.filter((_, k) => k % g === i));
}

/** Everyone plays everyone once, by rounds (circle method), so nobody plays twice in a round. */
export function todosContraTodos<T>(lista: T[]): { rodada: number; a: T; b: T }[] {
  const l: (T | null)[] = lista.length % 2 ? [...lista, null] : [...lista];
  const out: { rodada: number; a: T; b: T }[] = [];
  for (let r = 0; r < l.length - 1; r++) {
    for (let i = 0; i < l.length / 2; i++) {
      const a = l[i], b = l[l.length - 1 - i];
      if (a !== null && b !== null) out.push({ rodada: r + 1, a, b });
    }
    l.splice(1, 0, l.pop()!); // keep the first fixed, rotate the rest
  }
  return out;
}

/** Standings: points, then games balance, then games won. */
export function classificacao(duplas: number[], jogos: Jogo[], ptsV: number, ptsD: number): Linha[] {
  const t = new Map(duplas.map((d) => [d, { dupla: d, j: 0, v: 0, d: 0, gp: 0, gc: 0, pts: 0 }]));
  for (const g of jogos) {
    if (g.vencedor == null || g.a == null || g.b == null) continue;
    for (const [eu, meus, deles] of [[g.a, g.ga!, g.gb!], [g.b, g.gb!, g.ga!]] as const) {
      const l = t.get(eu); if (!l) continue;
      l.j++; l.gp += meus; l.gc += deles;
      if (g.vencedor === eu) { l.v++; l.pts += ptsV; } else { l.d++; l.pts += ptsD; }
    }
  }
  return [...t.values()].sort((x, y) => y.pts - x.pts || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp);
}

/** Who goes to the knockout: all group winners first, then all runners-up, in group order, so seeding keeps group mates apart. */
export const classificados = (tabelas: Linha[][], n: number) =>
  Array.from({ length: n }, (_, k) => tabelas.map((t) => t[k]?.dupla).filter((d): d is number => d != null)).flat();

export const nomeRodada = (rodada: number, total: number) =>
  ({ 0: "Final", 1: "Semifinal", 2: "Quartas", 3: "Oitavas" } as Record<number, string>)[total - rodada] ?? `${rodada}ª rodada`;
export const letra = (g: number) => String.fromCharCode(65 + g);
