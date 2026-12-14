import Link from "next/link";
import type { Metadata } from "next";
import { Shell, card } from "@/components/conta-ui";
import { usuarioAtual } from "@/lib/auth";
import { sql } from "@/lib/db";
import { veDemo } from "@/lib/demo";
import { COLOCACOES, SERIES, nomeSerie } from "@/lib/validar";

export const metadata: Metadata = { title: "Ranking · Areia Pro", description: "Ranking de beach tennis por série, com os pontos dos torneios das arenas cadastradas." };
type Linha = { id: number; nome: string; arena: string; arena_slug: string; pontos: number; torneios: number; titulos: number };
const PONTOS = Object.entries(COLOCACOES).map(([k, [, p]]) => `when '${k}' then ${p}`).join(" ");

export default async function Ranking({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const serie = SERIES.includes(q.serie as never) ? q.serie! : "A";
  const demo = veDemo(await usuarioAtual().catch(() => null));
  const arenas = await sql<{ slug: string; nome: string }>("select slug, nome from usuarios where papel = 'arena' and ($1 or email not like '%@demo.areiapro') order by nome", [demo]);
  const arena = arenas.find((a) => a.slug === q.arena);
  // points of the last 12 months, counted in the category the pair played
  const linhas = await sql<Linha>(
    `select a.id, a.nome, coalesce(ar.nome, '') as arena, coalesce(ar.slug, '') as arena_slug,
       sum(case i.colocacao ${PONTOS} end)::int as pontos, count(*)::int as torneios, count(*) filter (where i.colocacao = 'campeao')::int as titulos
     from inscricoes i join torneios t on t.id = i.torneio_id join usuarios a on a.id = i.aluno_id left join usuarios ar on ar.id = a.arena_id
     where i.serie = $1 and i.colocacao is not null and t.data > now() - interval '12 months' and ($2::text is null or ar.slug = $2) and ($3 or a.email not like '%@demo.areiapro')
     group by a.id, ar.id order by pontos desc, titulos desc, a.nome limit 100`, [serie, arena?.slug ?? null, demo]);
  const link = (s: string, a = arena?.slug) => `/ranking?serie=${encodeURIComponent(s)}${a ? `&arena=${a}` : ""}`;
  return (
    <Shell largura="max-w-[900px]">
      <p className="text-sm tracking-wide text-[#8a5a3a]/75">Pontos dos torneios dos últimos 12 meses · {Object.values(COLOCACOES).map(([n, p]) => `${n} ${p}`).join(", ")}</p>
      <h1 className="mt-2 text-[clamp(40px,6vw,56px)] leading-[1] font-semibold tracking-[-0.035em]">Ranking{arena ? ` · ${arena.nome}` : ""}</h1>
      <nav aria-label="Séries" className="mt-8 flex flex-wrap gap-2">
        {SERIES.map((s) => <a key={s} href={link(s)} aria-current={s === serie ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm font-semibold ${s === serie ? "bg-[#ff6b2c] text-[#fff]" : "bg-white/[0.06] text-white/75 hover:bg-white/10"}`}>{nomeSerie(s)}</a>)}
      </nav>
      {arenas.length > 1 && (
        <form className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <input type="hidden" name="serie" value={serie} />
          <label htmlFor="arena" className="text-white/60">Arena</label>
          <select id="arena" name="arena" defaultValue={arena?.slug ?? ""} className="h-10 rounded-xl border border-white/15 bg-white/5 px-3 text-white">
            <option value="">Todas</option>{arenas.map((a) => <option key={a.slug} value={a.slug}>{a.nome}</option>)}
          </select>
          <button className="h-10 rounded-full bg-white/10 px-4 font-semibold hover:bg-white/15">Filtrar</button>
        </form>
      )}
      {linhas.length ? (
        <ol className={`${card} mt-6 divide-y divide-white/10 !p-0`}>
          {linhas.map((l, i) => (
            <li key={l.id} className="flex items-center gap-4 px-5 py-4">
              <span className={`w-8 text-right text-xl font-semibold tabular-nums ${i < 3 ? "text-[#b9440c]" : "text-white/40"}`}>{i + 1}</span>
              <span className="mr-auto">
                <b className="font-semibold">{l.nome}</b>
                <span className="block text-sm text-white/45">{l.arena_slug ? <a href={`/arena/${l.arena_slug}`} className="hover:underline">{l.arena}</a> : "sem arena"} · {l.torneios} torneio{l.torneios === 1 ? "" : "s"}{l.titulos ? ` · ${l.titulos} título${l.titulos === 1 ? "" : "s"}` : ""}</span>
              </span>
              <span className="text-right"><b className="block text-xl tabular-nums">{l.pontos}</b><span className="text-xs text-white/45">pontos</span></span>
            </li>
          ))}
        </ol>
      ) : <p className={`${card} mt-6 text-white/60`}>Ainda sem pontos na {nomeSerie(serie)}. Os pontos entram quando a arena lança o resultado de um torneio.</p>}
      <p className="mt-8 text-white/55">Quer pontuar? <Link href="/torneios" className="font-semibold text-[#b9440c] hover:underline">Veja os próximos torneios</Link>.</p>
    </Shell>
  );
}
