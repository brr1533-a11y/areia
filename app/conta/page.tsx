import Link from "next/link";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { gerarConvite, removerProfessor, salvarPerfil, sair } from "@/app/acoes";
import { Aviso, Campo, Shell, btn, btnGhost, card, input, whatsBonito } from "@/components/conta-ui";
import { PAPEL_NOME, exigirUsuario } from "@/lib/auth";
import { sql } from "@/lib/db";
import { cancelarReserva } from "@/app/agenda-acoes";
import { FICHA_SQL, FichaVista, type Ficha } from "@/components/ficha";
import { diaBR, horaBR } from "@/lib/validar";

export const metadata: Metadata = { title: "Minha conta · Areia Pro" };
type Item = { id: number; nome: string; slug: string; cidade: string };

export default async function Conta({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const u = await exigirUsuario();
  const q = await searchParams;
  const h = await headers();
  const origem = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const publica = u.papel === "aluno" ? null : `/${u.papel}/${u.slug}`;
  const professores = u.papel === "arena" ? await sql<Item>("select u.id, u.nome, u.slug, u.cidade from vinculos v join usuarios u on u.id = v.professor_id where v.arena_id = $1 order by u.nome", [u.id]) : [];
  const minhasArenas = u.papel === "professor" ? await sql<Item>("select u.id, u.nome, u.slug, u.cidade from vinculos v join usuarios u on u.id = v.arena_id where v.professor_id = $1 order by u.nome", [u.id]) : [];
  const aulas = u.papel === "aluno" ? await sql<{ id: number; status: string; inicio: Date; duracao: number; arena: string; professor: string; prof_slug: string }>(
    `select r.id, r.status, h.inicio, h.duracao, a.nome as arena, p.nome as professor, p.slug as prof_slug
     from reservas r join horarios h on h.id = r.horario_id join usuarios a on a.id = h.arena_id join usuarios p on p.id = h.professor_id
     where r.aluno_id = $1 and h.inicio > now() - interval '3 hours' and r.status in ('pendente', 'confirmada', 'recusada') order by h.inicio limit 50`, [u.id]) : [];
  const [ficha] = u.papel === "aluno" ? await sql<Ficha>(FICHA_SQL, [u.id]) : [];
  const arenas = u.papel === "aluno" ? await sql<Item>("select id, nome, slug, cidade from usuarios where papel = 'arena' and (email not like '%@demo.areiapro' or id = $1) order by nome", [u.arena_id]) : [];
  const chip = "inline-flex h-10 items-center rounded-full border border-white/15 px-4 text-sm font-semibold text-white transition hover:bg-white/10";
  return (
    <Shell largura="max-w-[760px]">
      <div className="grid gap-5">
        <div>
          <span className="inline-block rounded-full bg-[#ff6b2c]/15 px-3 py-1 text-sm font-semibold text-[#b9440c]">{PAPEL_NOME[u.papel]}</span>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em]">Olá, {u.papel === "arena" ? u.nome : u.nome.split(" ")[0]}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {publica && <a href={publica} className={chip}>Ver minha página</a>}
          <a href="/painel" className={chip}>Painel</a>
          {u.papel === "professor" && <><a href="/painel#agenda" className={chip}>Agenda</a><Link href="/alunos" className={chip}>Alunos</Link></>}
          {u.papel === "arena" && <Link href="/torneios#novo" className={chip}>Torneios</Link>}
          {u.papel === "aluno" && <Link href="/torneios" className={chip}>Torneios</Link>}
          <form action={sair}><button className={`${chip} text-white/60`}>Sair</button></form>
        </div>
      </div>
      <div className="mt-6"><Aviso erro={q.erro} ok={q.ok} /></div>

      {u.papel === "aluno" && (
        <section id="aulas" className={`${card} mt-6 scroll-mt-24`}>
          <h2 className="text-xl font-semibold">Minhas aulas</h2>
          {aulas.length ? (
            <ul className="mt-4 divide-y divide-white/10">
              {aulas.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="mr-auto">
                    <b className="font-medium">{diaBR(a.inicio)} · {horaBR(a.inicio)}</b>
                    <span className="block text-sm text-white/50">com <a href={`/professor/${a.prof_slug}`} className="underline">{a.professor}</a> · {a.arena} · {a.duracao} min</span>
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs ${a.status === "confirmada" ? "bg-emerald-500/15 text-emerald-700" : a.status === "pendente" ? "bg-amber-400/15 text-amber-700" : "bg-red-500/15 text-red-700"}`}>{a.status === "confirmada" ? "Confirmada" : a.status === "pendente" ? "Esperando o professor" : "Recusada"}</span>
                  {a.status !== "recusada" && <form action={cancelarReserva}><input type="hidden" name="reserva_id" value={a.id} /><button className="text-sm text-white/55 hover:text-red-700">Cancelar</button></form>}
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-white/55">Nenhuma aula marcada. Abra a página de um professor da sua arena e escolha um horário livre.</p>}
        </section>
      )}

      {u.papel === "aluno" && (
        <section id="ficha" className={`${card} mt-6 scroll-mt-24`}>
          <h2 className="mb-4 text-xl font-semibold">Minha ficha</h2>
          {ficha ? <FichaVista f={ficha} /> : <p className="text-white/55">{u.arena_id ? "Seu professor ainda não preencheu sua ficha. Ela mostra sua série e o que treinar para evoluir." : "Escolha sua arena abaixo. Depois os professores dela preenchem sua ficha e sua série."}</p>}
        </section>
      )}

      <form action={salvarPerfil} className={`${card} mt-6 grid gap-5`}>
        <h2 className="text-xl font-semibold">Perfil</h2>
        <Campo label={u.papel === "arena" ? "Nome da arena" : "Nome"}><input name="nome" required minLength={2} maxLength={80} defaultValue={u.nome} className={input} /></Campo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo label="Cidade"><input name="cidade" maxLength={60} defaultValue={u.cidade} className={input} /></Campo>
          <Campo label="WhatsApp" dica={u.papel === "aluno" ? "Seus professores usam para falar com você." : "Aparece como botão na sua página."}><input name="whatsapp" type="tel" inputMode="tel" placeholder="(11) 98765-4321" defaultValue={whatsBonito(u.whatsapp)} className={input} /></Campo>
        </div>
        {u.papel === "arena" && <Campo label="Número de quadras"><input name="quadras" type="number" min={1} max={50} defaultValue={u.quadras ?? 1} className={`${input} max-w-[160px]`} /></Campo>}
        {u.papel === "aluno" && (
          <Campo label="Minha arena" dica="Só alunos de arenas cadastradas entram nos torneios.">
            <select name="arena_id" defaultValue={u.arena_id ?? ""} className={input}>
              <option value="">Ainda não tenho arena</option>
              {arenas.map((a) => <option key={a.id} value={a.id}>{a.nome}{a.cidade ? ` · ${a.cidade}` : ""}</option>)}
            </select>
          </Campo>
        )}
        {u.papel !== "aluno" && (
          <Campo label={u.papel === "arena" ? "Sobre a arena" : "Sobre você"} dica={u.papel === "arena" ? "Estrutura, horários, o que a arena oferece." : "Experiência, níveis que atende, horários."}>
            <textarea name="bio" rows={5} maxLength={800} defaultValue={u.bio} className={`${input} h-auto py-3`} />
          </Campo>
        )}
        <div><button className={btn}>Salvar perfil</button></div>
      </form>

      {u.papel === "arena" && (
        <section id="professores" className={`${card} mt-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Professores da arena</h2>
            <form action={gerarConvite}><button className={btnGhost}>Gerar link de convite</button></form>
          </div>
          {q.convite && (
            <div className="mt-5 grid gap-2 rounded-2xl bg-[#ff6b2c]/10 p-4">
              <p className="text-[15px]">Envie este link para o professor. Ao abrir, ele cria a conta ou entra e já fica ligado à arena.</p>
              <input readOnly value={`${origem}/convite/${q.convite}`} aria-label="Link de convite" className={`${input} font-mono text-sm`} />
            </div>
          )}
          {professores.length ? (
            <ul className="mt-5 divide-y divide-white/10">
              {professores.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                  <a href={`/professor/${p.slug}`} className="font-medium hover:underline">{p.nome}<span className="ml-2 text-sm text-white/45">{p.cidade}</span></a>
                  <form action={removerProfessor}><input type="hidden" name="professor_id" value={p.id} /><button className="text-sm text-white/55 hover:text-red-700">Remover</button></form>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 text-white/55">Nenhum professor ainda. Gere um link de convite e mande pelo WhatsApp.</p>}
        </section>
      )}

      {u.papel === "professor" && (
        <section className={`${card} mt-6`}>
          <h2 className="text-xl font-semibold">Minhas arenas</h2>
          {minhasArenas.length ? (
            <ul className="mt-4 grid gap-2">{minhasArenas.map((a) => <li key={a.id}><a href={`/arena/${a.slug}`} className="font-medium hover:underline">{a.nome}</a> <span className="text-sm text-white/45">{a.cidade}</span></li>)}</ul>
          ) : <p className="mt-3 text-white/55">Você ainda não está em nenhuma arena. Peça para a arena gerar um link de convite para você.</p>}
        </section>
      )}
    </Shell>
  );
}
