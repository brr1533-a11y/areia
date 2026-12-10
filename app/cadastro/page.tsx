import type { Metadata } from "next";
import { cadastrar } from "@/app/acoes";
import { Aviso, Campo, Shell, btn, card, input } from "@/components/conta-ui";
import { sql } from "@/lib/db";

export const metadata: Metadata = { title: "Criar conta · Areia Pro" };

const PAPEIS = [
  ["arena", "Arena", "Tenho uma arena e quero trazer meus professores"],
  ["professor", "Professor", "Dou aulas em uma ou mais arenas"],
  ["aluno", "Aluno", "Quero marcar aulas e jogar torneios"],
] as const;

export default async function Cadastro({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const papel = q.convite ? "professor" : q.papel ?? "aluno";
  const arenas = await sql<{ id: number; nome: string; cidade: string }>("select id, nome, cidade from usuarios where papel = 'arena' and email not like '%@demo.areiapro' order by nome");
  const conviteDe = q.convite ? (await sql<{ nome: string }>("select u.nome from convites c join usuarios u on u.id = c.arena_id where c.token = $1", [q.convite]))[0]?.nome : undefined;
  return (
    <Shell>
      <h1 className="text-4xl font-semibold tracking-[-0.03em]">Criar conta</h1>
      <p className="mt-2 text-white/60">{conviteDe ? `Você foi convidado pela ${conviteDe}. Crie sua conta de professor para entrar na arena.` : "Leva menos de um minuto."}</p>
      <form action={cadastrar} className={`${card} mt-8 grid gap-5`}>
        <Aviso erro={q.erro} />
        {q.convite && <input type="hidden" name="convite" value={q.convite} />}
        <fieldset className="grid gap-2">
          <legend className="mb-1.5 text-sm font-medium text-white/80">Eu sou</legend>
          {PAPEIS.filter(([v]) => !q.convite || v === "professor").map(([v, t, d]) => (
            <label key={v} className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/12 p-3.5 has-[:checked]:border-[#ff8a50] has-[:checked]:bg-[#ff6b2c]/10">
              <input type="radio" name="papel" value={v} defaultChecked={papel === v} required className="mt-1 size-4 accent-[#ff6b2c]" />
              <span><b className="block font-semibold">{t}</b><span className="text-sm text-white/55">{d}</span></span>
            </label>
          ))}
        </fieldset>
        <Campo label="Nome" dica="Arenas usam o nome da arena. Esse nome aparece na sua página pública."><input name="nome" required minLength={2} maxLength={80} autoComplete="name" defaultValue={q.nome} className={input} /></Campo>
        <Campo label="E-mail"><input name="email" type="email" required autoComplete="email" defaultValue={q.email} className={input} /></Campo>
        <Campo label="Senha" dica="Pelo menos 8 caracteres."><input name="senha" type="password" required minLength={8} autoComplete="new-password" className={input} /></Campo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo label="Cidade"><input name="cidade" maxLength={60} autoComplete="address-level2" defaultValue={q.cidade} className={input} /></Campo>
          <Campo label="WhatsApp" dica="Opcional, com DDD."><input name="whatsapp" type="tel" inputMode="tel" placeholder="(11) 98765-4321" className={input} /></Campo>
        </div>
        {!q.convite && arenas.length > 0 && (
          <Campo label="Sua arena (só para alunos)" dica="Só alunos de arenas cadastradas entram nos torneios.">
            <select name="arena_id" defaultValue="" className={input}>
              <option value="">Ainda não tenho arena</option>
              {arenas.map((a) => <option key={a.id} value={a.id}>{a.nome}{a.cidade ? ` · ${a.cidade}` : ""}</option>)}
            </select>
          </Campo>
        )}
        <button className={btn}>Criar conta</button>
      </form>
      <p className="mt-6 text-center text-white/60">Já tem conta? <a href={q.convite ? `/entrar?voltar=/convite/${encodeURIComponent(q.convite)}` : "/entrar"} className="font-semibold text-[#ffb070] hover:underline">Entrar</a></p>
    </Shell>
  );
}
