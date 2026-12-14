import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { reservar } from "@/app/agenda-acoes";
import { Aviso, Shell, btn, card, whatsLink } from "@/components/conta-ui";
import { buscarPorSlug } from "@/lib/auth";
import { sql } from "@/lib/db";
import { diaBR, horaBR } from "@/lib/validar";

type P = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };
const TIPO: Record<string, string> = { particular: "Particular", grupo: "Turma", experimental: "Aula experimental" };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await buscarPorSlug("professor", (await params).slug);
  return { title: p ? `${p.nome} · Professor de beach tennis` : "Professor não encontrado", description: p?.bio.slice(0, 160) };
}

export default async function Professor({ params, searchParams }: P) {
  const q = await searchParams;
  const p = await buscarPorSlug("professor", (await params).slug);
  if (!p) notFound();
  const arenas = await sql<{ nome: string; slug: string; cidade: string }>("select u.nome, u.slug, u.cidade from vinculos v join usuarios u on u.id = v.arena_id where v.professor_id = $1 order by u.nome", [p.id]);
  const livres = await sql<{ id: number; inicio: Date; duracao: number; tipo: string; arena: string; livres: number }>(
    `select h.id, h.inicio, h.duracao, h.tipo, a.nome as arena,
       h.vagas - (select count(*)::int from reservas r where r.horario_id = h.id and r.status in ('pendente', 'confirmada')) as livres
     from horarios h join usuarios a on a.id = h.arena_id
     where h.professor_id = $1 and h.inicio > now() and h.inicio < now() + interval '14 days' order by h.inicio limit 60`, [p.id]);
  const abertos = livres.filter((h) => h.livres > 0);
  const voltar = `/professor/${p.slug}`;
  return (
    <Shell largura="max-w-[860px]">
      <p className="text-sm tracking-wide text-[#8a5a3a]/75">Professor de beach tennis{p.cidade ? ` · ${p.cidade}` : ""}</p>
      <h1 className="mt-2 text-[clamp(40px,6vw,64px)] leading-[1] font-semibold tracking-[-0.035em]">{p.nome}</h1>
      {p.whatsapp && <a href={whatsLink(p.whatsapp, `Olá ${p.nome.split(" ")[0]}! Vi seu perfil na Areia Pro e quero marcar uma aula.`)} className={`${btn} mt-8`}>Marcar aula pelo WhatsApp</a>}
      <section id="horarios" className="mt-10 scroll-mt-24">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Horários livres</h2>
        <div className="mt-4"><Aviso erro={q.erro} ok={q.ok} /></div>
        {abertos.length ? (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {abertos.map((h) => (
              <li key={h.id} className={`${card} flex items-center justify-between gap-3 !p-5`}>
                <div>
                  <p className="font-semibold">{diaBR(h.inicio)} · {horaBR(h.inicio)}</p>
                  <p className="text-sm text-white/50">{TIPO[h.tipo]} · {h.duracao} min · {h.arena}{h.tipo === "grupo" ? ` · ${h.livres} vaga${h.livres > 1 ? "s" : ""}` : ""}</p>
                  {p.whatsapp && <a href={whatsLink(p.whatsapp, `Olá ${p.nome.split(" ")[0]}! Quero marcar a aula de ${diaBR(h.inicio)} às ${horaBR(h.inicio)} na ${h.arena}.`)} className="text-sm text-white/60 underline hover:text-white">ou pelo WhatsApp</a>}
                </div>
                <form action={reservar}>
                  <input type="hidden" name="horario_id" value={h.id} /><input type="hidden" name="voltar" value={voltar} />
                  <button className="h-10 rounded-full bg-[#ff6b2c] px-5 text-sm font-semibold text-[#fff] hover:bg-[#ff7d45]">Marcar</button>
                </form>
              </li>
            ))}
          </ul>
        ) : <p className="mt-3 text-white/55">Sem horários livres nos próximos 14 dias.{p.whatsapp ? " Chame no WhatsApp para combinar." : ""}</p>}
      </section>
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
