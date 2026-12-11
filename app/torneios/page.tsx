import type { Metadata } from "next";
import { criarTorneio } from "@/app/torneio-acoes";
import { Aviso, Campo, Shell, btn, btnGhost, card, input } from "@/components/conta-ui";
import { usuarioAtual } from "@/lib/auth";
import { veDemo } from "@/lib/demo";
import { sql } from "@/lib/db";
import { SERIES, dataBR, hojeBR, nomeSerie } from "@/lib/validar";
import { FORMATOS } from "@/lib/chave";

export const metadata: Metadata = { title: "Torneios · Areia Pro", description: "Torneios de beach tennis das arenas cadastradas e regionais entre arenas." };
type T = { id: number; nome: string; data: string; series: string[]; regional: boolean; arena: string; cidade: string; duplas: number; formato: keyof typeof FORMATOS };

export default async function Torneios({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const u = await usuarioAtual().catch(() => null);
  const lista = await sql<T>(
    `select t.id, t.nome, to_char(t.data, 'YYYY-MM-DD') as data, t.series, t.regional, t.formato, a.nome as arena, a.cidade,
       (select count(*)::int from inscricoes i where i.torneio_id = t.id) as duplas
     from torneios t join usuarios a on a.id = t.arena_id where t.data >= (now() at time zone 'America/Sao_Paulo')::date - 60 and ($1 or a.email not like '%@demo.areiapro') order by t.data limit 100`, [veDemo(u)]);
  const hoje = hojeBR();
  const [proximos, passados] = [lista.filter((t) => t.data >= hoje), lista.filter((t) => t.data < hoje).reverse()];
  const Item = ({ t }: { t: T }) => (
    <li>
      <a href={`/torneios/${t.id}`} className={`${card} block !p-5 hover:bg-white/[0.07]`}>
        <span className="text-sm text-[#ffb070]">{dataBR(t.data)} · {t.regional ? "Regional" : "Interno"}</span>
        <b className="mt-1 block text-lg font-semibold">{t.nome}</b>
        <span className="block text-sm text-white/50">{t.arena}{t.cidade ? ` · ${t.cidade}` : ""} · {t.series.map(nomeSerie).join(", ")} · {t.duplas} inscrito{t.duplas === 1 ? "" : "s"} · {FORMATOS[t.formato][0]}</span>
      </a>
    </li>
  );
  return (
    <Shell largura="max-w-[900px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm tracking-wide text-[#e8d3a6]/75">Só para alunos de arenas cadastradas</p>
          <h1 className="mt-2 text-[clamp(40px,6vw,56px)] leading-[1] font-semibold tracking-[-0.035em]">Torneios</h1>
        </div>
        <a href="/ranking" className={btnGhost}>Ver ranking</a>
      </div>
      <div className="mt-6"><Aviso erro={q.erro} ok={q.ok} /></div>

      {u?.papel === "arena" && (
        <form id="novo" action={criarTorneio} className={`${card} mt-6 grid scroll-mt-24 gap-5`}>
          <h2 className="text-xl font-semibold">Criar torneio</h2>
          <div className="grid gap-5 sm:grid-cols-[1fr_200px]">
            <Campo label="Nome"><input name="nome" required minLength={3} maxLength={80} placeholder="Torneio de Verão" className={input} /></Campo>
            <Campo label="Data"><input name="data" type="date" required min={hoje} className={input} /></Campo>
          </div>
          <fieldset>
            <legend className="text-sm font-medium text-white/80">Categorias</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {SERIES.map((s) => (
                <label key={s} className="flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-4 py-2 has-[:checked]:border-[#ff8a50] has-[:checked]:bg-[#ff6b2c]/15">
                  <input type="checkbox" name="series" value={s} defaultChecked={s !== "Iniciante"} className="accent-[#ff6b2c]" />{nomeSerie(s)}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-sm font-medium text-white/80">Formato</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {Object.entries(FORMATOS).map(([k, [nome, dica]]) => (
                <label key={k} className="flex cursor-pointer gap-3 rounded-2xl border border-white/15 p-4 has-[:checked]:border-[#ff8a50] has-[:checked]:bg-[#ff6b2c]/10">
                  <input type="radio" name="formato" value={k} defaultChecked={k === "grupos"} className="mt-1 accent-[#ff6b2c]" />
                  <span><b className="font-medium">{nome}</b><span className="mt-1 block text-sm text-white/50">{dica}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-4">
            <Campo label="Pontos por vitória"><input name="pts_vitoria" type="number" min={1} max={10} defaultValue={3} className={input} /></Campo>
            <Campo label="Pontos por derrota"><input name="pts_derrota" type="number" min={0} max={5} defaultValue={0} className={input} /></Campo>
            <Campo label="Duplas por grupo" dica="Só em grupos.">
              <select name="por_grupo" defaultValue={4} className={input}>{[3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}</select>
            </Campo>
            <Campo label="Passam por grupo" dica="Para o mata-mata.">
              <select name="classificam" defaultValue={2} className={input}><option value={1}>1</option><option value={2}>2</option></select>
            </Campo>
          </div>
          <label className="flex items-start gap-3">
            <input type="checkbox" name="regional" className="mt-1 size-4 accent-[#ff6b2c]" />
            <span><b className="font-medium">Regional</b><span className="block text-sm text-white/50">Abre para alunos de todas as arenas cadastradas. Sem marcar, só os alunos da sua arena se inscrevem.</span></span>
          </label>
          <Campo label="Detalhes"><textarea name="descricao" rows={3} maxLength={800} placeholder="Horário, premiação, valor da inscrição, regras" className={`${input} h-auto py-3`} /></Campo>
          <div><button className={btn}>Criar torneio</button></div>
        </form>
      )}

      <section className="mt-10">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Próximos</h2>
        {proximos.length ? <ul className="mt-5 grid gap-3 sm:grid-cols-2">{proximos.map((t) => <Item key={t.id} t={t} />)}</ul> : <p className="mt-3 text-white/55">Nenhum torneio marcado ainda.</p>}
      </section>
      {passados.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold tracking-[-0.02em]">Resultados recentes</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">{passados.map((t) => <Item key={t.id} t={t} />)}</ul>
        </section>
      )}
    </Shell>
  );
}
