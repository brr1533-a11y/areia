"use client";
import Link from "next/link";
/* VOICE: premium and calm, a night match under the lights at a beach arena.
   IDEA: the sales page behaves like walking onto the court: the scene comes alive, the plan of the arena fills in as you scroll.
   PICTURE: a living court scene at sunset (moving sea, drifting ball, slow zoom) and a top-down plan of four courts.
   COLOUR: night #0a1016, sand #e8d3a6, sunset orange #ff6b2c.
   TYPE/LAYOUT: Inter throughout, semibold tight titles; full-bleed bands, content up to 1200px.
   Effects (from the reel): Lenis smooth scroll, mask text reveal, living hero, pinned scrollytelling, native view transitions. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import Lenis from "lenis";
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, MapPin, Trophy, Users, X } from "lucide-react";

// shortcut: no phone number yet, wa.me without one lets the visitor pick a contact; add the number before launch.
// Sales WhatsApp: set NEXT_PUBLIC_WHATSAPP (e.g. 5511987654321) on Render; it is read at build time.
const WHATS = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP ?? ""}?text=` + encodeURIComponent("Olá! Quero conhecer a Areia Pro para a minha arena.");
const EASE = [0.22, 1, 0.36, 1] as const;
const display = "font-semibold tracking-[-0.035em]";

/* ------------------------------------------------------------ 1. smooth scroll with inertia */
function useSmoothScroll(off: boolean) {
  useEffect(() => {
    if (off) return;
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, anchors: true });
    let id = requestAnimationFrame(function raf(t) { lenis.raf(t); id = requestAnimationFrame(raf); });
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, [off]);
}

/* ------------------------------------------------------------ 2. text revealed by mask */
function Reveal({ lines, className, delay = 0, as: Tag = "h2" }: { lines: ReactNode[]; className?: string; delay?: number; as?: "h1" | "h2" | "p" }) {
  const reduce = useReducedMotion();
  // Observe the heading, not the clipped lines: a line hidden under its mask never counts as "in view".
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  return (
    <Tag ref={ref} className={className}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <motion.span className="block" initial={reduce ? false : { y: "105%" }} animate={seen || reduce ? { y: "0%" } : { y: "105%" }}
            transition={{ duration: 1.1, ease: EASE, delay: delay + i * 0.12 }}>{l}</motion.span>
        </span>
      ))}
    </Tag>
  );
}

/* ------------------------------------------------------------ 3. living hero scene */
function LivingScene() {
  return (
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="ls-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2433" /><stop offset=".55" stopColor="#c2563a" /><stop offset="1" stopColor="#ffb070" /></linearGradient>
        <linearGradient id="ls-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a4f63" /><stop offset="1" stopColor="#0c1f2b" /></linearGradient>
        <linearGradient id="ls-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b98a5a" /><stop offset="1" stopColor="#3b2a1d" /></linearGradient>
        <radialGradient id="ls-sun"><stop offset="0" stopColor="#ffe2b0" /><stop offset=".45" stopColor="#ff8a4a" /><stop offset="1" stopColor="#ff6b2c" stopOpacity="0" /></radialGradient>
        <linearGradient id="ls-shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stopColor="#0a1016" stopOpacity="0" /><stop offset="1" stopColor="#0a1016" /></linearGradient>
      </defs>
      <rect width="1600" height="560" fill="url(#ls-sky)" />
      <circle className="ls-sun" cx="1120" cy="470" r="230" fill="url(#ls-sun)" />
      <circle cx="1120" cy="470" r="92" fill="#ffd9a0" opacity=".9" />
      <rect y="500" width="1600" height="150" fill="url(#ls-sea)" />
      <g className="ls-waves" stroke="#ffc48a" strokeOpacity=".35" strokeWidth="3" fill="none">
        {[520, 548, 580, 616].map((y, i) => <path key={y} d={`M-200 ${y} q 50 -${6 + i} 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0`} style={{ animationDelay: `${-i * 1.7}s` }} />)}
      </g>
      <path d="M1040 505 h160 l-30 140 h-100z" fill="#ffd9a0" opacity=".14" className="ls-glint" />
      <rect y="640" width="1600" height="360" fill="url(#ls-sand)" />
      <path d="M380 690 h840 l250 310 H130z" fill="#c99b68" opacity=".5" stroke="#f3dcb4" strokeOpacity=".7" strokeWidth="5" />
      <rect x="236" y="640" width="14" height="190" rx="6" fill="#141b22" />
      <rect x="1350" y="640" width="14" height="190" rx="6" fill="#141b22" />
      <rect x="250" y="660" width="1100" height="80" fill="#f6ead3" opacity=".16" />
      <g stroke="#f6ead3" strokeOpacity=".5" strokeWidth="2">{Array.from({ length: 44 }, (_, i) => <path key={i} d={`M${262 + i * 25} 662v78`} />)}<path d="M250 700h1100" /></g>
      <path d="M250 660h1100" stroke="#ff6b2c" strokeWidth="9" strokeLinecap="round" />
      <g className="ls-ball"><circle cx="0" cy="0" r="17" fill="#e8ff3c" /><path d="M-12 -10 q 12 10 0 22 M12 -10 q -12 10 0 22" stroke="#9fb11a" strokeWidth="2" fill="none" /></g>
      <rect width="1600" height="1000" fill="url(#ls-shade)" />
    </svg>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] items-end overflow-hidden">
      <motion.div className="ls-live absolute inset-0 -z-10" style={{ y }}><LivingScene /></motion.div>
      <motion.div style={{ opacity: fade }} className="mx-auto grid w-full max-w-[1200px] gap-10 px-5 pb-16 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-end md:pb-24">
        <div>
          <motion.p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm text-white/85 backdrop-blur" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}>
            <span className="size-2 rounded-full bg-[#ff6b2c]" />Plataforma para arenas de beach tennis
          </motion.p>
          <Reveal as="h1" delay={0.3} className={`${display} text-[clamp(44px,6.6vw,88px)] leading-[0.98] text-white`}
            lines={["Sua arena com", <><em className="not-italic text-[#ffb070]">jogo</em> próprio.</>]} />
          <motion.p className="mt-6 max-w-[34rem] text-[17px] leading-relaxed text-white/75" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.75 }}>
            Aulas marcadas pelo site ou WhatsApp, ficha de evolução de cada aluno, ranking por série e torneios entre arenas. Tudo no mesmo painel.
          </motion.p>
          <motion.div className="mt-8 flex flex-wrap gap-3" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.9 }}>
            <a href={WHATS} className="inline-flex h-12 items-center gap-2 rounded-full bg-[#ff6b2c] px-6 font-semibold text-white transition hover:bg-[#ff7d45]">Falar no WhatsApp <ArrowRight className="size-4" /></a>
            <a href="/painel" className="inline-flex h-12 items-center rounded-full border border-white/25 px-6 font-semibold text-white backdrop-blur transition hover:bg-white/10">Ver o painel</a>
          </motion.div>
        </div>
        <motion.div className="hidden justify-self-end rounded-2xl border border-white/15 bg-black/35 p-4 text-white backdrop-blur-md md:block" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 1.1 }}>
          <p className="text-xs text-white/60">Próxima aula · hoje, 18:30</p>
          <p className={`${display} mt-1 text-2xl`}>Treino da Série A</p>
          <p className="mt-1 text-sm text-white/70">Quadra 2 · 4 alunos confirmados</p>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------ 4. scrollytelling with pin */
const CHAPTERS = [
  { k: "Arena", t: "A arena entra em campo", d: "Cadastre a arena com quadras, horários, fotos e contato. Ela ganha uma página própria para atrair alunos." },
  { k: "Professores", t: "Professores com agenda própria", d: "A arena convida os professores. Cada um abre os horários por quadra e vê todas as aulas no painel." },
  { k: "Alunos", t: "Alunos marcam e evoluem", d: "O aluno marca pelo site ou WhatsApp. O professor registra a ficha: série A, B ou C e o que treinar para subir." },
  { k: "Torneios", t: "Torneios fecham a temporada", d: "Campeonatos da arena e regionais, com inscrição de duplas, chaveamento e placar. Só para alunos de arenas cadastradas." },
];
const COURTS = [[70, 70], [330, 70], [70, 330], [330, 330]];

function CourtPlan({ step }: { step: number }) {
  const on = (s: number) => ({ opacity: step >= s ? 1 : 0, transition: "opacity .6s ease, transform .6s ease", transform: step >= s ? "none" : "translateY(8px)" });
  return (
    <svg viewBox="0 0 600 600" className="h-full w-full" role="img" aria-label={`Planta da arena: ${CHAPTERS[step].t}`}>
      <rect x="20" y="20" width="560" height="560" rx="28" fill="#141c24" stroke="#e8d3a6" strokeOpacity=".25" strokeWidth="2" />
      {COURTS.map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width="200" height="200" rx="6" fill="#c99b68" opacity={step >= 0 ? 0.85 : 0.2} />
          <rect x={x + 16} y={y + 16} width="168" height="168" fill="none" stroke="#f6ead3" strokeWidth="3" />
          <path d={`M${x + 16} ${y + 100}h168`} stroke="#ff6b2c" strokeWidth="5" />
          <text x={x + 100} y={y + 60} textAnchor="middle" fill="#2a1d12" fontSize="18" fontWeight="700" fontFamily="Inter, sans-serif">Quadra {i + 1}</text>
        </g>
      ))}
      <g style={on(1)}>
        {COURTS.map(([x, y], i) => <g key={i}><circle cx={x + 100} cy={y + 145} r="16" fill="#0a1016" stroke="#ffb070" strokeWidth="3" /><text x={x + 100} y={y + 151} textAnchor="middle" fill="#ffb070" fontSize="15" fontWeight="700" fontFamily="Inter, sans-serif">{["L", "R", "M", "T"][i]}</text></g>)}
      </g>
      <g style={on(2)}>
        {COURTS.flatMap(([x, y], i) => [0, 1, 2, 3].map((k) => <circle key={`${i}${k}`} cx={x + 40 + k * 40} cy={y + (k % 2 ? 125 : 80)} r="8" fill={["#6ec1ff", "#ff7aa8", "#b99bff", "#7ee2a0"][i]} />))}
      </g>
      <g style={on(3)}>
        <rect x="150" y="235" width="300" height="130" rx="18" fill="#0a1016" stroke="#ff6b2c" strokeWidth="2" />
        <text x="300" y="275" textAnchor="middle" fill="#e8d3a6" fontSize="16" fontFamily="Inter, sans-serif">Torneio de Verão · Série A</text>
        <text x="300" y="318" textAnchor="middle" fill="#fff" fontSize="30" fontFamily="Inter, sans-serif" fontWeight="700">Final às 17:00</text>
        <text x="300" y="347" textAnchor="middle" fill="#ffb070" fontSize="14" fontFamily="Inter, sans-serif">16 duplas · Quadra central</text>
      </g>
    </svg>
  );
}

function Story() {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setStep(Math.min(CHAPTERS.length - 1, Math.floor(v * CHAPTERS.length))));
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  return (
    <section ref={ref} id="como-funciona" className="relative h-[400vh] bg-[#0a1016]">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden pt-16 md:pt-0">
        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-8 px-5 md:grid-cols-2 md:gap-14">
          <div>
            <p className="text-sm tracking-wide text-[#e8d3a6]/70"><span className="tabular-nums">0{step + 1}</span> / 0{CHAPTERS.length} · Como funciona</p>
            <div className="mt-3 h-[2px] w-40 overflow-hidden rounded bg-white/10"><motion.div className="h-full bg-[#ff6b2c]" style={{ width: bar }} /></div>
            <div className="relative mt-8 min-h-[210px] md:min-h-[260px]">
              {CHAPTERS.map((c, i) => (
                <div key={c.k} aria-hidden={i !== step} className="absolute inset-0 transition-all duration-700" style={{ opacity: i === step ? 1 : 0, transform: `translateY(${(i - step) * 24}px)`, filter: i === step ? "none" : "blur(4px)" }}>
                  <h2 className={`${display} text-[clamp(36px,4.6vw,60px)] leading-[1] text-white`}>{c.t}</h2>
                  <p className="mt-4 max-w-[30rem] text-[17px] leading-relaxed text-white/70">{c.d}</p>
                </div>
              ))}
            </div>
            <ol className="mt-4 flex flex-wrap gap-2">
              {CHAPTERS.map((c, i) => <li key={c.k} className={`rounded-full px-3 py-1 text-sm transition ${i === step ? "bg-[#ff6b2c] text-white" : "bg-white/8 text-white/55"}`}>{c.k}</li>)}
            </ol>
          </div>
          <div className="mx-auto aspect-square w-full max-w-[min(520px,52svh)]"><CourtPlan step={step} /></div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ 5. native view transitions */
const TOURNS = [
  { id: "verao", n: "Torneio de Verão", where: "Arena Sol", when: "8 de janeiro", hue: ["#ff6b2c", "#ffb070"], cats: "Série A, B, C e Mista", pairs: "48 duplas", d: "Torneio interno da arena, com quatro categorias e final na quadra central ao pôr do sol." },
  { id: "regional", n: "Regional Litoral Norte", where: "Arena Maré, Ubatuba", when: "Em andamento", hue: ["#1d6f8f", "#6ec1ff"], cats: "Série A e B", pairs: "32 duplas", d: "Campeonato entre arenas cadastradas da região, com chaveamento e placar ao vivo no painel." },
  { id: "primavera", n: "Copa Primavera", where: "Arena Sol", when: "Finalizado", hue: ["#2f8f5b", "#a5e8bf"], cats: "Série B", pairs: "16 duplas", d: "Edição de primavera para a Série B. Campeões: Kauã e Bia, 7 a 6 na final." },
];
type T = (typeof TOURNS)[number];
const vt = (id: string, part: string, live: boolean) => (live ? { viewTransitionName: `${part}-${id}` } : undefined);

function TournArt({ t }: { t: T }) {
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs><linearGradient id={`ta-${t.id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={t.hue[0]} /><stop offset="1" stopColor={t.hue[1]} /></linearGradient></defs>
      <rect width="400" height="250" fill={`url(#ta-${t.id})`} />
      <path d="M70 250 L130 90 H270 L330 250z" fill="#fff" opacity=".14" stroke="#fff" strokeOpacity=".55" strokeWidth="3" />
      <path d="M96 170 h208" stroke="#0a1016" strokeOpacity=".55" strokeWidth="6" />
      <circle cx="300" cy="70" r="12" fill="#e8ff3c" />
    </svg>
  );
}

function Tournaments() {
  const [open, setOpen] = useState<string | null>(null);
  const t = TOURNS.find((x) => x.id === open);
  const swap = (id: string | null) => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return setOpen(id);
    doc.startViewTransition(() => flushSync(() => setOpen(id)));
  };
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && swap(null);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open]);
  return (
    <section id="torneios" className="bg-[#0a1016] px-5 py-24 md:py-32">
      <div className="mx-auto max-w-[1200px]">
        <Reveal className={`${display} max-w-[46rem] text-[clamp(38px,5vw,68px)] leading-[1] text-white`} lines={["Torneios que a arena", <>organiza <em className="not-italic text-[#ffb070]">sem planilha</em>.</>]} />
        <p className="mt-5 max-w-[36rem] text-[17px] text-white/65">Toque em um torneio. Categorias, duplas inscritas, chaveamento e placar ficam no painel, abertos só para alunos de arenas cadastradas.</p>
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {TOURNS.map((x) => (
            <li key={x.id}>
              <button type="button" onClick={() => swap(x.id)} className="group block w-full text-left" aria-haspopup="dialog">
                <div className="aspect-[16/10] overflow-hidden rounded-2xl" style={vt(x.id, "img", open !== x.id)}>
                  <div className="h-full w-full transition duration-700 group-hover:scale-105"><TournArt t={x} /></div>
                </div>
                <h3 className={`${display} mt-4 text-3xl text-white`} style={vt(x.id, "title", open !== x.id)}>{x.n}</h3>
                <p className="mt-1 text-sm text-white/55">{x.when} · {x.where}</p>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {t && (
        <div role="dialog" aria-modal="true" aria-label={t.n} className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => swap(null)}>
          <div className="w-full max-w-[760px] overflow-hidden rounded-3xl bg-[#121a22] text-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-[16/7]" style={vt(t.id, "img", true)}>
              <TournArt t={t} />
              <button type="button" onClick={() => swap(null)} aria-label="Fechar" className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-black/40 backdrop-blur hover:bg-black/60"><X className="size-5" /></button>
            </div>
            <div className="p-6 md:p-8">
              <h3 className={`${display} text-4xl md:text-5xl`} style={vt(t.id, "title", true)}>{t.n}</h3>
              <p className="mt-3 max-w-[34rem] text-[16.5px] text-white/70">{t.d}</p>
              <ul className="mt-6 flex flex-wrap gap-2 text-sm">
                {[[MapPin, t.where], [Trophy, t.cats], [Users, t.pairs]].map(([I, s]) => { const Icon = I as typeof MapPin; return <li key={s as string} className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1.5"><Icon className="size-4 text-[#ffb070]" />{s as string}</li>; })}
              </ul>
              <Link href="/torneios" className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-[#ff6b2c] px-6 font-semibold hover:bg-[#ff7d45]">Ver torneios <ArrowRight className="size-4" /></Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------ plans, faq, cta */
const PLANS = [
  { n: "Professor", p: "49", d: "Para quem dá aula em uma ou mais arenas.", items: ["Até 60 alunos", "Agenda e marcação pelo WhatsApp", "Ficha e ranking dos alunos"], hot: false },
  { n: "Arena", p: "199", d: "Para organizar professores, alunos e eventos.", items: ["Professores ilimitados", "Página da arena", "Torneios internos com chaveamento", "Tudo do plano Professor"], hot: true },
  { n: "Arena+", p: "349", d: "Para arenas que organizam campeonatos regionais.", items: ["Torneios regionais entre arenas", "Inscrições e pagamentos online", "Relatórios da arena", "Tudo do plano Arena"], hot: false },
];
const FAQ = [
  ["Os alunos precisam baixar algum aplicativo?", "Não. O aluno marca a aula pelo site, no navegador do celular, ou pelo botão de WhatsApp com a mensagem já pronta."],
  ["Quem pode participar dos torneios?", "Só alunos de arenas cadastradas. Cada arena cria os torneios dela, e o plano Arena+ libera campeonatos regionais entre arenas."],
  ["Como funciona o ranking por série?", "O professor coloca cada aluno em uma série (A, B, C ou Iniciante) e registra as avaliações. O aluno sobe de série quando bate as metas da ficha."],
  ["Posso testar antes de assinar?", "Sim. Fale com a gente no WhatsApp para montar sua arena com 30 dias grátis."],
];

export default function Landing() {
  const reduce = useReducedMotion();
  useSmoothScroll(!!reduce);
  return (
    <main className="bg-[#0a1016] text-white [font-family:Inter,system-ui,sans-serif]">
      <style>{`
        .ls-live{animation:ls-zoom 24s ease-in-out infinite alternate;transform-origin:60% 60%}
        @keyframes ls-zoom{to{scale:1.08}}
        .ls-waves path{animation:ls-wave 7s linear infinite}
        @keyframes ls-wave{to{transform:translateX(200px)}}
        .ls-sun{animation:ls-glow 5s ease-in-out infinite alternate}
        @keyframes ls-glow{to{opacity:.7;transform:scale(1.06);transform-origin:1120px 470px}}
        .ls-glint{animation:ls-glint 3s ease-in-out infinite alternate}@keyframes ls-glint{to{opacity:.05}}
        .ls-ball{offset-path:path("M 330 700 Q 800 120 1290 690");animation:ls-ball 3.6s cubic-bezier(.45,0,.55,1) infinite alternate}
        @keyframes ls-ball{from{offset-distance:0%}to{offset-distance:100%}}
        ::view-transition-group(*){animation-duration:.55s;animation-timing-function:cubic-bezier(.22,1,.36,1)}
        @media (prefers-reduced-motion:reduce){.ls-live,.ls-waves path,.ls-sun,.ls-glint,.ls-ball{animation:none}.ls-ball{offset-distance:50%}}
      `}</style>
      <header className="fixed inset-x-0 top-0 z-40">
        <nav className="mx-3 mt-3 flex max-w-[1200px] items-center gap-5 rounded-full border border-white/10 bg-[#0a1016]/55 px-5 py-2.5 backdrop-blur-md min-[1224px]:mx-auto">
          <a href="#" className="mr-auto text-lg font-bold tracking-tight">Areia<span className="text-[#ff6b2c]">Pro</span></a>
          <a href="#como-funciona" className="hidden text-sm text-white/70 hover:text-white sm:inline">Como funciona</a>
          <a href="#torneios" className="hidden text-sm text-white/70 hover:text-white sm:inline">Torneios</a>
          <a href="#planos" className="hidden text-sm text-white/70 hover:text-white sm:inline">Planos</a>
          <a href="/ranking" className="hidden text-sm text-white/70 hover:text-white sm:inline">Ranking</a>
          <a href="/entrar" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0a1016] hover:bg-white/90">Entrar</a>
        </nav>
      </header>

      <Hero />

      <section className="px-5 py-24 md:py-36">
        <div className="mx-auto max-w-[1200px]">
          <Reveal className={`${display} text-[clamp(36px,5.6vw,80px)] leading-[1.02] text-[#e8d3a6]`}
            lines={["Do primeiro saque", <>ao <em className="not-italic text-[#ff6b2c]">pódio</em>, a arena inteira</>, "em um painel só."]} />
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-white/10 md:grid-cols-3">
            {[["Arenas", "Página própria, professores vinculados e torneios da arena e regionais."], ["Professores", "Agenda por quadra, ficha técnica de cada aluno e ranking por série."], ["Alunos", "Marcação pelo site ou WhatsApp, metas de treino e inscrição em torneios."]].map(([k, d]) => (
              <div key={k} className="bg-[#0a1016] p-7"><h3 className={`${display} text-3xl`}>{k}</h3><p className="mt-2 text-[15.5px] text-white/65">{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <Story />
      <Tournaments />

      <section id="planos" className="bg-[#e8d3a6] px-5 py-24 text-[#0a1016] md:py-32">
        <div className="mx-auto max-w-[1200px]">
          <Reveal className={`${display} text-[clamp(38px,5vw,68px)] leading-[1]`} lines={["Planos"]} />
          <p className="mt-3 text-[15.5px] text-[#0a1016]/65">Mensal, sem fidelidade. Valores de exemplo, ainda em definição.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {PLANS.map((p) => (
              <article key={p.n} className={`flex flex-col rounded-3xl p-7 ${p.hot ? "bg-[#0a1016] text-white" : "bg-[#f6ead3]"}`}>
                <div className="flex items-center justify-between"><h3 className={`${display} text-3xl`}>{p.n}</h3>{p.hot && <span className="rounded-full bg-[#ff6b2c] px-3 py-1 text-xs font-bold text-white">Mais escolhido</span>}</div>
                <p className={`mt-2 text-[15px] ${p.hot ? "text-white/70" : "text-[#0a1016]/65"}`}>{p.d}</p>
                <p className="mt-6 whitespace-nowrap"><span className={`${display} text-6xl`}>R$ {p.p}</span><span className={p.hot ? "text-white/60" : "text-[#0a1016]/55"}> /mês</span></p>
                <ul className="mt-6 grid flex-1 content-start gap-2 text-[15px]">{p.items.map((it) => <li key={it} className="flex gap-2"><span className="text-[#ff6b2c]" aria-hidden="true">✓</span>{it}</li>)}</ul>
                <a href={WHATS} className={`mt-7 inline-flex h-12 items-center justify-center rounded-full font-semibold ${p.hot ? "bg-[#ff6b2c] text-white hover:bg-[#ff7d45]" : "bg-[#0a1016] text-white hover:bg-[#1a2430]"}`}>Começar 30 dias grátis</a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-24">
        <div className="mx-auto max-w-[820px]">
          <Reveal className={`${display} text-[clamp(36px,4.4vw,56px)] leading-[1]`} lines={["Perguntas frequentes"]} />
          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-medium">{q}<span className="text-2xl text-[#ff6b2c] transition group-open:rotate-45" aria-hidden="true">+</span></summary>
                <p className="mt-3 text-[15.5px] text-white/65">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-24">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-8 rounded-[32px] bg-[#ff6b2c] p-8 md:flex-row md:items-end md:justify-between md:p-14">
          <Reveal className={`${display} max-w-[40rem] text-[clamp(34px,4.6vw,64px)] leading-[1]`} lines={["Coloque sua arena", "na Areia Pro."]} />
          <a href={WHATS} className="inline-flex h-12 flex-none items-center gap-2 rounded-full bg-[#0a1016] px-6 font-semibold hover:bg-[#1a2430]">Falar no WhatsApp <ArrowRight className="size-4" /></a>
        </div>
      </section>

      <footer className="border-t border-white/10 px-5 py-8 text-sm text-white/50">
        <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3"><span>Areia Pro · Plataforma de beach tennis</span><a href="/painel" className="hover:text-white">Entrar no painel</a></div>
      </footer>
    </main>
  );
}
