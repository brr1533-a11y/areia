/* VOICE: sunny, direct, made for arena owners and coaches.
   IDEA: a beach tennis court seen from the sand: net, sea, sun, a ball in the air.
   PICTURE: an illustrated court scene with the real dashboard floating over it.
   COLOUR: sand #f4e4c1, deep sea #0b3d52, sun orange #ff6b2c; night keeps the sea.
   TYPE/LAYOUT: Archivo 800 titles, Inter body; full-width bands, content up to 1200px. */
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Areia Pro · Plataforma de beach tennis",
  description: "Aulas, alunos, ranking e torneios da sua arena de beach tennis em um só lugar.",
};

// shortcut: no phone number yet, wa.me without one lets the visitor pick a contact; add the number before launch.
const WHATS = "https://wa.me/?text=" + encodeURIComponent("Olá! Quero conhecer a Areia Pro para a minha arena.");

const AUDIENCE = [
  { t: "Arenas", d: "Cadastre a arena, traga seus professores e tenha uma página com quadras, horários, fotos e contato.", items: ["Página pública da arena", "Professores vinculados", "Torneios da arena e regionais"] },
  { t: "Professores", d: "Agenda, alunos e evolução de cada um no mesmo painel, com aulas marcadas pelo site ou pelo WhatsApp.", items: ["Agenda de aulas", "Ficha técnica por aluno", "Ranking por série A, B e C"] },
  { t: "Alunos", d: "Marque aulas em segundos, acompanhe sua série e o que treinar para subir de nível.", items: ["Marcação pelo site ou WhatsApp", "Metas de treino", "Inscrição em torneios"] },
];
const STEPS = [
  ["A arena se cadastra", "Cria a página dela e convida os professores que dão aula lá."],
  ["Professores abrem horários", "Cada professor monta a agenda por quadra e por dia."],
  ["Alunos marcam e evoluem", "Marcam pelo site ou WhatsApp, e o professor registra a evolução na ficha."],
];
const SKILLS: [string, number][] = [["Saque", 82], ["Voleio", 64], ["Smash", 48], ["Deslocamento", 71], ["Resistência", 55]];
const PLANS = [
  { n: "Professor", p: "49", d: "Para o professor que dá aula em uma ou mais arenas.", items: ["Até 60 alunos", "Agenda e marcação pelo WhatsApp", "Ficha e ranking dos alunos"], hot: false },
  { n: "Arena", p: "199", d: "Para a arena que quer organizar professores, alunos e eventos.", items: ["Professores ilimitados", "Página da arena", "Torneios internos com chaveamento", "Tudo do plano Professor"], hot: true },
  { n: "Arena+", p: "349", d: "Para arenas que organizam campeonatos regionais.", items: ["Torneios regionais entre arenas", "Inscrições e pagamentos online", "Relatórios da arena", "Tudo do plano Arena"], hot: false },
];
const FAQ = [
  ["Os alunos precisam baixar algum aplicativo?", "Não. O aluno marca a aula pelo site, no navegador do celular, ou pelo botão de WhatsApp com a mensagem já pronta."],
  ["Quem pode participar dos torneios?", "Só alunos de arenas cadastradas na plataforma. Cada arena cria os torneios dela, e o plano Arena+ libera campeonatos regionais entre arenas."],
  ["Como funciona o ranking por série?", "O professor coloca cada aluno em uma série (A, B, C ou Iniciante) e registra as avaliações. O aluno sobe de série quando bate as metas da ficha."],
  ["Posso testar antes de assinar?", "Sim. Fale com a gente no WhatsApp para montar sua arena com 30 dias grátis."],
];

function Court() {
  return (
    <svg viewBox="0 0 640 460" className="h-full w-full" role="img" aria-label="Quadra de beach tennis na areia, com rede, mar e sol">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd9a8" /><stop offset="1" stopColor="#ffb98a" /></linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a6f8c" /><stop offset="1" stopColor="#0b3d52" /></linearGradient>
        <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7e6c4" /><stop offset="1" stopColor="#e9cf9c" /></linearGradient>
      </defs>
      <rect width="640" height="200" fill="url(#sky)" />
      <circle cx="470" cy="150" r="62" fill="#ff6b2c" />
      <circle cx="470" cy="150" r="62" fill="#fff" opacity=".18" />
      <rect y="170" width="640" height="70" fill="url(#sea)" />
      <path d="M0 196q40-6 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0" stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" />
      <path d="M0 232h640v228H0z" fill="url(#sand)" />
      <path d="M150 260h340l110 180H40z" fill="#f2dcae" stroke="#0b3d52" strokeOpacity=".55" strokeWidth="5" strokeLinejoin="round" />
      <path d="M320 260v180" stroke="#0b3d52" strokeOpacity=".25" strokeWidth="3" strokeDasharray="8 10" />
      <ellipse cx="320" cy="356" rx="250" ry="10" fill="#c9a66b" opacity=".45" />
      <rect x="66" y="270" width="9" height="90" rx="4" fill="#0b3d52" />
      <rect x="565" y="270" width="9" height="90" rx="4" fill="#0b3d52" />
      <path d="M75 280h490v44H75z" fill="#fff" opacity=".55" />
      <path d="M75 280h490" stroke="#ff6b2c" strokeWidth="6" strokeLinecap="round" />
      <g stroke="#0b3d52" strokeOpacity=".4" strokeWidth="1.5">
        {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${100 + i * 24} 282v42`} />)}
        <path d="M75 302h490" />
      </g>
      <path d="M140 250q170-210 330-40" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
      <circle cx="470" cy="210" r="13" fill="#e8ff3c" stroke="#b6c91a" strokeWidth="2" />
      <g transform="translate(118 368) rotate(-28)">
        <rect x="-8" y="30" width="16" height="44" rx="6" fill="#0b3d52" />
        <ellipse cx="0" cy="0" rx="40" ry="46" fill="#ff6b2c" />
        <ellipse cx="0" cy="0" rx="40" ry="46" fill="none" stroke="#0b3d52" strokeWidth="5" />
        {[-18, 0, 18].map((x) => [-20, 0, 20].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill="#0b3d52" opacity=".55" />))}
      </g>
    </svg>
  );
}

export default function Home() {
  return (
    <main className="bg-[#fbf3e2] text-[#132a33] [font-family:Inter,system-ui,sans-serif]">
      <header className="bg-[#0b3d52] text-white">
        <nav className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4">
          <a href="#" className="mr-auto text-xl font-extrabold tracking-tight [font-family:Archivo,system-ui,sans-serif]">Areia<span className="text-[#ff8a50]">Pro</span></a>
          <a href="#para-quem" className="text-[15px] text-white/80 hover:text-white">Para quem</a>
          <a href="#torneios" className="text-[15px] text-white/80 hover:text-white">Torneios</a>
          <a href="#planos" className="text-[15px] text-white/80 hover:text-white">Planos</a>
          <a href="/painel" className="rounded-full bg-white/12 px-4 py-2 text-[15px] font-semibold hover:bg-white/20">Ver o painel</a>
        </nav>
      </header>

      <section className="bg-[#0b3d52] pb-14 text-white">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 pt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <h1 className="text-[clamp(36px,5vw,56px)] leading-[1.04] font-extrabold tracking-tight text-balance [font-family:Archivo,system-ui,sans-serif]">Sua arena de beach tennis organizada do saque ao pódio.</h1>
            <p className="mt-5 max-w-[34rem] text-[17px] text-white/80">Aulas marcadas pelo site ou WhatsApp, ficha de evolução de cada aluno, ranking por série e torneios entre arenas. Tudo em um painel só, para arenas, professores e alunos.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={WHATS} className="inline-flex h-12 items-center rounded-full bg-[#ff6b2c] px-6 font-semibold text-white shadow-[0_10px_30px_-10px_#ff6b2c] hover:bg-[#ff7d45]">Falar no WhatsApp</a>
              <a href="/painel" className="inline-flex h-12 items-center rounded-full bg-white px-6 font-semibold text-[#0b3d52] hover:bg-white/90">Ver o painel</a>
            </div>
            <p className="mt-4 text-sm text-white/60">30 dias grátis para a sua arena testar.</p>
          </div>
          <div className="relative aspect-[640/460] overflow-hidden rounded-[28px] shadow-[0_30px_80px_-30px_rgb(0_0_0/.6)] ring-1 ring-white/15">
            <Court />
            <div className="absolute right-3 bottom-3 w-[min(250px,52%)] rounded-2xl bg-white/90 p-3.5 text-[#132a33] shadow-xl backdrop-blur">
              <p className="text-xs font-semibold text-[#0b3d52]/70">Próxima aula · 14:00</p>
              <p className="mt-0.5 text-[15px] font-bold leading-tight">Treino da Série B</p>
              <p className="mt-1 text-xs text-[#132a33]/70">Quadra 1 · 4 alunos confirmados</p>
            </div>
          </div>
        </div>
      </section>

      <section id="para-quem" className="px-5 py-16">
        <div className="mx-auto max-w-[1200px]">
          <h2 className="max-w-[40rem] text-[clamp(28px,3.4vw,40px)] leading-[1.08] font-extrabold tracking-tight text-balance [font-family:Archivo,system-ui,sans-serif]">Feito para quem vive a quadra todos os dias</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {AUDIENCE.map((a, i) => (
              <article key={a.t} className="rounded-3xl bg-white p-6 shadow-[0_1px_0_#e9d8b4,0_12px_30px_-20px_#9b7a3c]">
                <span className="grid size-11 place-items-center rounded-2xl text-lg font-extrabold text-white" style={{ background: ["#ff6b2c", "#0b3d52", "#1a8c6f"][i] }}>{i + 1}</span>
                <h3 className="mt-4 text-xl font-bold">{a.t}</h3>
                <p className="mt-2 text-[15.5px] text-[#132a33]/75">{a.d}</p>
                <ul className="mt-4 grid gap-2 text-[15px]">
                  {a.items.map((it) => <li key={it} className="flex gap-2"><span className="text-[#ff6b2c]" aria-hidden="true">●</span>{it}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f4e4c1] px-5 py-16">
        <div className="mx-auto grid max-w-[1200px] gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-[clamp(28px,3.4vw,40px)] leading-[1.08] font-extrabold tracking-tight [font-family:Archivo,system-ui,sans-serif]">Como funciona</h2>
            <ol className="mt-8 grid gap-6">
              {STEPS.map(([t, d], i) => (
                <li key={t} className="grid grid-cols-[auto_1fr] gap-4">
                  <span className="grid size-10 place-items-center rounded-full bg-[#0b3d52] font-bold text-white">{i + 1}</span>
                  <div><h3 className="text-lg font-bold">{t}</h3><p className="mt-1 text-[15.5px] text-[#132a33]/75">{d}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-[0_12px_30px_-20px_#9b7a3c]">
            <div className="flex items-center justify-between gap-3">
              <div><p className="text-sm text-[#132a33]/60">Ficha do aluno</p><p className="text-lg font-bold">Otávio Mendes</p></div>
              <span className="rounded-full bg-[#ff6b2c]/12 px-3 py-1 text-sm font-bold text-[#c2410c]">Série B → A</span>
            </div>
            <ul className="mt-5 grid gap-3.5">
              {SKILLS.map(([s, v]) => (
                <li key={s} className="grid gap-1.5">
                  <div className="flex justify-between text-[15px]"><span>{s}</span><b className="tabular-nums">{v}</b></div>
                  <span className="block h-2.5 overflow-hidden rounded-full bg-[#f4e4c1]"><span className="block h-full rounded-full" style={{ width: `${v}%`, background: v < 60 ? "#ff6b2c" : "#0b3d52" }} /></span>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-2xl bg-[#fbf3e2] p-3.5 text-[15px]"><b>Para subir:</b> smash de fundo e resistência em 3 sets. Próxima avaliação em 12 dias.</p>
          </div>
        </div>
      </section>

      <section id="torneios" className="bg-[#0b3d52] px-5 py-16 text-white">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div>
            <h2 className="text-[clamp(28px,3.4vw,40px)] leading-[1.08] font-extrabold tracking-tight text-balance [font-family:Archivo,system-ui,sans-serif]">Torneios da arena e regionais, sem planilha</h2>
            <p className="mt-4 text-[17px] text-white/80">Crie o torneio, abra as categorias e receba as inscrições das duplas. O chaveamento sai pronto e os resultados aparecem para todo mundo. Só alunos de arenas cadastradas podem jogar.</p>
            <ul className="mt-6 grid gap-2 text-[15.5px] text-white/90">
              {["Categorias por série e mista", "Inscrição de duplas com limite de vagas", "Chaveamento e placar ao vivo", "Campeonatos regionais entre arenas"].map((x) => <li key={x} className="flex gap-2"><span className="text-[#ff8a50]" aria-hidden="true">●</span>{x}</li>)}
            </ul>
          </div>
          <div className="overflow-x-auto rounded-3xl bg-white/6 p-5 ring-1 ring-white/12">
            <p className="text-sm text-white/60">Regional Litoral Norte · Série A</p>
            <div className="mt-3 grid min-w-[440px] grid-cols-3 gap-3 text-[14px]">
              {[[["Nina / Rafa", "6"], ["Kauã / Bia", "3"], ["Marcos / Diego", "4"], ["Elisa / Júlia", "6"]], [["Nina / Rafa", "6"], ["Elisa / Júlia", "4"]], [["Nina / Rafa", "–"], ["A definir", "–"]]].map((col, r) => (
                <div key={r} className="flex flex-col justify-around gap-3">
                  <p className="text-xs font-bold tracking-wider text-white/50 uppercase">{["Quartas", "Semifinal", "Final"][r]}</p>
                  {Array.from({ length: col.length / 2 }, (_, m) => (
                    <div key={m} className="overflow-hidden rounded-xl bg-white/10">
                      {col.slice(m * 2, m * 2 + 2).map(([n, s], k) => (
                        <div key={k} className="flex justify-between gap-2 px-3 py-1.5 odd:border-b odd:border-white/10"><span className="truncate">{n}</span><b className="tabular-nums">{s}</b></div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="planos" className="px-5 py-16">
        <div className="mx-auto max-w-[1200px]">
          <h2 className="text-[clamp(28px,3.4vw,40px)] leading-[1.08] font-extrabold tracking-tight [font-family:Archivo,system-ui,sans-serif]">Planos</h2>
          <p className="mt-2 text-[15.5px] text-[#132a33]/70">Mensal, sem fidelidade. Valores de exemplo, ainda em definição.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {PLANS.map((p) => (
              <article key={p.n} className={`flex flex-col rounded-3xl p-6 ${p.hot ? "bg-[#ff6b2c] text-white shadow-[0_20px_50px_-20px_#ff6b2c]" : "bg-white shadow-[0_12px_30px_-20px_#9b7a3c]"}`}>
                <div className="flex items-center justify-between"><h3 className="text-xl font-bold">{p.n}</h3>{p.hot && <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">Mais escolhido</span>}</div>
                <p className={`mt-2 text-[15px] ${p.hot ? "text-white/85" : "text-[#132a33]/70"}`}>{p.d}</p>
                <p className="mt-5 whitespace-nowrap"><span className="text-[44px] leading-none font-extrabold [font-family:Archivo,system-ui,sans-serif]">R$ {p.p}</span><span className={p.hot ? "text-white/80" : "text-[#132a33]/60"}> /mês</span></p>
                <ul className="mt-5 grid flex-1 content-start gap-2 text-[15px]">
                  {p.items.map((it) => <li key={it} className="flex gap-2"><span aria-hidden="true">✓</span>{it}</li>)}
                </ul>
                <a href={WHATS} className={`mt-6 inline-flex h-12 items-center justify-center rounded-full font-semibold ${p.hot ? "bg-white text-[#c2410c] hover:bg-white/90" : "bg-[#0b3d52] text-white hover:bg-[#0f4d67]"}`}>Começar 30 dias grátis</a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f4e4c1] px-5 py-16">
        <div className="mx-auto max-w-[820px]">
          <h2 className="text-[clamp(28px,3.4vw,40px)] leading-[1.08] font-extrabold tracking-tight [font-family:Archivo,system-ui,sans-serif]">Perguntas frequentes</h2>
          <div className="mt-6 grid gap-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-2xl bg-white px-5 py-4">
                <summary className="cursor-pointer list-none text-[16.5px] font-semibold marker:hidden">{q}<span className="float-right text-[#ff6b2c] group-open:rotate-45" aria-hidden="true">+</span></summary>
                <p className="mt-2 text-[15.5px] text-[#132a33]/75">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#ff6b2c] px-5 py-14 text-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6">
          <h2 className="max-w-[36rem] text-[clamp(26px,3vw,36px)] leading-[1.1] font-extrabold tracking-tight text-balance [font-family:Archivo,system-ui,sans-serif]">Coloque sua arena na Areia Pro e comece a temporada organizado.</h2>
          <a href={WHATS} className="inline-flex h-12 items-center rounded-full bg-white px-6 font-semibold text-[#c2410c] hover:bg-white/90">Falar no WhatsApp</a>
        </div>
      </section>

      <footer className="bg-[#0b3d52] px-5 py-8 text-sm text-white/60">
        <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3"><span>Areia Pro · Plataforma de beach tennis</span><a href="/painel" className="hover:text-white">Entrar no painel</a></div>
      </footer>
    </main>
  );
}
