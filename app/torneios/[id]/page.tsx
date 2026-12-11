import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cancelarInscricao, inscrever, salvarResultado } from "@/app/torneio-acoes";
import { Aviso, Campo, Shell, btn, card, input } from "@/components/conta-ui";
import { usuarioAtual } from "@/lib/auth";
import { sql } from "@/lib/db";
import { COLOCACOES, dataBR, hojeBR, nomeSerie, podeJogar } from "@/lib/validar";
import { FORMATOS, type Formato, type Jogo } from "@/lib/chave";
import { Chave } from "@/components/chave-ui";

type P = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> };
type T = { id: number; nome: string; data: string; series: string[]; regional: boolean; descricao: string; arena_id: number; arena: string; arena_slug: string; cidade: string; formato: Formato; pts_vitoria: number; pts_derrota: number; por_grupo: number; classificam: number };
type Dupla = { aluno_id: number; serie: string; colocacao: string | null; nome: string; arena: string; parceiro: string | null; parceiro_arena: string | null };

const buscar = async (id: string) => /^\d+$/.test(id) ? (await sql<T>(
  `select t.id, t.nome, to_char(t.data, 'YYYY-MM-DD') as data, t.series, t.regional, t.descricao, t.arena_id, a.nome as arena, a.slug as arena_slug, a.cidade,
     t.formato, t.pts_vitoria, t.pts_derrota, t.por_grupo, t.classificam
   from torneios t join usuarios a on a.id = t.arena_id where t.id = $1`, [Number(id)]))[0] : undefined;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const t = await buscar((await params).id);
  return { title: t ? `${t.nome} · ${t.arena}` : "Torneio não encontrado" };
}

const ORDEM = ["campeao", "vice", "semi", "participou"];
const pos = (c: string | null) => (c ? ORDEM.indexOf(c) : 9);

export default async function Torneio({ params, searchParams }: P) {
  const t = await buscar((await params).id);
  if (!t) notFound();
  const q = await searchParams;
  const u = await usuarioAtual().catch(() => null);
  const aberto = t.data >= hojeBR(), jogado = t.data <= hojeBR();
  // one row per pair: the row whose partner is absent or has a larger id
  const duplas = await sql<Dupla>(
    `select i.aluno_id, i.serie, i.colocacao, a.nome, coalesce(ar.nome, '') as arena, p.nome as parceiro, par.nome as parceiro_arena
     from inscricoes i join usuarios a on a.id = i.aluno_id left join usuarios ar on ar.id = a.arena_id
     left join usuarios p on p.id = i.parceiro_id left join usuarios par on par.id = p.arena_id
     where i.torneio_id = $1 and (i.parceiro_id is null or i.aluno_id < i.parceiro_id) order by i.criado`, [t.id]);
  const minha = u?.papel === "aluno" ? (await sql<{ serie: string; parceiro: string | null }>(
    "select i.serie, p.nome as parceiro from inscricoes i left join usuarios p on p.id = i.parceiro_id where i.torneio_id = $1 and i.aluno_id = $2", [t.id, u.id]))[0] : undefined;
  const minhaSerie = u?.papel === "aluno" ? ((await sql<{ serie: string }>("select serie from fichas where aluno_id = $1", [u.id]))[0]?.serie ?? "Iniciante") : "";
  const organizador = u?.id === t.arena_id;
  const jogos = await sql<Jogo & { serie: string }>("select id, serie, fase, grupo, rodada, pos, a, b, ga, gb, vencedor from jogos where torneio_id = $1 order by grupo, rodada, pos", [t.id]);
  const primeiro = (n: string | null) => n?.split(" ")[0] ?? "";
  const nomes = new Map(duplas.map((d) => [d.aluno_id, d.parceiro ? `${primeiro(d.nome)} e ${primeiro(d.parceiro)}` : `${primeiro(d.nome)} (sem dupla)`]));
  const sorteadas = new Set(jogos.map((j) => j.serie));
  const categorias = t.series.filter((s) => podeJogar(minhaSerie, s));

  return (
    <Shell largura="max-w-[900px]">
      <Link href="/torneios" className="text-sm text-white/55 hover:text-white">← Torneios</Link>
      <p className="mt-4 text-sm text-[#ffb070]">{dataBR(t.data)} · {t.regional ? "Regional, aberto a todas as arenas cadastradas" : `Interno, só alunos da ${t.arena}`}</p>
      <h1 className="mt-2 text-[clamp(36px,6vw,56px)] leading-[1] font-semibold tracking-[-0.035em]">{t.nome}</h1>
      <p className="mt-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-sm text-white/80">{FORMATOS[t.formato][0]}{t.formato !== "mata" ? ` · vitória ${t.pts_vitoria} pts, derrota ${t.pts_derrota}` : ""}</p>
      <p className="mt-3 text-white/60">Organização: <a href={`/arena/${t.arena_slug}`} className="underline">{t.arena}</a>{t.cidade ? ` · ${t.cidade}` : ""} · Categorias: {t.series.map(nomeSerie).join(", ")}</p>
      {t.descricao && <p className={`${card} mt-6 whitespace-pre-line text-white/75`}>{t.descricao}</p>}

      <div className="sticky top-3 z-20 mt-6"><Aviso erro={q.erro} ok={q.ok} /></div>
      <section id="inscricao" className="mt-4 scroll-mt-24">
        {aberto && !organizador && (
          minha ? (
            <div className={`${card} mt-4 flex flex-wrap items-center justify-between gap-4`}>
              <p>Você está inscrito na <b>{nomeSerie(minha.serie)}</b>{minha.parceiro ? <> com <b>{minha.parceiro}</b></> : ", esperando a organização formar sua dupla"}.</p>
              <form action={cancelarInscricao}><input type="hidden" name="torneio_id" value={t.id} /><button className="text-sm text-white/55 hover:text-red-300">Cancelar inscrição</button></form>
            </div>
          ) : u?.papel === "aluno" ? (
            <form action={inscrever} className={`${card} mt-4 grid gap-5`}>
              <h2 className="text-xl font-semibold">Inscrever minha dupla</h2>
              <input type="hidden" name="torneio_id" value={t.id} />
              <div className="grid gap-5 sm:grid-cols-[220px_1fr]">
                <Campo label="Categoria" dica={`Sua ficha: ${nomeSerie(minhaSerie)}.`}>
                  <select name="serie" required className={input} defaultValue={categorias.at(-1)}>
                    {t.series.map((s) => <option key={s} value={s} disabled={!categorias.includes(s)}>{nomeSerie(s)}</option>)}
                  </select>
                </Campo>
                <Campo label="E-mail da sua dupla" dica="A dupla precisa ter conta de aluno numa arena cadastrada. Deixe em branco para a organização formar a dupla.">
                  <input name="parceiro" type="email" maxLength={254} placeholder="dupla@email.com" className={input} />
                </Campo>
              </div>
              <div><button className={btn} disabled={!categorias.length}>Inscrever</button></div>
            </form>
          ) : !u ? (
            <p className={`${card} mt-4 text-white/70`}><a href={`/entrar?voltar=/torneios/${t.id}`} className="font-semibold text-[#ffb070] underline">Entre</a> ou <a href="/cadastro" className="font-semibold text-[#ffb070] underline">crie sua conta de aluno</a> para se inscrever.</p>
          ) : null
        )}
        {!aberto && <p className="mt-4 text-white/55">Esse torneio já aconteceu.</p>}
        {organizador && duplas.length > 0 && <p className="mt-4 text-white/70">Sorteie a chave de cada categoria abaixo e lance os placares: a classificação, o mata-mata e os pontos do ranking saem sozinhos.</p>}
      </section>

      <section id="chave" className="mt-10 scroll-mt-24">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Chaveamento</h2>
        {t.series.map((s) => (
          <Chave key={s} t={t} serie={s} jogos={jogos.filter((j) => j.serie === s)} nomes={nomes} duplas={duplas.filter((d) => d.serie === s).length} organizador={organizador} />
        ))}
      </section>

      <section id="inscritos" className="mt-10 scroll-mt-24">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Duplas inscritas</h2>
        {!duplas.length && <p className="mt-3 text-white/55">Ninguém inscrito ainda.</p>}
        {t.series.map((s) => {
          const lista = duplas.filter((d) => d.serie === s).sort((a, b) => pos(a.colocacao) - pos(b.colocacao));
          if (!lista.length) return null;
          return (
            <div key={s} className="mt-6">
              <h3 className="text-sm font-semibold tracking-wide text-[#ffb070] uppercase">{nomeSerie(s)} · {lista.length}</h3>
              <ul className="mt-3 divide-y divide-white/10 rounded-2xl border border-white/10">
                {lista.map((d) => (
                  <li key={d.aluno_id} className="flex flex-wrap items-center gap-3 px-4 py-3" data-dupla={d.nome}>
                    <span className="mr-auto">
                      <b className="font-medium">{d.nome}{d.parceiro ? ` e ${d.parceiro}` : ""}</b>
                      <span className="block text-sm text-white/45">{[...new Set([d.arena, d.parceiro_arena].filter(Boolean))].join(" e ")}{d.parceiro ? "" : " · procurando dupla"}</span>
                    </span>
                    {d.colocacao && <span className="rounded-full bg-[#ff6b2c]/15 px-3 py-1 text-sm text-[#ffb070]">{COLOCACOES[d.colocacao as keyof typeof COLOCACOES][0]}</span>}
                    {organizador && jogado && !sorteadas.has(s) && (
                      <form action={salvarResultado} className="flex gap-2">
                        <input type="hidden" name="torneio_id" value={t.id} /><input type="hidden" name="aluno_id" value={d.aluno_id} />
                        <select name="colocacao" defaultValue={d.colocacao ?? ""} aria-label={`Colocação de ${d.nome}`} className={`${input} h-10 w-auto text-sm`}>
                          <option value="">Sem resultado</option>
                          {Object.entries(COLOCACOES).map(([k, [nome, pts]]) => <option key={k} value={k}>{nome} · {pts} pts</option>)}
                        </select>
                        <button className="h-10 rounded-full bg-white/10 px-4 text-sm font-semibold hover:bg-white/15">Salvar</button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>
    </Shell>
  );
}
