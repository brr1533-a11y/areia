import type { Metadata } from "next";
import { Aviso, Shell, btnGhost, card } from "@/components/conta-ui";
import { exigirUsuario } from "@/lib/auth";
import { sql } from "@/lib/db";
import { SERIES, nomeSerie } from "@/lib/validar";

export const metadata: Metadata = { title: "Alunos · Areia Pro" };

export default async function Alunos({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const u = await exigirUsuario("/alunos");
  const q = await searchParams;
  if (u.papel !== "professor") {
    return <Shell><h1 className="text-3xl font-semibold">Alunos</h1><p className="mt-3 text-white/60">As fichas dos alunos são feitas pelos professores. <a href="/conta" className="underline">Voltar para a conta</a></p></Shell>;
  }
  const alunos = await sql<{ id: number; nome: string; arena: string; serie: string | null; atualizado: Date | null }>(
    `select a.id, a.nome, ar.nome as arena, f.serie, f.atualizado from vinculos v
     join usuarios a on a.arena_id = v.arena_id and a.papel = 'aluno' join usuarios ar on ar.id = v.arena_id
     left join fichas f on f.aluno_id = a.id where v.professor_id = $1 order by a.nome`, [u.id]);
  const porSerie = SERIES.map((s) => [s, alunos.filter((a) => (a.serie ?? "Iniciante") === s)] as const).filter(([, l]) => l.length);
  return (
    <Shell largura="max-w-[900px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm tracking-wide text-[#8a5a3a]/75">{alunos.length} aluno{alunos.length === 1 ? "" : "s"} nas suas arenas</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.03em]">Alunos e séries</h1>
          <p className="mt-2 text-white/60">Toque num aluno para editar a ficha: série, fundamentos, pontos fortes e o que treinar.</p>
        </div>
        <div className="flex flex-wrap gap-2"><a href="/painel#agenda" className={btnGhost}>Agenda</a><a href="/ranking" className={btnGhost}>Ranking</a></div>
      </div>
      <div className="mt-6"><Aviso erro={q.erro} ok={q.ok} /></div>
      {!alunos.length && <p className={`${card} mt-6 text-white/60`}>Nenhum aluno ainda. Os alunos aparecem aqui quando escolhem uma das suas arenas na conta deles.</p>}
      {porSerie.map(([s, lista]) => (
        <section key={s} className="mt-8">
          <h2 className="text-sm font-semibold tracking-wide text-[#b9440c] uppercase">{nomeSerie(s)} · {lista.length}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {lista.map((a) => (
              <li key={a.id}>
                <a href={`/alunos/${a.id}`} className={`${card} flex items-center gap-3 !p-5 hover:bg-white/[0.07]`}>
                  <span className="mr-auto min-w-0">
                    <b className="font-semibold">{a.nome}</b>
                    <span className="block text-sm text-white/50">{a.arena} · {a.atualizado ? `ficha de ${a.atualizado.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}` : "sem ficha ainda"}</span>
                  </span>
                  <span className="flex-none rounded-full bg-[#ff6b2c] px-3.5 py-1.5 text-sm font-semibold text-[#fff]">{a.atualizado ? "Editar ficha" : "Criar ficha"}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Shell>
  );
}
