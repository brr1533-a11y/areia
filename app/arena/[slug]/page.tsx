import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell, btn, card, whatsLink } from "@/components/conta-ui";
import { buscarPorSlug } from "@/lib/auth";
import { sql } from "@/lib/db";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const a = await buscarPorSlug("arena", (await params).slug);
  return { title: a ? `${a.nome} · Areia Pro` : "Arena não encontrada", description: a?.bio.slice(0, 160) };
}

export default async function Arena({ params }: P) {
  const a = await buscarPorSlug("arena", (await params).slug);
  if (!a) notFound();
  const profs = await sql<{ nome: string; slug: string; whatsapp: string }>("select u.nome, u.slug, u.whatsapp from vinculos v join usuarios u on u.id = v.professor_id where v.arena_id = $1 order by u.nome", [a.id]);
  const [{ n }] = await sql<{ n: number }>("select count(*)::int as n from usuarios where papel = 'aluno' and arena_id = $1", [a.id]);
  return (
    <Shell largura="max-w-[960px]">
      <p className="text-sm tracking-wide text-[#e8d3a6]/75">Arena de beach tennis{a.cidade ? ` · ${a.cidade}` : ""}</p>
      <h1 className="mt-2 text-[clamp(40px,6vw,64px)] leading-[1] font-semibold tracking-[-0.035em]">{a.nome}</h1>
      <dl className="mt-8 grid grid-cols-3 gap-3 sm:max-w-[520px]">
        {[["Quadras", a.quadras ?? 1], ["Professores", profs.length], ["Alunos", n]].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-white/[0.05] p-4"><dt className="text-sm text-white/55">{k}</dt><dd className="mt-1 text-3xl font-semibold tabular-nums">{v}</dd></div>
        ))}
      </dl>
      {a.whatsapp && <a href={whatsLink(a.whatsapp, `Olá! Vi a ${a.nome} na Areia Pro e quero saber sobre aulas.`)} className={`${btn} mt-8`}>Falar com a arena no WhatsApp</a>}
      {a.bio && <section className={`${card} mt-10`}><h2 className="text-xl font-semibold">Sobre a arena</h2><p className="mt-3 whitespace-pre-line text-white/70">{a.bio}</p></section>}
      <section className="mt-10">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Professores</h2>
        {profs.length ? (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {profs.map((p) => (
              <li key={p.slug} className={`${card} flex items-center justify-between gap-3 !p-5`}>
                <a href={`/professor/${p.slug}`} className="font-semibold hover:underline">{p.nome}</a>
                {p.whatsapp && <a href={whatsLink(p.whatsapp, `Olá ${p.nome.split(" ")[0]}! Quero marcar uma aula na ${a.nome}.`)} className="text-sm font-semibold text-[#ffb070] hover:underline">Marcar aula</a>}
              </li>
            ))}
          </ul>
        ) : <p className="mt-3 text-white/55">A arena ainda não cadastrou professores.</p>}
      </section>
      <p className="mt-10 flex flex-wrap gap-x-6 gap-y-2"><a href={`/ranking?arena=${a.slug}`} className="font-semibold text-[#ffb070] hover:underline">Ranking da arena</a><Link href="/torneios" className="font-semibold text-[#ffb070] hover:underline">Torneios</Link></p>
      <p className="mt-6 text-white/55">Treina aqui? <a href="/cadastro" className="font-semibold text-[#ffb070] hover:underline">Crie sua conta de aluno</a> e escolha a {a.nome}.</p>
    </Shell>
  );
}
