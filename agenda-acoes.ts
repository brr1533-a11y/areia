"use server";
import { redirect } from "next/navigation";
import { sql, tx } from "@/lib/db";
import { exigirUsuario } from "@/lib/auth";
import { inicioBR } from "@/lib/validar";

const txt = (f: FormData, k: string, max = 80) => String(f.get(k) ?? "").trim().slice(0, max);
const num = (f: FormData, k: string) => Math.trunc(Number(f.get(k)) || 0);
const ir = (rota: string, chave: "ok" | "erro", msg: string, hash = ""): never => {
  const [base, qs = ""] = rota.split("?");
  const p = new URLSearchParams(qs); p.set(chave, msg);
  redirect(`${base}?${p}${hash}`);
};
const voltarSeguro = (v: string, padrao: string) => (v.startsWith("/") && !v.startsWith("//") ? v : padrao);
const VAGAS = { particular: 1, experimental: 1, grupo: 0 } as const;

/** Locks the slot, checks a place is left, then runs insert. Returns false when the slot is full or gone. */
async function comVaga(horarioId: number, insert: (q: Parameters<Parameters<typeof tx>[0]>[0]) => Promise<unknown>) {
  return tx(async (q) => {
    const [h] = await q<{ vagas: number }>("select vagas from horarios where id = $1 and inicio > now() for update", [horarioId]);
    if (!h) return false;
    const [{ n }] = await q<{ n: number }>("select count(*)::int as n from reservas where horario_id = $1 and status in ('pendente', 'confirmada')", [horarioId]);
    if (n >= h.vagas) return false;
    await insert(q);
    return true;
  });
}

/* ------------------------------------------------------------ professor */
async function professor() {
  const u = await exigirUsuario("/agenda");
  if (u.papel !== "professor") ir("/conta", "erro", "A agenda é só para contas de professor.");
  return u;
}

export async function criarHorarios(f: FormData) {
  const u = await professor();
  const arenaId = num(f, "arena_id"), duracao = num(f, "duracao"), semanas = Math.min(8, Math.max(1, num(f, "repetir") || 1));
  const tipo = txt(f, "tipo") as keyof typeof VAGAS;
  const inicio = inicioBR(txt(f, "data"), txt(f, "hora"));
  const [arena] = await sql<{ quadras: number | null }>("select a.quadras from vinculos v join usuarios a on a.id = v.arena_id where v.arena_id = $1 and v.professor_id = $2", [arenaId, u.id]);
  if (!arena) ir("/agenda", "erro", "Escolha uma das suas arenas.");
  if (!(tipo in VAGAS)) ir("/agenda", "erro", "Escolha o tipo de aula.");
  if (!inicio || inicio.getTime() < Date.now()) ir("/agenda", "erro", "Escolha uma data e hora no futuro.");
  if (duracao < 15 || duracao > 240) ir("/agenda", "erro", "Duração inválida.");
  const quadra = Math.min(arena.quadras ?? 1, Math.max(1, num(f, "quadra") || 1));
  const vagas = VAGAS[tipo] || Math.min(12, Math.max(2, num(f, "vagas") || 4));
  for (let s = 0; s < semanas; s++) {
    await sql("insert into horarios (professor_id, arena_id, inicio, duracao, quadra, tipo, vagas) values ($1,$2,$3,$4,$5,$6,$7)",
      [u.id, arenaId, new Date(inicio!.getTime() + s * 7 * 864e5), duracao, quadra, tipo, vagas]);
  }
  ir("/agenda", "ok", semanas > 1 ? `${semanas} horários criados, um por semana.` : "Horário criado.");
}

export async function excluirHorario(f: FormData) {
  const u = await professor();
  await sql("delete from horarios where id = $1 and professor_id = $2", [num(f, "horario_id"), u.id]);
  ir("/agenda", "ok", "Horário excluído.");
}

export async function decidirReserva(f: FormData) {
  const u = await professor();
  const status = txt(f, "status");
  if (status !== "confirmada" && status !== "recusada") ir("/agenda", "erro", "Ação inválida.");
  await sql("update reservas r set status = $1 from horarios h where r.id = $2 and h.id = r.horario_id and h.professor_id = $3 and r.status in ('pendente', 'confirmada')", [status, num(f, "reserva_id"), u.id]);
  ir("/agenda", "ok", status === "confirmada" ? "Aula confirmada." : "Pedido recusado.");
}

export async function adicionarAvulso(f: FormData) {
  const u = await professor();
  const id = num(f, "horario_id"), nome = txt(f, "nome", 60);
  if (nome.length < 2) ir("/agenda", "erro", "Digite o nome do aluno.");
  const [dono] = await sql("select 1 from horarios where id = $1 and professor_id = $2", [id, u.id]);
  if (!dono) ir("/agenda", "erro", "Horário não encontrado.");
  const ok = await comVaga(id, (q) => q("insert into reservas (horario_id, nome_avulso, status, origem) values ($1, $2, 'confirmada', 'whatsapp')", [id, nome]));
  ir("/agenda", ok ? "ok" : "erro", ok ? `${nome} incluído na aula.` : "Esse horário já está lotado.");
}

/* ------------------------------------------------------------ aluno */
export async function reservar(f: FormData) {
  const voltar = voltarSeguro(txt(f, "voltar", 200), "/conta");
  const u = await exigirUsuario(voltar);
  if (u.papel !== "aluno") ir(voltar, "erro", "Só contas de aluno marcam aulas.", "#horarios");
  const id = num(f, "horario_id");
  const [ja] = await sql("select 1 from reservas where horario_id = $1 and aluno_id = $2 and status in ('pendente', 'confirmada')", [id, u.id]);
  if (ja) ir(voltar, "erro", "Você já pediu esse horário. Veja em Minhas aulas.", "#horarios");
  const ok = await comVaga(id, (q) => q(
    `insert into reservas (horario_id, aluno_id, status, origem) values ($1, $2, 'pendente', 'site')
     on conflict (horario_id, aluno_id) where aluno_id is not null do update set status = 'pendente', criado = now()
     where reservas.status in ('cancelada', 'recusada')`, [id, u.id]));
  ir(voltar, ok ? "ok" : "erro", ok ? "Pedido enviado. O professor confirma e a aula aparece em Minhas aulas." : "Esse horário acabou de lotar.", "#horarios");
}

export async function cancelarReserva(f: FormData) {
  const u = await exigirUsuario();
  await sql("update reservas r set status = 'cancelada' from horarios h where r.id = $1 and r.aluno_id = $2 and h.id = r.horario_id and h.inicio > now()", [num(f, "reserva_id"), u.id]);
  ir("/conta", "ok", "Aula cancelada.", "#aulas");
}
