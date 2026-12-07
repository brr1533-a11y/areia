import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell, btn, card, whatsLink } from "@/components/conta-ui";
import { buscarPorSlug } from "@/lib/auth";
import { sql } from "@/lib/db";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await buscarPorSlug("professor", (await params).slug);
  return { title: p ? `${p.nome} · Professor de beach tennis` : "Professor não encontrado", description: p?.bio.slice(0, 160) };
}

export default async function Professor({ params }: P) {
  const p = await buscarPorSlug("professor", (await params).slug);
  if (!p) notFound();
  const arenas = await sql<{ nome: string; slug: string; cidade: string }>("select u.nome, u.slug, u.cidade from vinculos v join usuarios u on u.id = v.arena_id where v.professor_id = $1 order by u.nome", [p.id]);
  return (
    <Shell largura="max-w-[860px]">
      <p className="text-sm text-white/55">Professor de beach tennis{p.cidade ? ` · ${p.cidade}` : ""}</p>
      <h1 className="mt-2 text-[clamp(40px,6vw,64px)] leading-[1] font-semibold tracking-[-0.035em]">{p.nome}</h1>
      {p.whatsapp && <a href={whatsLink(p.whatsapp, `Olá ${p.nome.split(" ")[0]}! Vi seu perfil na Areia Pro e quero marcar uma aula.`)} className={`${btn} mt-8`}>Marcar aula pelo WhatsApp</a>}
      {p.bio && <section className={`${card} mt-10`}><h2 className="text-xl font-semibold">Sobre</h2><p className="mt-3 whitespace-pre-line text-white/70">{p.bio}</p></section>}
      <section className="mt-10">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Dá aula em</h2>
        {arenas.length ? (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {arenas.map((a) => <li key={a.slug}><a href={`/arena/${a.slug}`} className={`${card} block !p-5 hover:bg-white/[0.07]`}><b className="font-semibold">{a.nome}</b><span className="block text-sm text-white/50">{a.cidade}</span></a></li>)}
          </ul>
        ) : <p className="mt-3 text-white/55">Ainda sem arena vinculada.</p>}
      </section>
    </Shell>
  );
}
