import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { salvarFicha } from "@/app/torneio-acoes";
import { Aviso, Campo, Shell, btn, btnGhost, card, input, whatsLink } from "@/components/conta-ui";
import { FICHA_SQL, type Ficha } from "@/components/ficha";
import { exigirUsuario } from "@/lib/auth";
import { sql } from "@/lib/db";
import { COLOCACOES, FUNDAMENTOS, SERIES, nomeSerie } from "@/lib/validar";

export const metadata: Metadata = { title: "Ficha do aluno · Areia Pro" };
type P = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> };
const NIVEL = ["—", "1 · começando", "2 · em evolução", "3 · regular", "4 · bom", "5 · excelente"];

export default async function FichaAluno({ params, searchParams }: P) {
  const id = Number((await params).id);
  const u = await exigirUsuario(`/alunos/${id}`);
  const q = await searchParams;
  if (u.papel !== "professor" || !Number.isInteger(id)) notFound();
  // only students of an arena this coach teaches at
  const [a] = await sql<{ id: number; nome: string; whatsapp: string; arena: string }>(
    "select a.id, a.nome, a.whatsapp, ar.nome as arena from usuarios a join vinculos v on v.arena_id = a.arena_id join usuarios ar on ar.id = a.arena_id where a.id = $1 and a.papel = 'aluno' and v.professor_id = $2", [id, u.id]);
  if (!a) notFound();
  const [f] = await sql<Ficha>(FICHA_SQL, [id]);
  const pontos = await sql<{ torneio: string; colocacao: string; serie: string }>(
    "select t.nome as torneio, i.colocacao, i.serie from inscricoes i join torneios t on t.id = i.torneio_id where i.aluno_id = $1 and i.colocacao is not null order by t.data desc limit 5", [id]);
  return (
    <Shell largura="max-w-[760px]">
      <Link href="/alunos" className="text-sm text-white/55 hover:text-white">← Alunos</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm tracking-wide text-[#e8d3a6]/75">{a.arena}</p>
          <h1 className="mt-1 text-4xl font-semibold tracking-[-0.03em]">{a.nome}</h1>
        </div>
        {a.whatsapp && <a href={whatsLink(a.whatsapp, `Oi ${a.nome.split(" ")[0]}! Atualizei sua ficha na Areia Pro.`)} className={btnGhost}>WhatsApp</a>}
      </div>
      <div className="mt-6"><Aviso erro={q.erro} ok={q.ok} /></div>
      <form action={salvarFicha} className={`${card} mt-6 grid gap-6`}>
        <input type="hidden" name="aluno_id" value={a.id} />
        <Campo label="Série" dica="O aluno joga torneios na série dele ou numa mais forte.">
          <select name="serie" defaultValue={f?.serie ?? "Iniciante"} className={`${input} max-w-[240px]`}>{SERIES.map((s) => <option key={s} value={s}>{nomeSerie(s)}</option>)}</select>
        </Campo>
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 text-sm font-medium text-white/80">Fundamentos</legend>
          {FUNDAMENTOS.map(([k, nome]) => (
            <Campo key={k} label={nome}>
              <select name={k} defaultValue={f?.notas[k] ?? 0} className={input}>{NIVEL.map((n, i) => <option key={i} value={i}>{n}</option>)}</select>
            </Campo>
          ))}
        </fieldset>
        <Campo label="Pontos fortes"><textarea name="fortes" rows={3} maxLength={600} defaultValue={f?.fortes} className={`${input} h-auto py-3`} /></Campo>
        <Campo label="O que melhorar em quadra" dica="O aluno lê isso na conta dele. Seja direto e prático."><textarea name="melhorar" rows={4} maxLength={600} defaultValue={f?.melhorar} className={`${input} h-auto py-3`} /></Campo>
        <Campo label="Plano de treino"><textarea name="treino" rows={3} maxLength={600} defaultValue={f?.treino} className={`${input} h-auto py-3`} placeholder="Ex.: 2x por semana, 20 min de saque no fim da aula" /></Campo>
        <div><button className={btn}>Salvar ficha</button></div>
      </form>
      {pontos.length > 0 && (
        <section className={`${card} mt-6`}>
          <h2 className="text-xl font-semibold">Últimos torneios</h2>
          <ul className="mt-3 grid gap-1 text-white/70">{pontos.map((p, i) => <li key={i}>{p.torneio} · {nomeSerie(p.serie)} · <b className="text-white">{COLOCACOES[p.colocacao as keyof typeof COLOCACOES][0]}</b></li>)}</ul>
        </section>
      )}
    </Shell>
  );
}
