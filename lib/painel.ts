import "server-only";
import type { PainelPagina, PainelReal } from "@/components/ui/pane-glass-workspace";
import type { Usuario } from "./auth";
import { sql } from "./db";
import { veDemo } from "./demo";
import { COLOCACOES, FUNDAMENTOS, SERIES, dataBR, diaBR, horaBR, nomeSerie } from "./validar";

type Lista = PainelPagina["listas"][number];
const quando = (d: Date) => `${diaBR(d)} · ${horaBR(d)}`;
const plural = (n: number, s: string, p = s + "s") => `${n} ${n === 1 ? s : p}`;
const PONTOS = Object.entries(COLOCACOES).map(([k, [, p]]) => `when '${k}' then ${p}`).join(" ");

function saudacao(nome: string) {
  const h = Number(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo", hour: "numeric", hour12: false })) % 24;
  return `${h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"}, ${nome}`;
}

/** Upcoming tournaments the account can see: the arena's own, or open to the student's arena. */
async function torneios(arenaId: number | null, demo: boolean, href = "/torneios"): Promise<Lista> {
  const t = await sql<{ id: number; nome: string; data: string; arena: string; regional: boolean; n: number }>(
    `select t.id, t.nome, to_char(t.data, 'YYYY-MM-DD') as data, a.nome as arena, t.regional, (select count(*)::int from inscricoes i where i.torneio_id = t.id) as n
     from torneios t join usuarios a on a.id = t.arena_id
     where t.data >= (now() at time zone 'America/Sao_Paulo')::date and (t.regional or t.arena_id = $1) and (a.email like '%@demo.areiapro') = $2 order by t.data limit 5`, [arenaId, demo]);
  return { titulo: "Próximos torneios", vazio: "Nenhum torneio marcado.", acao: { label: "Ver todos", href },
    itens: t.map((x) => ({ a: x.nome, b: `${dataBR(x.data)} · ${x.arena}`, tag: x.regional ? "Regional" : plural(x.n, "inscrito"), href: `/torneios/${x.id}` })) };
}

async function inicio(u: Usuario): Promise<{ real: PainelPagina; workspace: string }> {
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
          { titulo: "Próximas aulas", vazio: "Nenhum horário aberto. Abra horários na agenda.", acao: { label: "Agenda", href: "/painel#agenda" },
            itens: aulas.slice(0, 6).map((a) => ({ a: quando(a.inicio), b: `${a.arena} · ${a.nomes ?? "sem alunos ainda"}`, tag: a.pend ? plural(a.pend, "pedido") : a.ocupadas >= a.vagas ? "Lotada" : `${a.vagas - a.ocupadas} livre${a.vagas - a.ocupadas === 1 ? "" : "s"}`, href: "/agenda" })) },
          { titulo: "Alunos por série", sub: plural(alunos, "aluno") + " nas suas arenas", vazio: "Os alunos aparecem quando escolhem uma das suas arenas.", acao: { label: "Fichas", href: "/alunos" },
            itens: series.sort((a, b) => a.serie.localeCompare(b.serie)).map((x) => ({ a: nomeSerie(x.serie), tag: plural(x.n, "aluno"), href: "/alunos" })) },
          await torneios(arenas[0]?.id ?? null, veDemo(u)),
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
          await torneios(u.arena_id, veDemo(u)),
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
        await torneios(u.id, veDemo(u), "/torneios#novo"),
      ],
    },
  };
}

/** Agenda tab, inside the panel: the account's lessons; creating slots and answering requests stay on /agenda. */
type Evento = PainelReal["agenda"]["eventos"][number];
const COR_TIPO: Record<string, Evento["cor"]> = { particular: "blue", grupo: "green", experimental: "purple" };

/** Every lesson from 60 days back to 90 ahead, for the Agenda calendar. */
async function eventos(u: Usuario): Promise<Evento[]> {
  const onde = u.papel === "aluno" ? "r2.aluno_id = $1 and r2.status in ('pendente', 'confirmada')" : u.papel === "professor" ? "h.professor_id = $1" : "h.arena_id = $1";
  const rows = await sql<{ dia: string; hora: string; tipo: string; quadra: number; vagas: number; prof: string; arena: string; nomes: string | null; ocupadas: number; pend: number; meu: string | null }>(
    `select to_char(h.inicio at time zone 'America/Sao_Paulo', 'YYYY-MM-DD') as dia, to_char(h.inicio at time zone 'America/Sao_Paulo', 'HH24:MI') as hora,
       h.tipo, h.quadra, h.vagas, p.nome as prof, a.nome as arena,
       string_agg(coalesce(al.nome, r.nome_avulso), ', ') filter (where r.status in ('pendente', 'confirmada')) as nomes,
       count(r.id) filter (where r.status in ('pendente', 'confirmada'))::int as ocupadas,
       count(r.id) filter (where r.status = 'pendente')::int as pend, max(r2.status) as meu
     from horarios h join usuarios a on a.id = h.arena_id join usuarios p on p.id = h.professor_id
     left join reservas r on r.horario_id = h.id left join usuarios al on al.id = r.aluno_id
     ${u.papel === "aluno" ? "join reservas r2 on r2.horario_id = h.id" : "left join reservas r2 on false"}
     where ${onde} and h.inicio > now() - interval '60 days' and h.inicio < now() + interval '90 days'
     group by h.id, p.nome, a.nome order by h.inicio limit 400`, [u.id]);
  const tipo = (t: string) => ({ particular: "Aula particular", grupo: "Turma", experimental: "Aula experimental" })[t] ?? "Aula";
  const href = u.papel === "professor" ? "/agenda" : u.papel === "aluno" ? "/conta#aulas" : undefined;
  return rows.map((e) => u.papel === "aluno"
    ? { dia: e.dia, hora: e.hora, titulo: `${tipo(e.tipo)} com ${e.prof.split(" ")[0]}`, sub: `${e.arena} · quadra ${e.quadra}`, tag: e.meu === "pendente" ? "Esperando" : "Confirmada", cor: e.meu === "pendente" ? "orange" : COR_TIPO[e.tipo] ?? "blue", href }
    : { dia: e.dia, hora: e.hora, titulo: `${tipo(e.tipo)} · quadra ${e.quadra}`, sub: `${u.papel === "arena" ? `${e.prof} · ` : ""}${e.nomes ?? "sem alunos ainda"}`,
        tag: e.pend ? `${e.pend} pedido${e.pend > 1 ? "s" : ""}` : e.ocupadas >= e.vagas ? "Lotada" : `${e.vagas - e.ocupadas} livre${e.vagas - e.ocupadas === 1 ? "" : "s"}`, cor: e.pend ? "orange" : COR_TIPO[e.tipo] ?? "blue", href });
}

async function agenda(u: Usuario): Promise<PainelReal["agenda"]> {
  const ev = await eventos(u);
  const acao = u.papel === "professor" ? { label: "Abrir horário", href: "/agenda" } : u.papel === "aluno" ? { label: "Marcar aula", href: "/conta#aulas" } : undefined;
  return { ...(await agendaListas(u)), eventos: ev, acao };
}

async function agendaListas(u: Usuario): Promise<PainelPagina> {
  const col = u.papel === "professor" ? "h.professor_id" : "h.arena_id";
  if (u.papel !== "aluno") {
    const aulas = await sql<{ inicio: Date; quadra: number; vagas: number; quem: string; nomes: string | null; ocupadas: number; pend: number; hoje: boolean; semana: boolean }>(
      `select h.inicio, h.quadra, h.vagas, ${u.papel === "professor" ? "a.nome" : "p.nome"} as quem,
         string_agg(coalesce(al.nome, r.nome_avulso), ', ') filter (where r.status in ('pendente', 'confirmada')) as nomes,
         count(r.id) filter (where r.status in ('pendente', 'confirmada'))::int as ocupadas,
         count(r.id) filter (where r.status = 'pendente')::int as pend,
         (h.inicio at time zone 'America/Sao_Paulo')::date = (now() at time zone 'America/Sao_Paulo')::date as hoje,
         h.inicio < now() + interval '7 days' as semana
       from horarios h join usuarios a on a.id = h.arena_id join usuarios p on p.id = h.professor_id
       left join reservas r on r.horario_id = h.id left join usuarios al on al.id = r.aluno_id
       where ${col} = $1 and h.inicio > now() - interval '2 hours' and h.inicio < now() + interval '30 days'
       group by h.id, a.nome, p.nome order by h.inicio limit 60`, [u.id]);
    const pend = aulas.filter((a) => a.pend), href = u.papel === "professor" ? "/agenda" : undefined;
    const item = (a: (typeof aulas)[number]) => ({ a: quando(a.inicio), b: `${a.quem} · quadra ${a.quadra} · ${a.nomes ?? "sem alunos ainda"}`,
      tag: a.pend ? plural(a.pend, "pedido") : a.ocupadas >= a.vagas ? "Lotada" : `${a.vagas - a.ocupadas} livre${a.vagas - a.ocupadas === 1 ? "" : "s"}`, href });
    return {
      titulo: "Agenda", sub: u.papel === "professor" ? "Suas aulas dos próximos 30 dias" : "Aulas da arena nos próximos 30 dias",
      stats: [{ label: "Hoje", valor: String(aulas.filter((a) => a.hoje).length) }, { label: "Esta semana", valor: String(aulas.filter((a) => a.semana).length) }, { label: "Pedidos", valor: String(pend.reduce((s, a) => s + a.pend, 0)) }],
      listas: [
        { titulo: "Próximas aulas", vazio: u.papel === "professor" ? "Nenhum horário aberto ainda." : "Os professores ainda não abriram horários.", acao: href ? { label: "Abrir horário", href } : undefined, itens: aulas.slice(0, 20).map(item) },
        { titulo: "Pedidos esperando resposta", vazio: "Nenhum pedido pendente.", acao: href ? { label: "Responder", href } : undefined, itens: pend.map(item) },
      ],
    };
  }
  const aulas = await sql<{ inicio: Date; status: string; professor: string; arena: string; futura: boolean }>(
    `select h.inicio, r.status, p.nome as professor, a.nome as arena, h.inicio > now() as futura from reservas r join horarios h on h.id = r.horario_id
     join usuarios p on p.id = h.professor_id join usuarios a on a.id = h.arena_id
     where r.aluno_id = $1 and r.status in ('pendente', 'confirmada') and h.inicio > now() - interval '60 days' order by h.inicio`, [u.id]);
  const prox = aulas.filter((a) => a.futura), feitas = aulas.filter((a) => !a.futura && a.status === "confirmada").reverse();
  return {
    titulo: "Agenda", sub: prox[0] ? `Próxima aula ${quando(prox[0].inicio)}` : "Nenhuma aula marcada",
    stats: [{ label: "Marcadas", valor: String(prox.length) }, { label: "Esperando", valor: String(prox.filter((a) => a.status === "pendente").length) }, { label: "Feitas (60 dias)", valor: String(feitas.length) }],
    listas: [
      { titulo: "Próximas aulas", vazio: "Escolha um horário livre na página de um professor da sua arena.", acao: { label: "Marcar aula", href: "/conta#aulas" },
        itens: prox.map((a) => ({ a: quando(a.inicio), b: `${a.professor} · ${a.arena}`, tag: a.status === "confirmada" ? "Confirmada" : "Esperando", href: "/conta#aulas" })) },
      { titulo: "Aulas feitas", sub: "Últimos 60 dias", vazio: "Nenhuma aula nos últimos 60 dias.", itens: feitas.slice(0, 10).map((a) => ({ a: quando(a.inicio), b: `${a.professor} · ${a.arena}` })) },
    ],
  };
}

/** Arena's draws: one row per tournament category, saying what to do next (draw, enter scores) or who won. */
async function chaves(arena: number): Promise<Lista> {
  const rows = await sql<{ id: number; nome: string; serie: string; duplas: number; jogos: number; abertos: number; campeao: string | null }>(
    `select t.id, t.nome, s.serie,
       (select count(*)::int from inscricoes i where i.torneio_id = t.id and i.serie = s.serie and (i.parceiro_id is null or i.aluno_id < i.parceiro_id)) as duplas,
       (select count(*)::int from jogos j where j.torneio_id = t.id and j.serie = s.serie) as jogos,
       (select count(*)::int from jogos j where j.torneio_id = t.id and j.serie = s.serie and j.a is not null and j.b is not null and j.vencedor is null) as abertos,
       (select u.nome from inscricoes i join usuarios u on u.id = i.aluno_id where i.torneio_id = t.id and i.serie = s.serie and i.colocacao = 'campeao' order by i.aluno_id limit 1) as campeao
     from torneios t cross join lateral unnest(t.series) as s(serie)
     where t.arena_id = $1 and t.data >= (now() at time zone 'America/Sao_Paulo')::date - 30 order by t.data, t.id, s.serie limit 30`, [arena]);
  return { titulo: "Sorteio e chaveamento", sub: "Sorteie a chave e lance os placares", vazio: "Crie um torneio para sortear a chave.", acao: { label: "Novo torneio", href: "/torneios#novo" },
    itens: rows.filter((r) => r.duplas || r.jogos).map((r) => ({ a: `${r.nome} · ${nomeSerie(r.serie)}`, b: plural(r.duplas, "dupla"),
      tag: r.campeao ? `Campeões: ${r.campeao.split(" ")[0]}` : !r.jogos ? (r.duplas >= 2 ? "Sortear" : "Esperando duplas") : r.abertos ? plural(r.abertos, "jogo") + " sem placar" : "Em andamento",
      href: `/torneios/${r.id}#chave-${r.serie}` })) };
}

export async function painelReal(u: Usuario): Promise<{ real: PainelReal; workspace: string }> {
  const { real, workspace } = await inicio(u);
  const extra = u.papel === "professor" ? await professorExtra(u) : u.papel === "aluno" ? await alunoExtra(u) : await arenaExtra(u);
  const proximos = real.listas.at(-1)!; // every role's Início ends with its upcoming tournaments
  const torneiosPg: PainelPagina = { titulo: "Torneios", sub: "Só para alunos de arenas cadastradas", stats: [], listas: [proximos, { titulo: "Ranking", sub: "Pontos dos torneios por série", vazio: "",
    itens: SERIES.map((s) => ({ a: nomeSerie(s), href: `/ranking?serie=${encodeURIComponent(s)}` })) }] };
  if (u.papel === "arena") torneiosPg.listas.unshift(await chaves(u.id));
  const links: PainelReal["links"] = {
    projects: u.papel === "arena" ? `/ranking?arena=${u.slug}` : "/ranking",
    team: u.papel === "professor" ? "/alunos" : u.papel === "aluno" ? "/conta#ficha" : "/conta#professores",
    settings: "/conta",
  };
  return { workspace, real: { ...real, ...extra, agenda: await agenda(u), torneios: torneiosPg, links } };
}

type Extra = Pick<PainelReal, "treinos" | "desempenho" | "turmas">;
const COLOC: Record<string, string> = Object.fromEntries(Object.entries(COLOCACOES).map(([k, [n]]) => [k, n]));
const porSerie = (a: { serie: string }, b: { serie: string }) => SERIES.indexOf(a.serie as never) - SERIES.indexOf(b.serie as never);
const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const nota = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });

/** Lessons given (already started, at least one confirmed student) per week over the last 8 weeks. */
async function aulasPorSemana(col: "professor_id" | "arena_id", id: number): Promise<[Lista, number]> {
  const rows = await sql<{ semana: string; n: number }>(
    `select to_char(w, 'DD/MM') as semana, count(h.id)::int as n
     from generate_series(date_trunc('week', now() at time zone 'America/Sao_Paulo') - interval '7 weeks', date_trunc('week', now() at time zone 'America/Sao_Paulo'), interval '1 week') w
     left join horarios h on h.${col} = $1 and h.inicio < now() and date_trunc('week', h.inicio at time zone 'America/Sao_Paulo') = w
       and exists (select 1 from reservas r where r.horario_id = h.id and r.status = 'confirmada')
     group by w order by w desc`, [id]);
  const max = Math.max(1, ...rows.map((r) => r.n));
  const lista = { titulo: "Aulas por semana", sub: "Aulas dadas com aluno confirmado", vazio: "",
    itens: rows.map((r, i) => ({ a: i === 0 ? "Esta semana" : `Semana de ${r.semana}`, tag: plural(r.n, "aula"), pct: r.n / max })) };
  return [lista, rows.slice(0, 4).reduce((s, r) => s + r.n, 0)];
}

/** Average score per skill over the given students' sheets. */
async function mediaFundamentos(alunosSql: string, id: number): Promise<Lista> {
  const rows = await sql<{ k: string; m: number }>(
    `select k, avg((f.notas ->> k)::numeric)::float as m from fichas f cross join jsonb_object_keys(f.notas) k where f.aluno_id in (${alunosSql}) group by k`, [id]);
  const m = new Map(rows.map((r) => [r.k, r.m]));
  return { titulo: "Média por fundamento", sub: "Das fichas dos alunos, de 1 a 5", vazio: "Preencha as fichas para ver a média da turma.",
    itens: FUNDAMENTOS.filter(([k]) => m.has(k)).map(([k, n]) => ({ a: n, tag: nota(m.get(k)!), pct: m.get(k)! / 5 })) };
}

/** Tournament placings of the given students in the last 12 months. */
async function resultados(alunosSql: string, id: number): Promise<Lista> {
  const rows = await sql<{ nome: string; torneio: string; serie: string; colocacao: string }>(
    `select a.nome, t.nome as torneio, i.serie, i.colocacao from inscricoes i join torneios t on t.id = i.torneio_id join usuarios a on a.id = i.aluno_id
     where i.aluno_id in (${alunosSql}) and i.colocacao in ('campeao', 'vice', 'semi') and t.data > now() - interval '12 months' order by t.data desc, i.colocacao limit 8`, [id]);
  return { titulo: "Pódios em torneios", sub: "Últimos 12 meses", vazio: "Nenhum pódio ainda.", acao: { label: "Ranking", href: "/ranking" },
    itens: rows.map((r) => ({ a: r.nome, b: `${r.torneio} · ${nomeSerie(r.serie)}`, tag: COLOC[r.colocacao] })) };
}

type FichaAluno = { id: number; nome: string; serie: string; melhorar: string; treino: string; notas: Record<string, number> | null; atualizado: Date | null };
const fichasDe = (alunosSql: string, id: number) => sql<FichaAluno>(
  `select a.id, a.nome, coalesce(f.serie, 'Iniciante') as serie, coalesce(f.melhorar, '') as melhorar, coalesce(f.treino, '') as treino, f.notas, f.atualizado
   from usuarios a left join fichas f on f.aluno_id = a.id where a.id in (${alunosSql}) order by a.nome`, [id]);
const seriesDe = (fichas: FichaAluno[]) => SERIES.map((s) => ({ serie: s, n: fichas.filter((f) => f.serie === s).length })).filter((x) => x.n);

async function professorExtra(u: Usuario): Promise<Extra> {
  const ALUNOS = "select a.id from vinculos v join usuarios a on a.arena_id = v.arena_id and a.papel = 'aluno' where v.professor_id = $1";
  const fichas = await fichasDe(ALUNOS, u.id);
  const com = fichas.filter((f) => f.atualizado), velhas = com.filter((f) => Date.now() - f.atualizado!.getTime() > 30 * 864e5);
  const [taxa] = await sql<{ confirmadas: number; total: number }>(
    `select count(*) filter (where r.status = 'confirmada')::int as confirmadas, count(*)::int as total from reservas r join horarios h on h.id = r.horario_id
     where h.professor_id = $1 and h.inicio > now() - interval '30 days' and h.inicio < now()`, [u.id]);
  const [semanas, doMes] = await aulasPorSemana("professor_id", u.id);
  return {
    turmas: seriesDe(fichas).map((x) => ({ label: nomeSerie(x.serie), href: "/alunos", n: x.n })),
    treinos: {
      titulo: "Treinos", sub: "O que cada aluno precisa treinar, segundo a ficha",
      stats: [{ label: "Com ficha", valor: String(com.length) }, { label: "Sem ficha", valor: String(fichas.length - com.length) }, { label: "Fichas com +30 dias", valor: String(velhas.length) }],
      listas: [
        { titulo: "Foco de cada aluno", vazio: "Nenhuma ficha preenchida ainda.", acao: { label: "Fichas", href: "/alunos" },
          itens: com.filter((f) => f.melhorar || f.treino).sort(porSerie).map((f) => ({ a: f.nome, b: f.melhorar || f.treino, tag: nomeSerie(f.serie), href: `/alunos/${f.id}` })) },
        { titulo: "Sem ficha ainda", sub: "Preencha para o aluno saber o que treinar", vazio: "Todos os alunos têm ficha.",
          itens: fichas.filter((f) => !f.atualizado).map((f) => ({ a: f.nome, tag: "Preencher", href: `/alunos/${f.id}` })) },
        { titulo: "Fichas para revisar", sub: "Atualizadas há mais de 30 dias", vazio: "Todas as fichas estão em dia.",
          itens: velhas.map((f) => ({ a: f.nome, b: `Última em ${f.atualizado!.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}`, href: `/alunos/${f.id}` })) },
      ],
    },
    desempenho: {
      titulo: "Desempenho", sub: "Suas aulas e a evolução dos seus alunos",
      stats: [{ label: "Aulas em 4 semanas", valor: String(doMes) }, { label: "Pedidos confirmados", valor: taxa.total ? `${Math.round((taxa.confirmadas / taxa.total) * 100)}%` : "–" }, { label: "Alunos", valor: String(fichas.length) }],
      listas: [semanas, await mediaFundamentos(ALUNOS, u.id), await resultados(ALUNOS, u.id)],
    },
  };
}

async function alunoExtra(u: Usuario): Promise<Extra> {
  const [f] = await fichasDe("select $1::int", u.id);
  const notas = FUNDAMENTOS.filter(([k]) => f.notas?.[k]).map(([k, n]) => ({ k, n, v: f.notas![k] }));
  const fracos = [...notas].sort((a, b) => a.v - b.v).slice(0, 2);
  const [aulas] = await sql<{ feitas: number }>(
    "select count(*)::int as feitas from reservas r join horarios h on h.id = r.horario_id where r.aluno_id = $1 and r.status = 'confirmada' and h.inicio < now() and h.inicio > now() - interval '90 days'", [u.id]);
  const hist = await sql<{ torneio: string; data: string; serie: string; colocacao: string | null }>(
    `select t.nome as torneio, to_char(t.data, 'YYYY-MM-DD') as data, i.serie, i.colocacao from inscricoes i join torneios t on t.id = i.torneio_id
     where i.aluno_id = $1 order by t.data desc limit 8`, [u.id]);
  const semFicha = u.arena_id ? "Seu professor ainda não preencheu sua ficha." : "Escolha sua arena na conta para ter ficha.";
  return {
    turmas: [{ label: nomeSerie(f.serie), href: `/ranking?serie=${encodeURIComponent(f.serie)}` }],
    treinos: {
      titulo: "Treinos", sub: f.atualizado ? "Seu plano, direto da ficha" : semFicha,
      stats: [{ label: "Série", valor: nomeSerie(f.serie) }, { label: "Nota média", valor: notas.length ? nota(media(notas.map((x) => x.v))) : "–" }, { label: "Aulas em 90 dias", valor: String(aulas.feitas) }],
      listas: [
        { titulo: "Focar em", sub: "Seus fundamentos com nota mais baixa", vazio: semFicha, acao: { label: "Ficha", href: "/conta#ficha" },
          itens: fracos.map((x) => ({ a: x.n, tag: `${x.v}/5`, pct: x.v / 5 })) },
        { titulo: "Plano de treino", vazio: semFicha,
          itens: [f.melhorar && { a: "O que melhorar", b: f.melhorar }, f.treino && { a: "Plano", b: f.treino }].filter((x) => !!x) },
      ],
    },
    desempenho: {
      titulo: "Desempenho", sub: "Seus fundamentos e seus torneios",
      stats: [{ label: "Série", valor: nomeSerie(f.serie) }, { label: "Torneios", valor: String(hist.length) }, { label: "Pódios", valor: String(hist.filter((h) => h.colocacao && h.colocacao !== "participou").length) }],
      listas: [
        { titulo: "Fundamentos", sub: "De 1 a 5, pela sua ficha", vazio: semFicha, itens: notas.map((x) => ({ a: x.n, tag: `${x.v}/5`, pct: x.v / 5 })) },
        { titulo: "Meus torneios", vazio: "Você ainda não jogou nenhum torneio.", acao: { label: "Torneios", href: "/torneios" },
          itens: hist.map((h) => ({ a: h.torneio, b: `${dataBR(h.data)} · ${nomeSerie(h.serie)}`, tag: h.colocacao ? COLOC[h.colocacao] : "Inscrito" })) },
      ],
    },
  };
}

async function arenaExtra(u: Usuario): Promise<Extra> {
  const ALUNOS = "select id from usuarios where papel = 'aluno' and arena_id = $1";
  const fichas = await fichasDe(ALUNOS, u.id);
  const com = fichas.filter((f) => f.atualizado);
  const series = seriesDe(fichas);
  const [semanas, doMes] = await aulasPorSemana("arena_id", u.id);
  const torneios = await sql<{ id: number; nome: string; data: string; campeoes: string | null; n: number }>(
    `select t.id, t.nome, to_char(t.data, 'YYYY-MM-DD') as data, (select count(*)::int from inscricoes i where i.torneio_id = t.id) as n,
       (select string_agg(a.nome, ' e ') from inscricoes i join usuarios a on a.id = i.aluno_id where i.torneio_id = t.id and i.colocacao = 'campeao') as campeoes
     from torneios t where t.arena_id = $1 and t.data <= (now() at time zone 'America/Sao_Paulo')::date order by t.data desc limit 6`, [u.id]);
  return {
    turmas: series.map((x) => ({ label: nomeSerie(x.serie), href: `/ranking?serie=${encodeURIComponent(x.serie)}&arena=${u.slug}`, n: x.n })),
    treinos: {
      titulo: "Treinos", sub: "Como estão as fichas dos alunos da arena",
      stats: [{ label: "Alunos", valor: String(fichas.length) }, { label: "Com ficha", valor: String(com.length) }, { label: "Sem ficha", valor: String(fichas.length - com.length) }],
      listas: [
        { titulo: "Alunos por série", vazio: "Nenhum aluno escolheu a arena ainda.", itens: series.map((x) => ({ a: nomeSerie(x.serie), tag: plural(x.n, "aluno"), pct: x.n / Math.max(1, fichas.length) })) },
        { titulo: "Sem ficha ainda", sub: "Peça para um professor preencher", vazio: "Todos os alunos têm ficha.", itens: fichas.filter((f) => !f.atualizado).map((f) => ({ a: f.nome })) },
      ],
    },
    desempenho: {
      titulo: "Desempenho", sub: "Aulas na arena e torneios que você organizou",
      stats: [{ label: "Aulas em 4 semanas", valor: String(doMes) }, { label: "Torneios realizados", valor: String(torneios.length) }, { label: "Alunos com ficha", valor: fichas.length ? `${Math.round((com.length / fichas.length) * 100)}%` : "–" }],
      listas: [semanas, await mediaFundamentos(ALUNOS, u.id),
        { titulo: "Torneios realizados", vazio: "Nenhum torneio realizado ainda.", acao: { label: "Novo", href: "/torneios#novo" },
          itens: torneios.map((t) => ({ a: t.nome, b: `${dataBR(t.data)}${t.campeoes ? ` · campeões: ${t.campeoes}` : ""}`, tag: plural(t.n, "inscrito"), href: `/torneios/${t.id}` })) }],
    },
  };
}
