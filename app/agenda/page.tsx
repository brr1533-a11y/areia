import type { Metadata } from "next";
import { adicionarAvulso, criarHorarios, decidirReserva, excluirHorario } from "@/app/agenda-acoes";
import { Aviso, Campo, Shell, btn, btnGhost, card, input, whatsLink } from "@/components/conta-ui";
import { exigirUsuario } from "@/lib/auth";
import { sql } from "@/lib/db";
import { diaBR, hojeBR, horaBR } from "@/lib/validar";

export const metadata: Metadata = { title: "Agenda · Areia Pro" };

type Horario = { id: number; inicio: Date; duracao: number; quadra: number; tipo: string; vagas: number; arena: string };
type Reserva = { id: number; horario_id: number; status: string; origem: string; nome: string; whatsapp: string };
const TIPO: Record<string, string> = { particular: "Particular", grupo: "Turma", experimental: "Experimental" };
const STATUS: Record<string, string> = { pendente: "Aguardando você", confirmada: "Confirmada" };

export default async function Agenda({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const u = await exigirUsuario("/agenda");
  const q = await searchParams;
  if (u.papel !== "professor") {
    return <Shell><h1 className="text-3xl font-semibold">Agenda</h1><p className="mt-3 text-white/60">A agenda de aulas é para contas de professor. <a href="/conta" className="underline">Voltar para a conta</a></p></Shell>;
  }
  const arenas = await sql<{ id: number; nome: string; quadras: number | null }>("select a.id, a.nome, a.quadras from vinculos v join usuarios a on a.id = v.arena_id where v.professor_id = $1 order by a.nome", [u.id]);
  const horarios = await sql<Horario>("select h.id, h.inicio, h.duracao, h.quadra, h.tipo, h.vagas, a.nome as arena from horarios h join usuarios a on a.id = h.arena_id where h.professor_id = $1 and h.inicio > now() - interval '3 hours' order by h.inicio limit 200", [u.id]);
  const reservas = horarios.length ? await sql<Reserva>(
    `select r.id, r.horario_id, r.status, r.origem, coalesce(al.nome, r.nome_avulso) as nome, coalesce(al.whatsapp, '') as whatsapp
     from reservas r left join usuarios al on al.id = r.aluno_id
     where r.horario_id = any($1) and r.status in ('pendente', 'confirmada') order by r.criado`, [horarios.map((h) => h.id)]) : [];
  const pendentes = reservas.filter((r) => r.status === "pendente").length;
  const dias = Map.groupBy(horarios, (h) => diaBR(h.inicio));
  const maxQuadras = Math.max(1, ...arenas.map((a) => a.quadras ?? 1));

  return (
    <Shell largura="max-w-[900px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm tracking-wide text-[#e8d3a6]/75">{pendentes ? `${pendentes} pedido${pendentes > 1 ? "s" : ""} esperando sua resposta` : "Nenhum pedido pendente"}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.03em]">Minha agenda</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/professor/${u.slug}#horarios`} className={btnGhost}>Ver como o aluno vê</a>
          <a href="/conta" className={btnGhost}>Conta</a>
        </div>
      </div>
      <div className="mt-6"><Aviso erro={q.erro} ok={q.ok} /></div>

      {arenas.length ? (
        <form action={criarHorarios} className={`${card} mt-6 grid gap-5`}>
          <h2 className="text-xl font-semibold">Abrir horário</h2>
          <div className="grid gap-5 sm:grid-cols-3">
            <Campo label="Arena">
              <select name="arena_id" className={input} defaultValue={arenas[0].id}>{arenas.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}</select>
            </Campo>
            <Campo label="Dia"><input name="data" type="date" required min={hojeBR()} defaultValue={hojeBR()} className={input} /></Campo>
            <Campo label="Hora"><input name="hora" type="time" required step={900} defaultValue="18:00" className={input} /></Campo>
          </div>
          <div className="grid gap-5 sm:grid-cols-4">
            <Campo label="Tipo">
              <select name="tipo" className={input} defaultValue="particular">{Object.entries(TIPO).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
            </Campo>
            <Campo label="Vagas" dica="Só vale para turma."><input name="vagas" type="number" min={2} max={12} defaultValue={4} className={input} /></Campo>
            <Campo label="Duração">
              <select name="duracao" className={input} defaultValue="60"><option value="30">30 min</option><option value="60">1 hora</option><option value="90">1h30</option><option value="120">2 horas</option></select>
            </Campo>
            <Campo label="Quadra"><input name="quadra" type="number" min={1} max={maxQuadras} defaultValue={1} className={input} /></Campo>
          </div>
          <Campo label="Repetir" dica="Cria o mesmo horário nas próximas semanas.">
            <select name="repetir" className={`${input} max-w-[260px]`} defaultValue="1">
              <option value="1">Só esse dia</option>{[2, 4, 8].map((n) => <option key={n} value={n}>Por {n} semanas</option>)}
            </select>
          </Campo>
          <div><button className={btn}>Abrir horário</button></div>
        </form>
      ) : (
        <p className={`${card} mt-6 text-white/60`}>Você ainda não está em nenhuma arena. Peça para a arena gerar um link de convite. Depois disso você abre horários aqui.</p>
      )}

      <section className="mt-10">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Próximas aulas</h2>
        {!horarios.length && <p className="mt-3 text-white/55">Nenhum horário aberto ainda.</p>}
        {[...dias].map(([dia, lista]) => (
          <div key={dia} className="mt-6">
            <h3 className="text-sm font-semibold tracking-wide text-[#ffb070] uppercase">{dia}</h3>
            <ul className="mt-3 grid gap-3">
              {lista.map((h) => {
                const alunos = reservas.filter((r) => r.horario_id === h.id);
                const livres = h.vagas - alunos.length;
                return (
                  <li key={h.id} className={`${card} !p-5`} data-horario={h.id}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold">{horaBR(h.inicio)} · {TIPO[h.tipo]} <span className="font-normal text-white/50">{h.duracao} min</span></p>
                        <p className="text-sm text-white/50">{h.arena} · quadra {h.quadra} · {livres > 0 ? `${livres} vaga${livres > 1 ? "s" : ""} livre${livres > 1 ? "s" : ""}` : "lotado"}</p>
                      </div>
                      <form action={excluirHorario}><input type="hidden" name="horario_id" value={h.id} /><button className="text-sm text-white/50 hover:text-red-300">Excluir horário</button></form>
                    </div>
                    {alunos.length > 0 && (
                      <ul className="mt-4 divide-y divide-white/10 border-t border-white/10">
                        {alunos.map((r) => (
                          <li key={r.id} className="flex flex-wrap items-center gap-3 py-3">
                            <span className="mr-auto">
                              <b className="font-medium">{r.nome}</b>
                              <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${r.status === "pendente" ? "bg-amber-400/15 text-amber-200" : "bg-emerald-500/15 text-emerald-200"}`}>{STATUS[r.status]}</span>
                              {r.origem === "whatsapp" && <span className="ml-2 text-xs text-white/45">via WhatsApp</span>}
                            </span>
                            {r.whatsapp && <a href={whatsLink(r.whatsapp, `Oi ${r.nome.split(" ")[0]}! Sobre a aula de ${diaBR(h.inicio)} às ${horaBR(h.inicio)}.`)} className="text-sm text-white/70 underline hover:text-white">WhatsApp</a>}
                            {r.status === "pendente" && (
                              <form action={decidirReserva}><input type="hidden" name="reserva_id" value={r.id} /><input type="hidden" name="status" value="confirmada" /><button className="rounded-full bg-emerald-500/90 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500">Confirmar</button></form>
                            )}
                            <form action={decidirReserva}><input type="hidden" name="reserva_id" value={r.id} /><input type="hidden" name="status" value="recusada" /><button className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/70 hover:text-red-300">{r.status === "pendente" ? "Recusar" : "Tirar da aula"}</button></form>
                          </li>
                        ))}
                      </ul>
                    )}
                    {livres > 0 && (
                      <form action={adicionarAvulso} className="mt-4 flex flex-wrap gap-2">
                        <input type="hidden" name="horario_id" value={h.id} />
                        <input name="nome" required minLength={2} maxLength={60} placeholder="Aluno que marcou pelo WhatsApp" aria-label="Nome do aluno" className={`${input} h-10 flex-1 basis-56 text-[15px]`} />
                        <button className="h-10 rounded-full bg-white/10 px-4 text-sm font-semibold hover:bg-white/15">Incluir</button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>
    </Shell>
  );
}
