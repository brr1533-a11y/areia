import "server-only";
import type { PainelReal } from "@/components/ui/pane-glass-workspace";
import type { Usuario } from "./auth";
import { sql } from "./db";
import { COLOCACOES, dataBR, diaBR, horaBR, nomeSerie } from "./validar";

type Lista = PainelReal["listas"][number];
const quando = (d: Date) => `${diaBR(d)} · ${horaBR(d)}`;
const plural = (n: number, s: string, p = s + "s") => `${n} ${n === 1 ? s : p}`;
const PONTOS = Object.entries(COLOCACOES).map(([k, [, p]]) => `when '${k}' then ${p}`).join(" ");

function saudacao(nome: string) {
  const h = Number(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo", hour: "numeric", hour12: false })) % 24;
  return `${h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"}, ${nome}`;
}

/** Upcoming tournaments the account can see: the arena's own, or open to the student's arena. */
async function torneios(arenaId: number | null, href = "/torneios"): Promise<Lista> {
  const t = await sql<{ id: number; nome: string; data: string; arena: string; regional: boolean; n: number }>(
    `select t.id, t.nome, to_char(t.data, 'YYYY-MM-DD') as data, a.nome as arena, t.regional, (select count(*)::int from inscricoes i where i.torneio_id = t.id) as n
     from torneios t join usuarios a on a.id = t.arena_id
     where t.data >= (now() at time zone 'America/Sao_Paulo')::date and (t.regional or t.arena_id = $1) order by t.data limit 5`, [arenaId]);
  return { titulo: "Próximos torneios", vazio: "Nenhum torneio marcado.", acao: { label: "Ver todos", href },
    itens: t.map((x) => ({ a: x.nome, b: `${dataBR(x.data)} · ${x.arena}`, tag: x.regional ? "Regional" : plural(x.n, "inscrito"), href: `/torneios/${x.id}` })) };
}

export async function painelReal(u: Usuario): Promise<{ real: PainelReal; workspace: string }> {
  const primeiro = u.nome.split(" ")[0];

  if (u.papel === "professor") {
    const arenas = await sql<{ id: number; nome: string }>("select a.id, a.nome from vinculos v join usuarios a on a.id = v.arena_id where v.professor_id = $1 order by a.nome", [u.id]);
    const aulas = await sql<{ id: number; inicio: Date; tipo: string; vagas: number; arena: string; nomes: string | null; ocupadas: number; pend: number; hoje: boolean }>(
      `select h.id, h.inicio, h.tipo, h.vagas, a.nome as arena,
         string_agg(coalesce(al.nome, r.nome_avulso), ', ') filter (where r.status in ('pendente', 'confirmada')) as nomes,
         count(r.id) filter (where r.status in ('pendente', 'confirmada'))::int as ocupadas,
         count(r.id) filter (where r.status = 'pendente')::int as pend,
         (h.inicio at time zone 'America/Sao_Paulo')::date = (now() at time zone 'America/Sao_Paulo')::date as hoje
       from horarios h join usuarios a on a.id = h.arena_id left join reservas r on r.horario_id = h.id left join usuarios al on al.id = r.aluno_id
       where h.professor_id = $1 and h.inicio > now() - interval '2 hours' group by h.id, a.nome order by h.inicio limit 40`, [u.id]);
    const series = await sql<{ serie: string; n: number }>(
      `select coalesce(f.serie, 'Iniciante') as serie, count(*)::int as n from vinculos v join usuarios a on a.arena_id = v.arena_id and a.papel = 'aluno'
       left join fichas f on f.aluno_id = a.id where v.professor_id = $1 group by 1`, [u.id]);
    const alunos = series.reduce((s, x) => s + x.n, 0), hoje = aulas.filter((a) => a.hoje).length, pend = aulas.reduce((s, a) => s + a.pend, 0);
    return {
      workspace: arenas[0]?.nome ?? "Areia Pro",
      real: {
        titulo: saudacao(primeiro),
        sub: `${plural(hoje, "aula")} hoje · ${pend ? plural(pend, "pedido") + " esperando você" : "nenhum pedido pendente"}`,
        stats: [{ label: "Aulas hoje", valor: String(hoje) }, { label: "Pedidos", valor: String(pend) }, { label: "Alunos", valor: String(alunos) }],
        listas: [
          { titulo: "Próximas aulas", vazio: "Nenhum horário aberto. Abra horários na agenda.", acao: { label: "Agenda", href: "/agenda" },
            itens: aulas.slice(0, 6).map((a) => ({ a: quando(a.inicio), b: `${a.arena} · ${a.nomes ?? "sem alunos ainda"}`, tag: a.pend ? plural(a.pend, "pedido") : a.ocupadas >= a.vagas ? "Lotada" : `${a.vagas - a.ocupadas} livre${a.vagas - a.ocupadas === 1 ? "" : "s"}`, href: "/agenda" })) },
          { titulo: "Alunos por série", sub: plural(alunos, "aluno") + " nas suas arenas", vazio: "Os alunos aparecem quando escolhem uma das suas arenas.", acao: { label: "Fichas", href: "/alunos" },
            itens: series.sort((a, b) => a.serie.localeCompare(b.serie)).map((x) => ({ a: nomeSerie(x.serie), tag: plural(x.n, "aluno"), href: "/alunos" })) },
          await torneios(arenas[0]?.id ?? null),
        ],
      },
    };
  }

  if (u.papel === "aluno") {
    const [arena] = u.arena_id ? await sql<{ nome: string }>("select nome from usuarios where id = $1", [u.arena_id]) : [];
    const [ficha] = await sql<{ serie: string; melhorar: string; treino: string }>("select serie, melhorar, treino from fichas where aluno_id = $1", [u.id]);
    const aulas = await sql<{ inicio: Date; status: string; professor: string; arena: string }>(
      `select h.inicio, r.status, p.nome as professor, a.nome as arena from reservas r join horarios h on h.id = r.horario_id
       join usuarios p on p.id = h.professor_id join usuarios a on a.id = h.arena_id
       where r.aluno_id = $1 and h.inicio > now() and r.status in ('pendente', 'confirmada') order by h.inicio limit 6`, [u.id]);
    const serie = ficha?.serie ?? "Iniciante";
    const [pts] = await sql<{ p: number }>(
      `select coalesce(sum(case i.colocacao ${PONTOS} end), 0)::int as p from inscricoes i join torneios t on t.id = i.torneio_id
       where i.aluno_id = $1 and t.data > now() - interval '12 months'`, [u.id]);
    return {
      workspace: arena?.nome ?? "Areia Pro",
      real: {
        titulo: saudacao(primeiro),
        sub: aulas[0] ? `Próxima aula ${quando(aulas[0].inicio)} com ${aulas[0].professor.split(" ")[0]}` : "Nenhuma aula marcada",
        stats: [{ label: "Série", valor: nomeSerie(serie) }, { label: "Pontos em torneios", valor: String(pts.p) }, { label: "Aulas marcadas", valor: String(aulas.length) }],
        listas: [
          { titulo: "Minhas aulas", vazio: "Escolha um horário livre na página de um professor da sua arena.", acao: { label: "Conta", href: "/conta#aulas" },
            itens: aulas.map((a) => ({ a: quando(a.inicio), b: `${a.professor} · ${a.arena}`, tag: a.status === "confirmada" ? "Confirmada" : "Esperando", href: "/conta#aulas" })) },
          { titulo: "O que treinar", sub: ficha ? "Da sua ficha" : undefined, vazio: u.arena_id ? "Seu professor ainda não preencheu sua ficha." : "Escolha sua arena na conta para ter ficha e entrar nos torneios.", acao: { label: "Ficha", href: "/conta#ficha" },
            itens: ficha ? [ficha.melhorar && { a: "O que melhorar", b: ficha.melhorar, href: "/conta#ficha" }, ficha.treino && { a: "Plano de treino", b: ficha.treino, href: "/conta#ficha" }].filter((x) => !!x) : [] },
          await torneios(u.arena_id),
        ],
      },
    };
  }

  // arena
  const profs = await sql<{ nome: string; slug: string; aulas: number }>(
    `select p.nome, p.slug, (select count(*)::int from horarios h where h.professor_id = p.id and h.arena_id = $1 and h.inicio > now() and h.inicio < now() + interval '7 days') as aulas
     from vinculos v join usuarios p on p.id = v.professor_id where v.arena_id = $1 order by p.nome`, [u.id]);
  const [{ alunos }] = await sql<{ alunos: number }>("select count(*)::int as alunos from usuarios where papel = 'aluno' and arena_id = $1", [u.id]);
  const hoje = await sql<{ inicio: Date; quadra: number; professor: string; n: number }>(
    `select h.inicio, h.quadra, p.nome as professor, (select count(*)::int from reservas r where r.horario_id = h.id and r.status in ('pendente', 'confirmada')) as n
     from horarios h join usuarios p on p.id = h.professor_id
     where h.arena_id = $1 and (h.inicio at time zone 'America/Sao_Paulo')::date = (now() at time zone 'America/Sao_Paulo')::date order by h.inicio`, [u.id]);
  return {
    workspace: u.nome,
    real: {
      titulo: saudacao(u.nome),
      sub: `${plural(hoje.length, "aula")} hoje · ${plural(profs.length, "professor", "professores")} · ${plural(alunos, "aluno")}`,
      stats: [{ label: "Aulas hoje", valor: String(hoje.length) }, { label: "Professores", valor: String(profs.length) }, { label: "Alunos", valor: String(alunos) }],
      listas: [
        { titulo: "Quadras hoje", vazio: "Nenhuma aula marcada hoje.", itens: hoje.map((h) => ({ a: `${horaBR(h.inicio)} · quadra ${h.quadra}`, b: h.professor, tag: plural(h.n, "aluno") })) },
        { titulo: "Professores", sub: "Aulas abertas nos próximos 7 dias", vazio: "Gere um link de convite na sua conta.", acao: { label: "Convidar", href: "/conta#professores" },
          itens: profs.map((p) => ({ a: p.nome, tag: plural(p.aulas, "aula"), href: `/professor/${p.slug}` })) },
        await torneios(u.id, "/torneios#novo"),
      ],
    },
  };
}
