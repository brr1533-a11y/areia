"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, MotionConfig, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import {
  Bell,
  Briefcase,
  CalendarDays,
  ChartColumn,
  Check,
  Ellipsis,
  Flag,
  Flame,
  House,
  Inbox,
  Info,
  Layers,
  Lock,
  Mail,
  MessageCircle,
  Moon,
  Palette,
  Pause,
  Play,
  Plus,
  Rocket,
  Search,
  Settings,
  Shield,
  Sprout,
  Square,
  SquareCheckBig,
  Sun,
  Timer,
  Trophy,
  User,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

/* ------------------------------------------------------------------ images
   Every image goes through this one map. Swap the paths for hosted URLs,
   or pass `images` to override any of them. */
export const IMAGES = {
  lin: "https://cdn.21st.dev/assets/mirror/79/797b611ef08d67820b95d1495f6b79f89ccd8b88df343c76cbd517fa7e3810a4.webp",
  nia: "https://cdn.21st.dev/assets/mirror/57/57243ff385c6500b6d85792c52244e7f0ebf768fe2e035355013b12473d5aa7c.webp",
  elise: "https://cdn.21st.dev/assets/mirror/b5/b5b54c503d10d3aa6af92b70fc72c0d75e6cc272c7a696a71e4567050fa87972.webp",
  kwame: "https://cdn.21st.dev/assets/mirror/9a/9a5d3b162bc4380ad320792563b68bde4e7013ba22f9f95f62d9afc056c4b121.webp",
  peter: "https://cdn.21st.dev/assets/mirror/82/82078734c9f07e9943f8dc8cfd7cfdfa6d545eae40b6cf450dccc8efa1b53c43.webp",
  freya: "https://cdn.21st.dev/assets/mirror/43/433ae44741391ad2872485e9284cf8053d6bb48a59edbc3a24a3d7e5079d5803.webp",
  omar: "https://cdn.21st.dev/assets/mirror/38/38c30c90a94989e3c25d5f02d2d4c2b573dd1dbdede0404ba6c77aa22bc1d3d1.webp",
  haruto: "https://cdn.21st.dev/assets/mirror/0a/0a12f75a82850586f1bd4d16e0a0818f92243f0a02595c8e422ad1912df07c41.webp",
  ines: "https://cdn.21st.dev/assets/mirror/8d/8dcf45ada1bc8906d9daf71b60c9c61e45a66278b2815e8ed6c38eb176136fbe.webp",
  vikram: "https://cdn.21st.dev/assets/mirror/05/05572d73e0bc730b7c4b088b3dde702b3c1e0c0565b4e1d2faca80299b83602a.webp",
  camila: "https://cdn.21st.dev/assets/mirror/6d/6d4e8df2e0262f13ccfe5ae0b434f07dce24efaa34e75fc24d37b4ceb77256a0.webp",
  malik: "https://cdn.21st.dev/assets/mirror/0e/0e134f1272947cf9722e1920694153a450d85abdb9ea736fa1a5e698890194ec.webp",
};
export type PaneImages = Record<keyof typeof IMAGES, string>;

export type PaneWallpaper = "praia" | "ash" | "sand" | "sage" | "aurora" | "smoke" | "tide" | "bloom" | "ember" | "grove" | "dusk";
export type PaneAccent = "blue" | "purple" | "pink" | "orange" | "green" | "graphite";
export type PaneGlass = "tinted" | "clear";

export interface PaneDashboardProps {
  /** The workspace name beside the mark. */
  workspace?: string;
  /** The signed-in person (greeting, sidebar, avatars). */
  userName?: string;
  userRole?: string;
  userEmail?: string;
  /** Initial accent: one of the template's six, or any hex colour. Settings changes it afterwards. */
  accent?: PaneAccent | (string & {});
  /** Initial room behind the glass. */
  wallpaper?: PaneWallpaper;
  /** Initial theme; the toolbar toggle and Settings switch it afterwards. */
  theme?: "light" | "dark";
  /** Initial glass: tinted holds text steadier, clear shows more of the wallpaper. */
  glass?: PaneGlass;
  /** Initial "reduce transparency": solid surfaces, no frost. */
  solid?: boolean;
  /** Override any image URL from IMAGES. */
  images?: Partial<PaneImages>;
  className?: string;
  /** The signed-in account's own data; when given, Início shows it instead of the example. */
  real?: PainelReal;
}

/** One page of the account's own data: header stats and glass cards of rows (a row with pct draws a bar). */
export interface PainelPagina {
  titulo: string;
  sub: string;
  stats: { label: string; valor: string }[];
  listas: { titulo: string; sub?: string; vazio: string; acao?: { label: string; href: string }; itens: { a: string; b?: string; tag?: string; href?: string; pct?: number }[] }[];
}
/** One lesson on the Agenda calendar; dia is the Brazil date (YYYY-MM-DD). */
export interface PainelEvento { dia: string; hora: string; titulo: string; sub: string; tag?: string; cor: "blue" | "purple" | "pink" | "orange" | "green" | "teal"; href?: string }
export interface PainelReal extends PainelPagina {
  agenda: PainelPagina & { eventos: PainelEvento[]; acao?: { label: string; href: string } };
  treinos: PainelPagina;
  desempenho: PainelPagina;
  torneios: PainelPagina;
  /** Sidebar "Turmas": the account's own series. */
  turmas: { label: string; href: string; n?: number }[];
  /** Tabs that open a real page of the site instead of a panel view (Turmas, Alunos, Ajustes). */
  links: Partial<Record<"projects" | "team" | "settings", string>>;
}

/* ------------------------------------------------------------------ types */
type Theme = "light" | "dark";
type FullView = "calendar" | "projects" | "team";
type View = "home" | "tasks" | "tourn" | "insights" | "settings" | FullView;
type Hue = "blue" | "purple" | "pink" | "orange" | "green" | "teal";
type Status = "todo" | "doing" | "review" | "done";
type Priority = "low" | "medium" | "high" | "urgent";
type Presence = "focus" | "meeting" | "online" | "away";
type ProjectId = "tide" | "facet" | "orbit" | "sprout" | "ember";
type MemberId = keyof typeof IMAGES;
type Range = 7 | 30 | 90;

interface Member { id: MemberId; name: string; role: string; presence: Presence; note: string }
interface Project { id: ProjectId; name: string; hue: Hue; Icon: LucideIcon; status: string; dueIn: number; members: MemberId[]; base: [done: number, total: number] }
interface Sub { t: string; done: boolean }
interface Task {
  id: string; title: string; project: ProjectId; status: Status; priority: Priority; who: MemberId;
  due: number; doneDay?: number; order: number; subs: Sub[]; comments: number; est: number; prev?: Status;
}
interface Note { id: number; text: string; tone: "ok" | "info"; undo?: () => void }
interface FocusRun { total: number; left: number; paused: boolean; task: string | null }
type Pop = { kind: "bell"; rect: DOMRect } | { kind: "card"; id: string; rect: DOMRect } | null;
interface Filter { project: ProjectId | ""; mine: boolean; q: string }

/* ------------------------------------------------------------------- data */
const ORDER: Status[] = ["todo", "doing", "review", "done"];
const STATUS_NAME: Record<Status, string> = { todo: "A fazer", doing: "Em treino", review: "Avaliar", done: "Concluído" };
const PRIO_NAME: Record<Priority, string> = { low: "Baixa", medium: "Média", high: "Alta", urgent: "Urgente" };
const PRESENCE_NAME: Record<Presence, string> = { focus: "Em quadra", meeting: "Em aula", online: "Disponível", away: "Ausente" };

const MEMBERS: Record<MemberId, Member> = {
  lin: { id: "lin", name: "Luana Prado", role: "Professora · Arena Sol", presence: "online", note: "" },
  nia: { id: "nia", name: "Nina Costa", role: "Aluna · Série A", presence: "focus", note: "Quadra 1 até 15:15" },
  omar: { id: "omar", name: "Otávio Mendes", role: "Aluno · Série B", presence: "focus", note: "Quadra 3 até 14:30" },
  kwame: { id: "kwame", name: "Kauã Santos", role: "Aluno · Série A", presence: "meeting", note: "Particular de saque" },
  ines: { id: "ines", name: "Inês Duarte", role: "Aluna · Série C", presence: "meeting", note: "Aula em grupo" },
  elise: { id: "elise", name: "Elisa Martins", role: "Aluna · Série B", presence: "online", note: "Série B" },
  haruto: { id: "haruto", name: "Henrique Sato", role: "Aluno · Série B", presence: "online", note: "Série B" },
  peter: { id: "peter", name: "Pedro Alves", role: "Gestor da Arena Sol", presence: "online", note: "Arena Sol" },
  freya: { id: "freya", name: "Fernanda Reis", role: "Aluna · Iniciante", presence: "away", note: "Volta segunda" },
  vikram: { id: "vikram", name: "Vitor Nunes", role: "Aluno · Série C", presence: "online", note: "Série C" },
  camila: { id: "camila", name: "Camila Ortiz", role: "Aluna · Iniciante", presence: "away", note: "Viajando" },
  malik: { id: "malik", name: "Marcos Lima", role: "Aluno · Série A", presence: "away", note: "Lesão no ombro" },
};

const PROJECTS: Record<ProjectId, Project> = {
  tide: { id: "tide", name: "Série A", hue: "blue", Icon: Trophy, status: "Avaliação mensal", dueIn: 12, members: ["kwame", "nia", "malik", "lin"], base: [24, 41] },
  facet: { id: "facet", name: "Série B", hue: "pink", Icon: Flame, status: "Em andamento", dueIn: 20, members: ["elise", "haruto", "omar", "lin"], base: [21, 38] },
  orbit: { id: "orbit", name: "Série C", hue: "purple", Icon: Rocket, status: "Em andamento", dueIn: 20, members: ["ines", "vikram", "lin"], base: [17, 27] },
  sprout: { id: "sprout", name: "Iniciantes", hue: "green", Icon: Sprout, status: "Turma nova", dueIn: 5, members: ["freya", "camila", "lin"], base: [14, 16] },
  ember: { id: "ember", name: "Torneio de Verão", hue: "orange", Icon: Flag, status: "Inscrições abertas", dueIn: 33, members: ["peter", "nia", "kwame", "elise", "ines"], base: [1, 13] },
};
const PROJECT_IDS = Object.keys(PROJECTS) as ProjectId[];

const sub = (...items: [string, boolean][]): Sub[] => items.map(([t, done]) => ({ t, done }));
const SEED: Task[] = [
  { id: "t1", title: "Confirmar inscritos do Torneio de Verão", project: "ember", status: "todo", priority: "urgent", who: "lin", due: -1, order: 0, subs: [], comments: 1, est: 1 },
  { id: "t2", title: "Responder Elisa sobre troca de horário", project: "facet", status: "todo", priority: "medium", who: "lin", due: 0, order: 1, subs: [], comments: 2, est: 1 },
  { id: "t3", title: "Primeira aula: empunhadura e posição", project: "sprout", status: "todo", priority: "high", who: "camila", due: 2, order: 2, subs: [], comments: 2, est: 1 },
  { id: "t4", title: "Melhorar o smash de fundo", project: "facet", status: "todo", priority: "medium", who: "haruto", due: 3, order: 3, subs: sub(["Posicionamento", false], ["Tempo de bola", false], ["Série de 30 smashes", false]), comments: 0, est: 4 },
  { id: "t5", title: "Montar treino da semana da Série A", project: "tide", status: "todo", priority: "medium", who: "lin", due: 0, order: 4, subs: [], comments: 0, est: 2 },
  { id: "t6", title: "Deslocamento lateral na rede", project: "sprout", status: "todo", priority: "low", who: "freya", due: 6, order: 5, subs: [], comments: 0, est: 2 },
  { id: "t7", title: "Saque por cima com efeito", project: "tide", status: "doing", priority: "urgent", who: "kwame", due: -1, order: 0, subs: sub(["Lançamento da bola", true], ["Ponto de contato", true], ["Efeito na bola", false]), comments: 3, est: 6 },
  { id: "t8", title: "Revisar fichas da Série A", project: "tide", status: "doing", priority: "high", who: "lin", due: 0, order: 1, subs: [], comments: 0, est: 1 },
  { id: "t9", title: "Backhand de fundo de quadra", project: "facet", status: "doing", priority: "medium", who: "elise", due: 1, order: 2, subs: sub(["Giro de ombro", true], ["Terminação alta", false]), comments: 1, est: 4 },
  { id: "t10", title: "Escrever avaliação da turma Iniciantes", project: "sprout", status: "doing", priority: "high", who: "lin", due: 0, order: 3, subs: [], comments: 1, est: 2 },
  { id: "t11", title: "Voleio de defesa", project: "orbit", status: "doing", priority: "high", who: "ines", due: 4, order: 4, subs: [], comments: 0, est: 3 },
  { id: "t12", title: "Teste para subir à Série A", project: "facet", status: "review", priority: "high", who: "omar", due: 1, order: 0, subs: [], comments: 3, est: 2 },
  { id: "t13", title: "Lob de contra-ataque", project: "tide", status: "review", priority: "medium", who: "nia", due: 0, order: 1, subs: sub(["Altura", true], ["Profundidade", true], ["Sob pressão", true]), comments: 2, est: 2 },
  { id: "t14", title: "Resistência: 3 sets seguidos", project: "orbit", status: "review", priority: "medium", who: "vikram", due: 2, order: 2, subs: [], comments: 0, est: 3 },
  { id: "t15", title: "Responder Kauã sobre a particular", project: "tide", status: "done", priority: "medium", who: "lin", due: 0, doneDay: 0, order: 0, subs: [], comments: 1, est: 1 },
  { id: "t16", title: "Enviar resultados do ranking", project: "facet", status: "done", priority: "medium", who: "lin", due: 0, doneDay: 0, order: 1, subs: [], comments: 0, est: 1 },
  { id: "t17", title: "Chaveamento do Torneio de Verão", project: "ember", status: "done", priority: "high", who: "peter", due: -1, doneDay: -1, order: 2, subs: [], comments: 2, est: 3 },
  { id: "t18", title: "Drop shot curto", project: "facet", status: "done", priority: "low", who: "haruto", due: -2, doneDay: -2, order: 3, subs: sub(["Toque", true], ["Disfarce", true]), comments: 0, est: 2 },
];

const COMMENTS = [
  "Boa evolução, ajustar a base dos pés.",
  "Podemos repetir esse exercício amanhã?",
  "Gravei o vídeo do treino, dá uma olhada.",
  "Faltou na última aula, remarcar.",
];

interface Ev { t: string; s: number; m: number; hue: Hue; place: string; who: MemberId[] }
const EVENTS: Ev[] = [
  { t: "Aula em grupo · Série C", s: 9.5, m: 60, hue: "purple", place: "Quadra 1", who: ["lin", "ines", "vikram"] },
  { t: "Particular · Kauã (saque)", s: 11, m: 60, hue: "blue", place: "Quadra 2", who: ["lin", "kwame"] },
  { t: "Aula experimental", s: 12.5, m: 45, hue: "green", place: "Quadra 3", who: ["lin", "camila"] },
  { t: "Treino da Série B", s: 14, m: 90, hue: "pink", place: "Quadra 1", who: ["lin", "elise", "haruto", "omar"] },
  { t: "Treino da Série A", s: 16, m: 90, hue: "blue", place: "Quadra 1", who: ["lin", "nia", "kwame", "malik"] },
  { t: "Reunião com a Arena Sol", s: 18, m: 30, hue: "teal", place: "WhatsApp", who: ["lin", "peter"] },
];
const DEMO_START_H = 13.7; // the demo always opens at 13:42

const ACTIVITY: [MemberId, string, ProjectId, string][] = [
  ["kwame", "marcou uma aula particular pelo WhatsApp", "tide", "há 24 min"],
  ["nia", "comentou em “Lob de contra-ataque”", "tide", "há 54 min"],
  ["ines", "enviou o vídeo do voleio de defesa", "orbit", "há 1 h"],
  ["omar", "terminou um treino de 50 minutos", "facet", "há 2 h"],
  ["vikram", "se inscreveu no Torneio de Verão", "ember", "há 4 h"],
  ["freya", "marcou a primeira aula pelo site", "sprout", "há 6 h"],
];

interface Notice { id: string; who: MemberId; text: string; when: string; read: boolean; go: View; q?: string }
const NOTICES: Notice[] = [
  { id: "n0", who: "nia", text: "comentou em “Lob de contra-ataque”", when: "há 18 min", read: false, go: "tasks", q: "lob" },
  { id: "n1", who: "omar", text: "pediu avaliação do “Teste para subir à Série A”", when: "há 1 h", read: false, go: "tasks", q: "teste" },
  { id: "n2", who: "kwame", text: "marcou uma particular pelo WhatsApp para amanhã 11:00", when: "há 3 h", read: false, go: "home" },
  { id: "n3", who: "peter", text: "abriu as inscrições do Torneio de Verão", when: "Ontem", read: true, go: "insights" },
];

/* Wallpapers: ten colours each (bg1 bg2 a1 a2 b1 b2 c1 c2 d1 d2), light and dark, plus how
   strongly the crest lines and bubbles show (0 = a flat, one-colour room). Same values as the template. */
interface WallSet { c: string[]; line: number; bub: number }
const flatWall = (c: string): WallSet => ({ c: Array<string>(10).fill(c), line: 0, bub: 0 });
const wall = (c: string[], line = 1, bub = 1): WallSet => ({ c, line, bub });
const WALLS: Record<PaneWallpaper, Record<Theme, WallSet>> = {
  // The landing page's sunset over the court: night sky, sunset orange, sea and sand.
  praia: {
    light: wall(["#fbe9d4", "#f3dcc0", "#ffb070", "#ff6b2c", "#e8d3a6", "#c99b68", "#7fb3c8", "#2a4f63", "#ffd9a0", "#c2563a"], 0.7, 0.6),
    dark: wall(["#0a1016", "#0f1923", "#7a3420", "#2a140c", "#a8482a", "#3a1a10", "#1e3a4a", "#0c1f2b", "#5a4030", "#22180f"], 0.4, 0.35),
  },
  ash: { light: flatWall("#e4e4e7"), dark: flatWall("#232428") },
  sand: { light: flatWall("#f6e4d2"), dark: flatWall("#3a2a1e") },
  sage: { light: flatWall("#dde9dc"), dark: flatWall("#1f2c23") },
  aurora: {
    light: wall(["#e6eaff", "#d9dfff", "#b4c0ff", "#7186ee", "#a9b8ff", "#6a80ea", "#8d9ef5", "#5167d8", "#c6d0ff", "#8396f0"]),
    dark: wall(["#090b1c", "#0c0f24", "#2b3a8c", "#0f1438", "#283a8a", "#101740", "#1c2766", "#0b1030", "#34469e", "#121a48"], 0.6, 0.55),
  },
  smoke: {
    light: wall(["#ececf0", "#d3d3da", "#c6c7cf", "#8d8e99", "#dcdce2", "#9c9da8", "#a9aab4", "#6c6d78", "#f6f6f8", "#b3b4be"]),
    dark: wall(["#070708", "#0f0f12", "#33333a", "#0c0c0e", "#4a4a52", "#141417", "#24242a", "#060607", "#5c5c64", "#1a1a1e"], 0.6, 0.6),
  },
  tide: {
    light: wall(["#bfe4ff", "#d4d0ff", "#5aa9ff", "#2f63ee", "#3fd6e0", "#3a76fd", "#7a62ff", "#b56dff", "#86f2e2", "#27bfd6"]),
    dark: wall(["#03112a", "#0d0a2c", "#1d55dc", "#0a2a8c", "#0ba9bd", "#1b3cb0", "#4c33d8", "#7c2fc4", "#16c3b0", "#0b6c8c"]),
  },
  bloom: {
    light: wall(["#ffdbe9", "#d9dcff", "#7ea4ff", "#4d66ff", "#ff7eb3", "#ff9a62", "#a97cff", "#ff6aa6", "#ffc76b", "#ff8758"]),
    dark: wall(["#130a2b", "#2a0c22", "#2c46c8", "#17207a", "#c2306c", "#c4501f", "#5a2fd0", "#a3205e", "#d08a2a", "#a33f17"]),
  },
  ember: {
    light: wall(["#ffe7d0", "#ffd6d8", "#ff9a5a", "#ef5a26", "#ffc23d", "#ff7638", "#ff6f8e", "#e2436a", "#ffd57c", "#ffaa38"]),
    dark: wall(["#200a04", "#2a0a12", "#c4501a", "#7a220a", "#c98a12", "#b0421a", "#b8304e", "#7a1630", "#c4861f", "#8a4a0a"]),
  },
  grove: {
    light: wall(["#ddf7e5", "#d4f0f5", "#4fd18a", "#1c9f66", "#a6e35a", "#36c38a", "#2fb8b0", "#1b8ca6", "#d9ef6a", "#74d25a"]),
    dark: wall(["#04170e", "#041a1e", "#1c8f55", "#0b5232", "#5e9e1f", "#1c7a52", "#138a86", "#0b5a6e", "#8a9a1f", "#3f7a1c"]),
  },
  dusk: {
    light: wall(["#e6e7ef", "#eee3eb", "#9aa0bf", "#6c7396", "#c9a3c2", "#98799f", "#a89cd8", "#7a6eb7", "#e5caae", "#be9b80"]),
    dark: wall(["#0f1016", "#17121c", "#3d425e", "#22253a", "#5c3b58", "#3a2440", "#4a4180", "#2c2650", "#6a5440", "#3e3024"]),
  },
};
const WALL_KEYS = ["--w-bg1", "--w-bg2", "--w-a1", "--w-a2", "--w-b1", "--w-b2", "--w-c1", "--w-c2", "--w-d1", "--w-d2"];
const WALLPAPERS: [PaneWallpaper, string][] = [["praia", "Praia"], ["ash", "Cinza"], ["sand", "Areia"], ["sage", "Sálvia"], ["aurora", "Aurora"], ["smoke", "Fumaça"], ["tide", "Maré"], ["bloom", "Flor"], ["ember", "Brasa"], ["grove", "Bosque"], ["dusk", "Crepúsculo"]];
const wallVarsOf = (w: PaneWallpaper, t: Theme) => {
  const set = (WALLS[w] ?? WALLS.ash)[t];
  const o: Record<string, string> = { "--w-line": String(set.line), "--w-bub": String(set.bub) };
  WALL_KEYS.forEach((k, i) => { o[k] = set.c[i]; });
  return o;
};

/* Accents: the fill (white text on it) and the ink (text and icons on glass), per theme. */
const ACCENTS: Record<PaneAccent, { name: string; light: [string, string]; dark: [string, string]; on?: [string, string] }> = {
  blue: { name: "Azul", light: ["#0a62d8", "#0a58c4"], dark: ["#1f6fe6", "#7db4ff"] },
  purple: { name: "Roxo", light: ["#7432e0", "#6a2bd0"], dark: ["#7b3ff0", "#c0a2ff"] },
  pink: { name: "Rosa", light: ["#c8195f", "#b8175a"], dark: ["#cf2068", "#ff8fbb"] },
  orange: { name: "Laranja", light: ["#b9440c", "#a83d0b"], dark: ["#c4500f", "#ffad72"] },
  green: { name: "Verde", light: ["#147a3a", "#116c33"], dark: ["#167f3d", "#72dc98"] },
  graphite: { name: "Grafite", light: ["#2c2c33", "#1d1d22"], dark: ["#4a4a54", "#f4f4f7"], on: ["#2fb350", "#30c158"] },
};
const ACCENT_IDS = Object.keys(ACCENTS) as PaneAccent[];
const isAccent = (a: string): a is PaneAccent => a in ACCENTS;

/* ---------------------------------------------------------------- helpers */
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const hueStyle = (h: Hue, extra: CSSProperties = {}): CSSProperties => ({ ["--hue" as string]: `var(--pn-${h})`, ...extra });
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/* Motion: calm and smooth. Tweens ease out with no overshoot, the one spring is critically damped
   (bounce 0), nothing rotates, squashes or shakes. */
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const INOUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
const SPRING = { type: "spring" as const, bounce: 0, duration: 0.5 };
const TWEEN = { duration: 0.45, ease: EASE };

function fmtClock(h: number) {
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  return `${hh}:${String(mm).padStart(2, "0")}`;
}
function addDays(base: Date, n: number) { const d = new Date(base); d.setDate(d.getDate() + n); return d; }
function dueLabel(o: number, today: Date) {
  if (o === 0) return "Hoje";
  if (o === 1) return "Amanhã";
  if (o === -1) return "Ontem";
  if (o < -1) return `${-o} dias de atraso`;
  const d = addDays(today, o);
  return o < 7 ? d.toLocaleDateString("pt-BR", { weekday: "short" }) : d.toLocaleDateString("pt-BR", { month: "short", day: "numeric" });
}
function doneLabel(o: number, today: Date) {
  if (o === 0) return "Feito hoje";
  if (o === -1) return "Feito ontem";
  return `Feito ${addDays(today, o).toLocaleDateString("pt-BR", { weekday: "short" })}`;
}
const fmtHours = (min: number) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? (m ? `${h}h ${m}m` : `${h}h`) : `${m}m`; };
const fmtTimer = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, "0")}`;

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function useMedia(q: string) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(q);
    const f = () => setOn(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [q]);
  return on;
}

/* ---------------------------------------------------------------- styles */
const STYLES = `@layer components{
.pn-root{--pn-font:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",system-ui,sans-serif;--pn-display:-apple-system,BlinkMacSystemFont,"SF Pro Display","Inter","Segoe UI",system-ui,sans-serif;
  --pn-gap:clamp(12px,.6vw + 8px,20px);--pn-gutter:clamp(14px,1.4vw + 6px,32px);
  font-family:var(--pn-font);font-size:15px;line-height:1.45;color:var(--pn-text);-webkit-font-smoothing:antialiased;font-feature-settings:"cv11","ss01";-webkit-tap-highlight-color:transparent;
  --pn-accent-soft:color-mix(in srgb,var(--pn-accent) 14%,transparent);background:var(--w-bg1)}
.pn-root *,.pn-root *::before,.pn-root *::after{box-sizing:border-box}
.pn-root button{cursor:pointer}
.pn-root :focus-visible{outline:2.5px solid var(--pn-accent-ink);outline-offset:2px}
.pn-root[data-theme="light"]{color-scheme:light;--pn-text:#0f1017;--pn-text-2:rgb(22 24 38/.7);--pn-text-3:rgb(22 24 38/.56);
  --pn-glass:rgb(255 255 255/.32);--pn-glass-chrome:rgb(255 255 255/.26);--pn-glass-thick:rgb(250 252 255/.8);--pn-solid:#f3f5fa;
  --pn-blur:12px;--pn-blur-thick:28px;--pn-sat:190%;--pn-bright:1.06;
  --pn-rim-hi:#fff;--pn-rim-mid:rgb(255 255 255/.78);--pn-rim-lo:rgb(255 255 255/.24);--pn-sheen:rgb(255 255 255/.34);--pn-glint:rgb(255 255 255/.34);--pn-ripple:rgb(255 255 255/.8);
  --pn-depth:inset 0 1px 1px rgb(255 255 255/.9),inset 0 -1px 1px rgb(255 255 255/.4),inset 3px 4px 12px -6px rgb(255 255 255/.85),inset -4px -6px 14px -8px rgb(255 255 255/.55),inset 0 -14px 26px -18px rgb(20 40 110/.2);
  --pn-shadow:0 1px 2px rgb(16 30 90/.08),0 22px 44px -22px rgb(16 30 90/.45);--pn-shadow-lift:0 2px 4px rgb(20 28 70/.08),0 26px 50px -20px rgb(20 28 70/.42);
  --pn-fill:rgb(118 118 140/.13);--pn-fill-2:rgb(118 118 140/.22);--pn-fill-hover:rgb(118 118 140/.1);--pn-sep:rgb(40 40 70/.12);--pn-well:rgb(118 118 140/.14);--pn-scrim:rgb(20 24 50/.16);
  --pn-lens:linear-gradient(180deg,rgb(255 255 255/.95),rgb(255 255 255/.55));
  --pn-lens-glow:inset 0 1px 1px #fff,inset 0 -2px 5px rgb(255 255 255/.6),inset 0 0 0 .5px rgb(255 255 255/.9),0 8px 18px -8px rgb(16 40 110/.4),0 1px 2px rgb(16 40 110/.14);
  --pn-av-ring:rgb(255 255 255/.9);--pn-gel-hi:rgb(255 255 255/.72);--pn-gel-lo:rgb(255 255 255/.34);--pn-gel-rim:#fff;--pn-gel-under:rgb(255 255 255/.5);--pn-gel-edge:rgb(255 255 255/.7);
  --pn-blue:#2f7cf6;--pn-purple:#8b5cf6;--pn-pink:#e9468f;--pn-orange:#f2711c;--pn-green:#22a559;--pn-teal:#0ea5a4;
  --pn-ring-tasks:#f0145a;--pn-ring-focus:#2fbf4f;--pn-ring-meet:#0aa6d8;--pn-danger:#d92d3a;--pn-up:#13803a;--pn-down:#c02631;
  --pn-focus-arc:#f28c00;--pn-focus-ink:#b35f00;--pn-accent-ink:color-mix(in srgb,var(--pn-accent) 88%,#000)}
.pn-root[data-theme="dark"]{color-scheme:dark;--pn-text:#f5f5f7;--pn-text-2:rgb(235 235 245/.7);--pn-text-3:rgb(235 235 245/.55);
  --pn-glass:rgb(26 26 36/.42);--pn-glass-chrome:rgb(28 28 38/.36);--pn-glass-thick:rgb(26 26 30/.88);--pn-solid:#1c1c20;
  --pn-blur:14px;--pn-blur-thick:30px;--pn-sat:175%;--pn-bright:.95;
  --pn-rim-hi:rgb(255 255 255/.85);--pn-rim-mid:rgb(255 255 255/.45);--pn-rim-lo:rgb(255 255 255/.12);--pn-sheen:rgb(255 255 255/.1);--pn-glint:rgb(255 255 255/.13);--pn-ripple:rgb(255 255 255/.5);
  --pn-depth:inset 0 1px 1px rgb(255 255 255/.3),inset 0 -1px 1px rgb(255 255 255/.1),inset 3px 4px 12px -6px rgb(255 255 255/.24),inset -4px -6px 14px -8px rgb(255 255 255/.12),inset 0 -16px 28px -18px rgb(0 0 0/.45);
  --pn-shadow:0 1px 2px rgb(0 0 0/.3),0 24px 48px -22px rgb(0 0 0/.75);--pn-shadow-lift:0 2px 6px rgb(0 0 0/.35),0 28px 56px -20px rgb(0 0 0/.8);
  --pn-fill:rgb(150 150 175/.16);--pn-fill-2:rgb(150 150 175/.26);--pn-fill-hover:rgb(150 150 175/.12);--pn-sep:rgb(255 255 255/.1);--pn-well:rgb(150 150 175/.16);--pn-scrim:rgb(0 0 0/.4);
  --pn-lens:linear-gradient(180deg,rgb(255 255 255/.3),rgb(255 255 255/.1));
  --pn-lens-glow:inset 0 1px 1px rgb(255 255 255/.55),inset 0 -2px 5px rgb(255 255 255/.12),inset 0 0 0 .5px rgb(255 255 255/.3),0 8px 18px -8px rgb(0 0 0/.6);
  --pn-av-ring:rgb(30 32 44/.95);--pn-gel-hi:rgb(255 255 255/.2);--pn-gel-lo:rgb(255 255 255/.07);--pn-gel-rim:rgb(255 255 255/.4);--pn-gel-under:rgb(255 255 255/.06);--pn-gel-edge:rgb(255 255 255/.16);
  --pn-blue:#4b8eff;--pn-purple:#a07cff;--pn-pink:#f2649f;--pn-orange:#ff8a3d;--pn-green:#34c46b;--pn-teal:#22c3c0;
  --pn-ring-tasks:#ff2d6f;--pn-ring-focus:#4ade6b;--pn-ring-meet:#22c3f0;--pn-danger:#ff5a64;--pn-up:#5fd88a;--pn-down:#ff8189;
  --pn-focus-arc:#ffb340;--pn-focus-ink:#ffb340;--pn-accent-ink:color-mix(in srgb,var(--pn-accent) 45%,#fff)}
.pn-t2{color:var(--pn-text-2)}.pn-t3{color:var(--pn-text-3)}.pn-ink{color:var(--pn-accent-ink)}.pn-late{color:var(--pn-danger)}
.pn-num{font-variant-numeric:tabular-nums}
.pn-display{font-family:var(--pn-display)}
.pn-title{font:700 clamp(34px,2.2vw + 14px,58px)/1.02 var(--pn-display);letter-spacing:-.03em}
.pn-word{display:inline-block;overflow:hidden;padding-bottom:.1em;margin-bottom:-.1em;vertical-align:top}
.pn-ch{display:inline-block}

/* glass: thin tint, light frost, a two-edge rim, a sheen and a glint that follows the pointer */
.pn-glass{position:relative;border-radius:30px;
  background:radial-gradient(260px circle at var(--gx,-400px) var(--gy,-400px),var(--pn-glint),transparent 70%),linear-gradient(172deg,var(--pn-sheen) 0%,transparent 34%),var(--pn-glass);
  -webkit-backdrop-filter:blur(var(--pn-blur)) saturate(var(--pn-sat)) brightness(var(--pn-bright));backdrop-filter:blur(var(--pn-blur)) saturate(var(--pn-sat)) brightness(var(--pn-bright));
  box-shadow:var(--pn-depth),var(--pn-shadow)}
.pn-glass::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.25px;pointer-events:none;z-index:1;
  background:conic-gradient(from 300deg,var(--pn-rim-hi) 0deg,var(--pn-rim-lo) 55deg,transparent 90deg,var(--pn-rim-lo) 140deg,var(--pn-rim-mid) 180deg,var(--pn-rim-lo) 220deg,transparent 270deg,var(--pn-rim-lo) 315deg,var(--pn-rim-hi) 360deg);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
.pn-chrome{--pn-glass:var(--pn-glass-chrome)}
.pn-thick{--pn-glass:var(--pn-glass-thick);--pn-blur:var(--pn-blur-thick)}
/* clear glass shows more of the room; tinted (the default) holds the text steadier */
.pn-root[data-glass="clear"][data-theme="light"]{--pn-glass:rgb(255 255 255/.14);--pn-glass-chrome:rgb(255 255 255/.12)}
.pn-root[data-glass="clear"][data-theme="dark"]{--pn-glass:rgb(26 26 36/.2);--pn-glass-chrome:rgb(28 28 38/.18)}
/* reduce transparency: every surface turns opaque (paint only, nothing moves) */
.pn-root[data-solid="true"][data-glass][data-theme]{--pn-glass:var(--pn-solid);--pn-glass-chrome:var(--pn-solid);--pn-glass-thick:var(--pn-solid)}
.pn-root[data-solid="true"] :is(.pn-glass,.pn-stat){-webkit-backdrop-filter:none;backdrop-filter:none}
@media (prefers-reduced-transparency:reduce){.pn-root .pn-glass{-webkit-backdrop-filter:none;backdrop-filter:none;--pn-glass:var(--pn-solid)}}
.pn-stat{position:relative;display:grid;gap:2px;padding:10px 16px;border-radius:18px;min-width:112px;background:var(--pn-glass);
  -webkit-backdrop-filter:blur(var(--pn-blur)) saturate(var(--pn-sat));backdrop-filter:blur(var(--pn-blur)) saturate(var(--pn-sat));box-shadow:var(--pn-shadow),inset 0 1px 0 var(--pn-rim-mid)}
.pn-paper{background:var(--pn-glass-thick);box-shadow:var(--pn-shadow),inset 0 1px 0 var(--pn-rim-mid)}
.pn-lens{background:var(--pn-lens);box-shadow:var(--pn-lens-glow)}

/* buttons */
.pn-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 18px;border-radius:999px;font-size:15px;font-weight:600;white-space:nowrap;transition:background .35s,filter .35s}
.pn-btn svg{width:18px;height:18px;stroke-width:2.1}
.pn-btn-sm{height:34px;padding:0 14px;font-size:14px}
.pn-accent{color:#fff;background:linear-gradient(180deg,rgb(255 255 255/.34) 0%,rgb(255 255 255/.1) 48%,transparent 52%),linear-gradient(180deg,color-mix(in srgb,var(--pn-accent) 82%,#fff),var(--pn-accent) 70%);
  box-shadow:inset 0 1px 1px rgb(255 255 255/.6),inset 0 -2px 4px rgb(0 0 0/.14),inset 0 0 0 .5px rgb(255 255 255/.25),0 10px 22px -10px var(--pn-accent),0 1px 2px rgb(0 0 0/.12);text-shadow:0 1px 1px rgb(0 0 0/.18)}
.pn-accent:hover{filter:brightness(1.06)}
.pn-gel{color:var(--pn-text);background:linear-gradient(180deg,var(--pn-gel-hi),var(--pn-gel-lo));box-shadow:inset 0 1px 1px var(--pn-gel-rim),inset 0 -1px 2px var(--pn-gel-under),inset 0 0 0 .5px var(--pn-gel-edge),0 4px 10px -6px rgb(10 20 60/.3)}
.pn-gel:hover{background:linear-gradient(180deg,var(--pn-gel-hi),var(--pn-gel-hi))}
.pn-ghost{color:var(--pn-accent-ink)}.pn-ghost:hover{background:var(--pn-accent-soft)}
.pn-ibtn{position:relative;display:inline-grid;place-items:center;width:40px;height:40px;border-radius:50%;flex:none;transition:background .35s}
.pn-ibtn:hover,.pn-hover:hover{background:var(--pn-fill-hover)}
.pn-fill{background:var(--pn-fill)}.pn-fill2{background:var(--pn-fill-2)}.pn-well{background:var(--pn-well)}
.pn-seg{background:var(--pn-fill)}
.pn-segbtn{color:var(--pn-text-2);transition:color .4s}.pn-segbtn[aria-pressed="true"]{color:var(--pn-text)}
.pn-input{width:100%;border:0;background:var(--pn-fill);color:var(--pn-text);border-radius:12px;font:inherit;transition:background .35s,box-shadow .35s}
.pn-input:focus{outline:none;background:var(--pn-fill-2);box-shadow:0 0 0 2.5px var(--pn-accent-ink)}
.pn-input::placeholder{color:var(--pn-text-3)}
.pn-bare:focus{outline:none}.pn-bare::-webkit-search-decoration{appearance:none}
.pn-select{appearance:none;background:linear-gradient(45deg,transparent 50%,currentColor 50%) calc(100% - 17px) 50%/5px 5px no-repeat,linear-gradient(135deg,currentColor 50%,transparent 50%) calc(100% - 12px) 50%/5px 5px no-repeat,var(--pn-fill)}
.pn-sep{border-color:var(--pn-sep)}
.pn-check{appearance:none;-webkit-appearance:none;position:relative;width:22px;height:22px;border-radius:50%;margin:0;flex:none;cursor:pointer;border:1.75px solid var(--pn-text-3);display:grid;place-items:center;transition:background .35s,border-color .35s}
.pn-check::after{content:"";width:11px;height:6px;border:solid #fff;border-width:0 0 2.2px 2.2px;transform:translateY(-1px) rotate(-45deg) scale(0);opacity:0;transition:transform .45s cubic-bezier(.22,1,.36,1),opacity .3s}
.pn-check:checked{background:var(--pn-accent);border-color:var(--pn-accent)}
.pn-check:checked::after{transform:translateY(-1px) rotate(-45deg) scale(1);opacity:1}
.pn-check::before{content:"";position:absolute;inset:-9px;border-radius:50%}

/* chips, pills, avatars */
.pn-pchip{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 9px 0 7px;border-radius:999px;background:color-mix(in srgb,var(--hue) 16%,transparent);font:600 12px/1 var(--pn-font);white-space:nowrap;max-width:100%;min-width:0}
.pn-pchip i{width:8px;height:8px;border-radius:50%;background:var(--hue);flex:none}
.pn-pchip span{min-width:0;overflow:hidden;text-overflow:ellipsis}
.pn-picon{display:grid;place-items:center;flex:none;color:#fff;border-radius:30%;background:linear-gradient(150deg,color-mix(in srgb,var(--hue) 62%,#fff),var(--hue) 70%);box-shadow:inset 0 1px 0 rgb(255 255 255/.4),0 6px 14px -8px var(--hue)}
.pn-prio{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 8px;border-radius:7px;font:650 12px/1 var(--pn-font);white-space:nowrap}
.pn-prio svg{width:12px;height:12px;stroke-width:2.4}
.pn-prio-urgent{background:rgb(217 45 58/.14);color:#b0202c}.pn-prio-high{background:rgb(242 113 28/.16);color:#9a4208}.pn-prio-medium{background:rgb(47 124 246/.14);color:#1d55b8}.pn-prio-low{background:var(--pn-fill);color:var(--pn-text-2)}
[data-theme="dark"] .pn-prio-urgent{color:#ff8b92}[data-theme="dark"] .pn-prio-high{color:#ffb27a}[data-theme="dark"] .pn-prio-medium{color:#8fb8ff}
.pn-delta-up{color:var(--pn-up)}.pn-delta-down{color:var(--pn-down)}
.pn-av{border-radius:50%;object-fit:cover;background:var(--pn-fill);flex:none}
.pn-ring{box-shadow:0 0 0 2px var(--pn-av-ring)}
.pn-presence{display:block;border-radius:50%;box-shadow:0 0 0 2px var(--pn-av-ring)}
.pn-p-focus{background:#7d5cff}.pn-p-meeting{background:#ff9f0a}.pn-p-online{background:#30c45c}.pn-p-away{background:#a4a6b4}

/* home */
.pn-home{display:grid;gap:var(--pn-gap);grid-template-columns:minmax(0,1fr);grid-template-areas:"rings" "next" "focus" "tasks" "week" "proj" "people"}
.pn-a-rings{grid-area:rings}.pn-a-next{grid-area:next}.pn-a-focus{grid-area:focus}.pn-a-tasks{grid-area:tasks}.pn-a-week{grid-area:week}.pn-a-proj{grid-area:proj}.pn-a-people{grid-area:people}
@media (min-width:768px){.pn-home{grid-template-columns:repeat(12,minmax(0,1fr));grid-template-areas:
  "rings rings rings rings rings rings tasks tasks tasks tasks tasks tasks" "focus focus focus focus focus focus tasks tasks tasks tasks tasks tasks"
  "next next next next next next week week week week week week" "proj proj proj proj proj proj proj proj proj proj proj proj" "people people people people people people people people people people people people"}}
@media (min-width:1100px){.pn-home{grid-template-areas:
  "rings rings rings rings rings rings tasks tasks tasks tasks tasks tasks" "focus focus focus focus focus focus tasks tasks tasks tasks tasks tasks"
  "next next next next next next week week week week week week" "proj proj proj proj proj proj proj people people people people people"}}
@media (min-width:1360px){.pn-home{grid-template-areas:
  "rings rings rings rings next next next next focus focus focus focus" "tasks tasks tasks tasks tasks week week week week week week week"
  "proj proj proj proj proj proj proj people people people people people"}}
.pn-bar{background:linear-gradient(180deg,rgb(255 255 255/.42),rgb(255 255 255/0) 55%),var(--bar);box-shadow:inset 0 1px 1px rgb(255 255 255/.6),inset 0 -1px 2px rgb(0 0 0/.12),0 8px 16px -10px var(--bar)}
.pn-bar-dim{background:linear-gradient(180deg,rgb(255 255 255/.62),rgb(255 255 255/.34)),var(--bar)}
[data-theme="dark"] .pn-bar-dim{background:linear-gradient(180deg,rgb(0 0 0/.1),rgb(0 0 0/.32)),var(--bar)}
.pn-hproject{display:grid;grid-template-columns:auto minmax(0,1fr) 42px;align-items:center;gap:6px 14px}
.pn-hproject .pn-hbar{grid-column:2/4;grid-row:2}
@media (min-width:860px){.pn-hproject{grid-template-columns:auto minmax(0,1.3fr) minmax(70px,1fr) 42px auto}.pn-hproject .pn-hbar{grid-column:auto;grid-row:auto}}
.pn-next{background:linear-gradient(140deg,color-mix(in srgb,var(--hue) 22%,transparent),color-mix(in srgb,var(--hue) 8%,transparent));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--hue) 26%,transparent)}

/* tasks */
.pn-board{display:grid;grid-auto-flow:column;grid-auto-columns:86%;gap:12px;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x mandatory;margin:-14px -14px -44px;padding:14px 14px 44px;scroll-padding-inline:14px;overscroll-behavior-x:contain}
.pn-board::-webkit-scrollbar{display:none}
.pn-board>*{scroll-snap-align:start}
@media (min-width:768px){.pn-board{grid-auto-columns:minmax(258px,1fr)}}
@media (min-width:1024px){.pn-board{grid-auto-flow:row;grid-template-columns:repeat(4,minmax(224px,1fr));grid-auto-columns:auto;gap:var(--pn-gap);scroll-snap-type:x proximity;margin:-14px calc(-1 * var(--pn-gutter)) -44px;padding:14px var(--pn-gutter) 44px}}
.pn-board.is-dragging{scroll-snap-type:none}
.pn-col-over{box-shadow:var(--pn-depth),var(--pn-shadow),inset 0 0 0 2px color-mix(in srgb,var(--pn-accent-ink) 48%,transparent)}
.pn-dot{display:block;width:10px;height:10px;border-radius:50%;flex:none;background:var(--dot);box-shadow:0 0 0 3px color-mix(in srgb,var(--dot) 22%,transparent)}
.pn-dot-todo{background:transparent;box-shadow:inset 0 0 0 2px var(--pn-text-3)}
.pn-card{position:relative;border-radius:18px;cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.pn-card::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:var(--pn-shadow-lift);opacity:0;transition:opacity .45s}
@media (hover:hover){.pn-card:hover::before{opacity:.8}}
.pn-card .pn-more{opacity:0;transition:opacity .35s,background .35s}
.pn-card:hover .pn-more,.pn-card:focus-within .pn-more,.pn-more[aria-expanded="true"]{opacity:1}
@media (hover:none){.pn-card .pn-more{opacity:1}}
.pn-open::after{content:"";position:absolute;inset:0;z-index:1;border-radius:18px}
.pn-open:focus-visible{outline:none}.pn-open:focus-visible::after{outline:2.5px solid var(--pn-accent-ink);outline-offset:2px}
.pn-lifted{background:var(--pn-solid);cursor:grabbing;box-shadow:var(--pn-shadow-lift),0 30px 46px -20px color-mix(in srgb,var(--pn-accent) 55%,transparent),inset 0 1px 0 var(--pn-rim-mid)}
.pn-slot{border-radius:18px;border:1.5px dashed color-mix(in srgb,var(--pn-accent-ink) 55%,transparent);background:color-mix(in srgb,var(--pn-accent) 8%,transparent)}
.pn-dashed{border:1.5px dashed var(--pn-sep)}
.pn-chip{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 14px 0 11px;border-radius:999px;background:var(--pn-fill);font-size:14.5px;font-weight:600;white-space:nowrap;flex:none;transition:background .35s,color .35s,box-shadow .35s}
.pn-chip:hover{background:var(--pn-fill-2)}
.pn-chip[aria-pressed="true"]{background:var(--pn-accent-soft);color:var(--pn-accent-ink);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--pn-accent-ink) 38%,transparent)}
.pn-hue{display:block;width:10px;height:10px;border-radius:50%;background:var(--hue);box-shadow:0 0 0 3px color-mix(in srgb,var(--hue) 24%,transparent);flex:none}
.pn-hue-all{background:conic-gradient(var(--pn-blue) 0 25%,var(--pn-pink) 0 50%,var(--pn-green) 0 75%,var(--pn-orange) 0);box-shadow:none}
.pn-chips{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 36px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 36px),transparent);padding-right:30px;scrollbar-width:none}
.pn-chips::-webkit-scrollbar{display:none}
@media (min-width:768px){.pn-chips{-webkit-mask-image:none;mask-image:none;padding-right:2px}}
.pn-meter{position:relative;height:5px;border-radius:999px;background:var(--pn-well);overflow:hidden}
.pn-meter i{position:absolute;inset:0;border-radius:inherit;background:var(--hue);transform-origin:0 50%}

/* insights */
.pn-ins{display:grid;gap:var(--pn-gap);grid-template-columns:minmax(0,1fr)}
@media (min-width:1100px){.pn-ins{grid-template-columns:repeat(12,minmax(0,1fr));grid-template-areas:"thru thru thru thru thru thru thru thru proj proj proj proj" "focus focus focus focus focus focus work work work work work work"}
  .pn-a-thru{grid-area:thru}.pn-a-pj{grid-area:proj}.pn-a-fh{grid-area:focus}.pn-a-work{grid-area:work}}
.pn-grid-line{border-top:1px dashed var(--pn-sep)}
.pn-tip{background:var(--pn-solid);box-shadow:var(--pn-shadow),inset 0 0 0 1px var(--pn-sep)}

/* full-template pages */
.pn-locked{display:grid;gap:var(--pn-gap);grid-template-columns:minmax(0,1fr)}
@media (min-width:1280px){.pn-locked{grid-template-columns:minmax(320px,1fr) minmax(0,2fr);min-height:max(520px,calc(100dvh - 236px))}}
.pn-callout{color:#fff;background:radial-gradient(120% 90% at 100% 100%,color-mix(in srgb,var(--pn-accent) 55%,transparent),transparent 62%),linear-gradient(150deg,color-mix(in srgb,var(--pn-accent) 58%,#000) 0%,color-mix(in srgb,var(--pn-accent) 26%,#04050c) 100%);
  box-shadow:inset 0 1px 0 rgb(255 255 255/.28),inset 0 0 0 .5px rgb(255 255 255/.14),0 18px 34px -20px color-mix(in srgb,var(--pn-accent) 70%,#000)}
.pn-sk{background:var(--pn-glass-thick);box-shadow:inset 0 1px 0 var(--pn-rim-mid),0 6px 14px -10px rgb(16 30 90/.35)}
.pn-bone{display:block;border-radius:999px;background:var(--pn-fill-2)}

/* settings: iOS inset grouped cells, switches, wallpaper tiles, accent swatches */
.pn-cell{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:14px;align-items:center}
.pn-cell-main{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 14px;min-height:58px;padding:10px 0;min-width:0}
.pn-cell+.pn-cell .pn-cell-main{border-top:1px solid var(--pn-sep)}
.pn-cell-block{align-items:start}.pn-cell-block>.pn-picon{margin-top:14px}
.pn-cell-block .pn-cell-main{display:grid;justify-content:stretch;gap:14px;padding:14px 0 18px}
@media (max-width:599px){.pn-cell-block .pn-cell-main>.pn-bleed{margin-left:-46px}}
.pn-cinput{flex:1 1 160px;width:auto;max-width:300px;min-height:40px;padding:8px 12px;border:0;border-radius:12px;background:transparent;text-align:right;font:inherit;font-size:15px;color:var(--pn-text-2);transition:background .35s,color .35s,box-shadow .35s}
.pn-cinput:hover{background:var(--pn-fill-hover)}
.pn-cinput:focus{outline:none;background:var(--pn-fill);color:var(--pn-text);box-shadow:0 0 0 2.5px var(--pn-accent-ink)}
.pn-switch{position:relative;width:51px;height:31px;border-radius:999px;flex:none;background:var(--pn-fill-2);transition:background .45s cubic-bezier(.22,1,.36,1)}
.pn-switch::before{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:999px;background:#fff;box-shadow:0 3px 8px rgb(0 0 0/.15),0 1px 1px rgb(0 0 0/.08);transition:transform .45s cubic-bezier(.22,1,.36,1)}
.pn-switch[aria-checked="true"]{background:var(--pn-switch-on,var(--pn-accent))}
.pn-switch[aria-checked="true"]::before{transform:translateX(20px)}
.pn-wps{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:clamp(10px,1vw,14px)}
.pn-wp{display:grid;gap:7px;justify-items:center;min-width:0;border-radius:18px}
.pn-wp:focus-visible{outline-offset:4px}
.pn-wp-art{position:relative;display:block;width:100%;aspect-ratio:4/3;border-radius:16px;overflow:hidden;box-shadow:inset 0 0 0 1px var(--pn-sep),var(--pn-shadow);outline:2.5px solid transparent;outline-offset:3px;transition:outline-color .45s}
.pn-wp[aria-checked="true"] .pn-wp-art{outline-color:var(--pn-accent-ink)}
.pn-wp-art i{position:absolute;display:block;background:var(--pn-glass);box-shadow:inset 0 0 0 .5px var(--pn-rim-mid)}
.pn-wp-tick{position:absolute;right:6px;bottom:6px;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--pn-accent);color:#fff;box-shadow:var(--pn-shadow);opacity:0;transform:scale(.8);transition:opacity .35s,transform .45s cubic-bezier(.22,1,.36,1)}
.pn-wp[aria-checked="true"] .pn-wp-tick{opacity:1;transform:none}
.pn-wp-name{font-size:13px;font-weight:600;color:var(--pn-text-2);transition:color .4s}
.pn-wp[aria-checked="true"] .pn-wp-name{color:var(--pn-text)}
.pn-sws{display:flex;flex-wrap:wrap;gap:8px 10px}
.pn-sw{display:grid;place-items:center;width:44px;height:44px;border-radius:50%}
.pn-sw-dot{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--sw);color:#fff;outline:2.5px solid transparent;outline-offset:3px;transition:outline-color .45s;box-shadow:inset 0 1px 0 rgb(255 255 255/.35),0 4px 10px -4px var(--sw)}
.pn-sw-dot svg{opacity:0;transform:scale(.7);transition:opacity .3s,transform .45s cubic-bezier(.22,1,.36,1)}
.pn-sw[aria-checked="true"] .pn-sw-dot{outline-color:var(--sw)}
.pn-sw[aria-checked="true"] .pn-sw-dot svg{opacity:1;transform:none}
.pn-snav-item{color:var(--pn-text-2);transition:color .4s}.pn-snav-item:hover,.pn-snav-item[aria-current="true"]{color:var(--pn-text)}

/* phone */
.pn-scroll{scrollbar-width:thin;scrollbar-color:var(--pn-fill-2) transparent}
@media (prefers-reduced-motion:reduce){.pn-root *,.pn-root *::before,.pn-root *::after{transition-duration:.01ms!important}}
@media (pointer:coarse){.pn-btn{height:44px}.pn-btn-sm{height:40px}.pn-ibtn{width:44px;height:44px}.pn-chip{height:44px}}
}
`;

/* ------------------------------------------------------------ small parts */
function Avatar({ id, src, size = 28, ring = false, label }: { id: MemberId; src: string; size?: number; ring?: boolean; label?: string }) {
  return <img src={src} alt={label ?? ""} width={size} height={size} draggable={false} className={cx("pn-av", ring && "pn-ring")} style={{ width: size, height: size }} data-who={id} />;
}

function Stack({ ids, img, size = 22, max = 3 }: { ids: MemberId[]; img: PaneImages; size?: number; max?: number }) {
  const shown = ids.slice(0, max);
  const more = ids.length - shown.length;
  return (
    <span className="inline-flex items-center">
      {shown.map((m, i) => (
        <span key={m} className={i ? "-ml-2" : ""}><Avatar id={m} src={img[m]} size={size} ring label={MEMBERS[m].name} /></span>
      ))}
      {more > 0 && (
        <span className="pn-ring -ml-2 inline-grid place-items-center rounded-full text-[11px] font-semibold pn-t2" style={{ width: size, height: size, background: "var(--pn-solid)" }}>+{more}</span>
      )}
    </span>
  );
}

function ProjectChip({ id }: { id: ProjectId }) {
  const p = PROJECTS[id];
  return <span className="pn-pchip" style={hueStyle(p.hue)}><i /><span>{p.name}</span></span>;
}

function PrioPill({ p }: { p: Priority }) {
  return <span className={`pn-prio pn-prio-${p}`}>{p === "urgent" || p === "high" ? <Flag aria-hidden="true" /> : null}{PRIO_NAME[p]}</span>;
}

function ProjectIcon({ id, size = 38 }: { id: ProjectId; size?: number }) {
  const p = PROJECTS[id];
  return <span className="pn-picon" style={hueStyle(p.hue, { width: size, height: size })}><p.Icon aria-hidden="true" style={{ width: size * 0.5, height: size * 0.5 }} strokeWidth={2} /></span>;
}

/** Letters ride up out of a per-word mask; the heading keeps its words in aria-label. */
function RiseTitle({ text, className }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  let n = 0;
  return (
    <h1 className={className} aria-label={text}>
      {words.map((w, wi) => (
        <span key={`${w}-${wi}`}>
          <span className="pn-word" aria-hidden="true">
            {[...w].map((c, ci) => {
              const k = n++;
              return (
                <motion.span key={ci} className="pn-ch" initial={reduce ? false : { y: "110%", opacity: 0 }} animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 1.1, ease: EASE, delay: 0.06 + k * 0.024 }}>{c}</motion.span>
              );
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}

/** A figure that rolls from where it is to where it should be. */
function Count({ value, format = (v: number) => String(Math.round(v)) }: { value: number; format?: (v: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const cur = useRef(0);
  const first = useRef(true);
  const reduce = useReducedMotion();
  const fmt = useRef(format);
  fmt.current = format;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const firstRun = first.current;
    first.current = false;
    if (reduce) { cur.current = value; el.textContent = fmt.current(value); return; }
    // a smooth roll from where it is, no pop: slower on the first count-up, a touch quicker on a change
    const c = animate(cur.current, value, { duration: firstRun ? 1.6 : 1.1, ease: EASE, onUpdate: (v) => { cur.current = v; el.textContent = fmt.current(v); } });
    return () => c.stop();
  }, [value, reduce]);
  return <span ref={ref} className="inline-block pn-num">{format(cur.current)}</span>;
}

/** Glass never fades on opacity (the frost would blank): it GROWS in, a clip in its own rounded shape, and only its contents fade. */
function GlassIn({ i = 0, id, className, style, label, children, inner = "flex h-full min-w-0 flex-col" }: { i?: number; id?: string; className?: string; style?: CSSProperties; label?: string; children: ReactNode; inner?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.section id={id} aria-label={label} className={cx("pn-glass", className)} style={style}
      initial={reduce ? false : { y: 22, scale: 0.98, clipPath: "inset(16% 16% 16% 16% round 30px)" }}
      animate={{ y: 0, scale: 1, clipPath: "inset(-14% -14% -14% -14% round 30px)", transitionEnd: { clipPath: "none" } }}
      transition={{ duration: 1, ease: EASE, delay: 0.14 + i * 0.07 }}>
      <motion.div className={inner} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: EASE, delay: 0.34 + i * 0.07 }}>
        {children}
      </motion.div>
    </motion.section>
  );
}

function Card({ i, title, sub, tools, className, children, label }: { i: number; title: string; sub?: ReactNode; tools?: ReactNode; className?: string; children: ReactNode; label?: string }) {
  return (
    <GlassIn i={i} className={cx("min-w-0 p-4 sm:p-[clamp(16px,.6vw+12px,22px)]", className)} label={label ?? title}>
      <div className="mb-3.5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="pn-display text-[17px] leading-tight font-[650] tracking-[-0.01em]">{title}</h2>
          {sub ? <p className="pn-t2 mt-0.5 text-[13.5px]">{sub}</p> : null}
        </div>
        {tools ? <div className="ml-auto flex flex-none items-center gap-1.5">{tools}</div> : null}
      </div>
      {children}
    </GlassIn>
  );
}

function Seg<T extends string>({ label, options, value, onChange, small, full }: { label: string; options: { v: T; l: ReactNode }[]; value: T; onChange: (v: T) => void; small?: boolean; full?: boolean }) {
  const id = useId();
  return (
    <div role="group" aria-label={label} className={cx("pn-seg relative inline-flex flex-none rounded-full p-[3px]", full && "flex w-full")}>
      {options.map((o) => (
        <button key={o.v} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)}
          className={cx("pn-ctl pn-segbtn relative isolate inline-flex items-center justify-center gap-1.5 rounded-full font-semibold whitespace-nowrap", small ? "h-7 px-[11px] text-[13px]" : "h-[34px] px-3.5 text-sm", full && "flex-1 px-1.5")}>
          {value === o.v && <motion.span layoutId={`${id}-pill`} className="pn-lens absolute inset-0 -z-10 rounded-full" transition={SPRING} />}
          {o.l}
        </button>
      ))}
    </div>
  );
}

function StatTile({ i, label, children }: { i: number; label: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className="pn-stat min-w-0" initial={reduce ? false : { y: 14, clipPath: "inset(20% 20% 20% 20% round 18px)" }}
      animate={{ y: 0, clipPath: "inset(-30% -30% -30% -30% round 18px)", transitionEnd: { clipPath: "none" } }} transition={{ duration: 1, ease: EASE, delay: 0.22 + i * 0.07 }}>
      <dt className="pn-t2 text-[12.5px] font-[560]">{label}</dt>
      <dd className="pn-display m-0 flex items-baseline text-[21px] leading-[1.1] font-bold tracking-[-0.02em] sm:text-[23px]">{children}</dd>
    </motion.div>
  );
}

function Head({ title, sub, stats, actions, reserve }: { title: string; sub: string; stats?: ReactNode; actions?: ReactNode; reserve: number }) {
  return (
    <header className="mb-[clamp(18px,1.6vw,24px)] grid gap-3 lg:gap-[clamp(14px,1.2vw,18px)]">
      <div className="flex min-h-[60px] items-center" style={{ paddingRight: reserve }}>
        <div className="min-w-0">
          <RiseTitle key={title} text={title} className="pn-title m-0" />
          <motion.p key={sub} className="pn-t2 mt-2 text-[clamp(14px,.3vw+13px,17px)] font-medium" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}>{sub}</motion.p>
        </div>
      </div>
      {stats || actions ? (
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between">
          <dl className="m-0 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap [&:has(>:nth-child(3):last-child)]:grid-cols-3">{stats}</dl>
          <div className="flex flex-wrap items-center gap-2.5 [&>.pn-btn]:flex-1 sm:[&>.pn-btn]:flex-none">{actions}</div>
        </div>
      ) : null}
    </header>
  );
}

function Wall({ uid }: { uid: string }) {
  const u = (n: string) => `url(#${uid}-${n})`;
  const grad = (id: string, a: string, b: string, x2 = 1, y2 = 1) => (
    <linearGradient id={`${uid}-${id}`} x1="0" y1="0" x2={x2} y2={y2}>
      <stop offset="0" style={{ stopColor: `var(${a})` }} />
      <stop offset="1" style={{ stopColor: `var(${b})` }} />
    </linearGradient>
  );
  const BUB: [number, number, number][] = [[1180, 640, 92], [300, 250, 46], [1430, 830, 62], [930, 330, 28], [520, 880, 38], [1040, 380, 18], [170, 560, 24], [1490, 360, 42], [905, 705, 14], [640, 430, 10], [80, 900, 30], [1540, 520, 16]];
  return (
    <svg className="block h-full w-full" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        {grad("bg", "--w-bg1", "--w-bg2")}
        {grad("a", "--w-a1", "--w-a2", 0.8, 1)}
        {grad("b", "--w-b1", "--w-b2", 1, 0.2)}
        {grad("c", "--w-c1", "--w-c2", 1, 0)}
        {grad("d", "--w-d1", "--w-d2", 0.2, 1)}
        <radialGradient id={`${uid}-bub`} cx=".38" cy=".32" r=".72"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".68" stopColor="#fff" stopOpacity=".07" /><stop offset="1" stopColor="#fff" stopOpacity=".42" /></radialGradient>
      </defs>
      <rect width="1600" height="1000" fill={u("bg")} />
      <path d="M0 0H1180C1090 150 900 230 690 270C460 315 230 380 0 520Z" fill={u("a")} />
      <path d="M1600 0V470C1490 520 1330 470 1250 360C1170 250 1210 110 1300 0Z" fill={u("d")} />
      <path d="M0 700C240 560 500 500 800 540C1100 580 1350 470 1600 300V1000H0Z" fill={u("b")} />
      <path d="M0 768C280 648 560 608 840 648C1120 688 1360 598 1600 448V478C1360 628 1120 720 840 684C560 648 280 688 0 808Z" fill="#fff" fillOpacity=".16" style={{ opacity: "var(--w-line, 1)" }} />
      <path d="M0 860C280 760 600 770 900 840C1180 905 1420 860 1600 760V1000H0Z" fill={u("c")} />
      <g fill="none" stroke="#fff" strokeLinecap="round" style={{ opacity: "var(--w-line, 1)" }}>
        <path d="M1180 0C1090 150 900 230 690 270C460 315 230 380 0 520" strokeOpacity=".5" strokeWidth="2.5" />
        <path d="M0 700C240 560 500 500 800 540C1100 580 1350 470 1600 300" strokeOpacity=".62" strokeWidth="3" />
        <path d="M0 860C280 760 600 770 900 840C1180 905 1420 860 1600 760" strokeOpacity=".5" strokeWidth="2.5" />
        <path d="M1600 470C1490 520 1330 470 1250 360C1170 250 1210 110 1300 0" strokeOpacity=".45" strokeWidth="2" />
        <path d="M0 735C260 600 520 552 820 590C1110 628 1360 528 1600 372" strokeOpacity=".22" strokeWidth="1.5" />
      </g>
      <g style={{ opacity: "var(--w-bub, 1)" }}>
        {BUB.map(([x, y, r]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r={r} fill={u("bub")} stroke="#fff" strokeOpacity=".55" strokeWidth={r > 30 ? 2 : 1.4} />
            <ellipse cx={x - r * 0.36} cy={y - r * 0.42} rx={r * 0.3} ry={r * 0.13} transform={`rotate(-32 ${x - r * 0.36} ${y - r * 0.42})`} fill="#fff" fillOpacity=".75" />
          </g>
        ))}
      </g>
    </svg>
  );
}

function BrandMark() {
  return (
    <span className="grid size-[38px] flex-none place-items-center rounded-xl text-white" style={{ background: "linear-gradient(145deg,color-mix(in srgb,var(--pn-accent) 70%,#fff),var(--pn-accent))", boxShadow: "inset 0 1px 0 rgb(255 255 255/.45),0 6px 14px -6px var(--pn-accent)" }}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5.5" /><path d="M3.8 12.5c3.4-1.6 6.4-1.6 9 0s5.2 1.6 7.4 0" /></svg>
    </span>
  );
}

/* ------------------------------------------------------------------ island
   One black capsule: the running focus timer and every notification. It
   stretches on a spring between its shapes; its contents cross-fade. */
function Island({ mode, note, run, wide, width, onOpen, onClose, onPause, onAdd, onStop, onUndo }: {
  mode: "hidden" | "compact" | "note" | "full"; note: Note | null; run: FocusRun | null; wide: boolean; width: number;
  onOpen: () => void; onClose: () => void; onPause: () => void; onAdd: () => void; onStop: () => void; onUndo: () => void;
}) {
  const W = Math.max(width, 120);
  const size: Record<typeof mode, [number, number]> = { hidden: [120, 34], compact: [wide ? 204 : 128, 38], note: [Math.min(384, W), 62], full: [Math.min(440, W), 168] };
  const [w, h] = size[mode];
  const x = wide ? W - w : mode === "compact" ? 0 : (W - w) / 2;
  const y = mode === "compact" || mode === "hidden" ? (wide ? 11 : 5) : 0;
  const prog = run ? 1 - run.left / run.total : 0;
  const ring = (s: number, sw: number) => {
    const r = (s - sw) / 2, c = 2 * Math.PI * r;
    return (
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} className="flex-none -rotate-90" aria-hidden="true">
        <circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke="rgb(255 179 64/.28)" strokeWidth={sw} />
        <circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke="#ffb340" strokeWidth={sw} strokeLinecap="round" strokeDasharray={`${c * prog} ${c}`} style={{ transition: "stroke-dasharray .9s linear" }} />
      </svg>
    );
  };
  const time = run ? fmtTimer(run.left) : "";
  return (
    <motion.div className="absolute top-0 left-0 overflow-hidden bg-black text-white" initial={false}
      animate={{ width: w, height: h, x, y, borderRadius: mode === "full" ? 36 : h / 2, opacity: mode === "hidden" ? 0 : 1, scale: mode === "hidden" ? 0.96 : 1 }}
      transition={{ type: "spring", bounce: 0, duration: 0.65, opacity: { duration: 0.35, ease: EASE } }}
      style={{ pointerEvents: mode === "hidden" ? "none" : "auto", boxShadow: "0 12px 30px -12px rgb(0 0 0/.5)" }}>
      <AnimatePresence initial={false}>
        {mode === "compact" && run && (
          <motion.button key="c" type="button" onClick={onOpen} aria-label={`Cronômetro de treino, faltam ${time}. Abrir controles`} className="absolute inset-0 flex items-center gap-2 pr-3.5 pl-2 text-left text-sm font-semibold text-white"
            initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2, duration: 0.4, ease: EASE } }} exit={{ opacity: 0, transition: { duration: 0.18 } }}>
            {ring(24, 3)}
            {wide && <span className="flex-1">Treino</span>}
            <span className={cx("pn-num font-[650]", !wide && "flex-1 text-right")} style={{ color: run.paused ? "rgb(255 255 255/.6)" : "#ffb340" }}>{time}</span>
          </motion.button>
        )}
        {mode === "note" && note && (
          <motion.div key={`n${note.id}`} role="status" className="absolute inset-0 flex items-center gap-3 px-3"
            initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2, duration: 0.4, ease: EASE } }} exit={{ opacity: 0, transition: { duration: 0.18 } }}>
            <span className="grid size-9 flex-none place-items-center rounded-full" style={note.tone === "ok" ? { background: "#30d158", color: "#00230b" } : { background: "#6e6af0", color: "#fff" }}>
              {note.tone === "ok" ? <Check className="size-[19px]" strokeWidth={2.4} aria-hidden="true" /> : <Info className="size-[19px]" strokeWidth={2.2} aria-hidden="true" />}
            </span>
            <span className="line-clamp-2 min-w-0 flex-1 text-[14.5px] leading-tight font-[560]">{note.text}</span>
            {note.undo && <button type="button" onClick={onUndo} className="pn-ctl relative h-[34px] flex-none rounded-full px-3.5 text-sm font-[650] text-white" style={{ background: "rgb(255 255 255/.18)" }}>Desfazer</button>}
          </motion.div>
        )}
        {mode === "full" && run && (
          <motion.div key="f" role="group" aria-label="Cronômetro de treino" className="absolute inset-0 flex flex-col justify-between px-[22px] pt-5 pb-[18px]"
            initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.22, duration: 0.4, ease: EASE } }} exit={{ opacity: 0, transition: { duration: 0.18 } }}>
            <div className="flex items-center gap-3.5">
              {ring(34, 4)}
              <div className="grid min-w-0 flex-1">
                <small className="text-[13px]" style={{ color: "rgb(255 255 255/.62)" }}>{run.paused ? "Pausado" : "Treinando"}</small>
                <span className="truncate text-base font-semibold">{run.task ?? `${Math.round(run.total / 60)} minutos de treino`}</span>
              </div>
              <button type="button" onClick={onClose} aria-label="Recolher cronômetro" className="pn-ctl relative grid size-9 flex-none place-items-center rounded-full" style={{ background: "rgb(255 255 255/.14)" }}><X className="size-4" aria-hidden="true" /></button>
            </div>
            <div className="flex items-end justify-between gap-3">
              <span className="pn-display pn-num text-[40px] leading-none font-semibold tracking-[-0.02em]" style={{ color: run.paused ? "rgb(255 255 255/.6)" : "#ffb340" }}>{time}</span>
              <div className="flex items-center gap-2.5">
                <button type="button" onClick={onPause} aria-label={run.paused ? "Continuar" : "Pausar"} className="pn-ctl relative grid size-11 place-items-center rounded-full" style={{ background: "rgb(255 179 64/.24)", color: "#ffb340" }}>
                  {run.paused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
                </button>
                <button type="button" onClick={onAdd} className="pn-ctl relative h-11 rounded-full px-4 text-[14.5px] font-semibold text-white" style={{ background: "rgb(255 255 255/.16)" }}>+5 min</button>
                <button type="button" onClick={onStop} aria-label="Encerrar treino" className="pn-ctl relative grid size-11 place-items-center rounded-full" style={{ background: "rgb(255 69 58/.24)", color: "#ff6961" }}><Square className="size-[18px]" aria-hidden="true" /></button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ------------------------------------------------------------------- home */
interface HomeProps {
  tasks: Task[]; img: PaneImages; today: Date; nowH: number; firstName: string; reserve: number;
  focusMin: number; run: FocusRun | null; focusLen: number; setFocusLen: (n: number) => void;
  onStart: (task: string | null) => void; onPause: () => void; onStop: () => void;
  onToggle: (id: string, done: boolean) => void; onOpen: (id: string) => void; onNew: () => void;
  onProject: (p: ProjectId) => void; notify: (t: string, tone?: "ok" | "info") => void; go: (v: View) => void;
}

function Rings({ done, goal, focusMin, met, meetings }: { done: number; goal: number; focusMin: number; met: number; meetings: number }) {
  const reduce = useReducedMotion();
  const rows = [
    { k: "tasks", r: 56, v: done / goal, label: "Metas", val: <><Count value={done} /><small className="pn-t2 ml-1 text-sm font-semibold">/ {goal}</small></> },
    { k: "focus", r: 41, v: focusMin / 120, label: "Treino", val: <><Count value={focusMin} format={(v) => fmtHours(v)} /><small className="pn-t2 ml-1 text-sm font-semibold">/ 2h</small></> },
    { k: "meet", r: 26, v: meetings ? met / meetings : 0, label: "Aulas", val: <><Count value={met} /><small className="pn-t2 ml-1 text-sm font-semibold">/ {meetings}</small></> },
  ];
  return (
    <div className="flex flex-1 items-center justify-center gap-[clamp(14px,1.6vw,26px)]">
      <svg viewBox="0 0 136 136" className="w-[clamp(120px,9vw,150px)] flex-none -rotate-90" role="img" aria-label={`Hoje: ${done} de ${goal} metas, ${fmtHours(focusMin)} de treino, ${met} de ${meetings} aulas`}>
        {rows.map((g, i) => {
          const C = 2 * Math.PI * g.r;
          const v = clamp(g.v, 0.012, 1);
          return (
            <g key={g.k} style={{ stroke: `var(--pn-ring-${g.k})` }}>
              <circle cx="68" cy="68" r={g.r} fill="none" strokeWidth="13" opacity=".2" />
              <motion.circle cx="68" cy="68" r={g.r} fill="none" strokeWidth="13" strokeLinecap="round"
                initial={reduce ? false : { strokeDasharray: `0 ${C}` }} animate={{ strokeDasharray: `${C * v} ${C}` }}
                transition={{ duration: 1.9, ease: INOUT, delay: 0.5 + i * 0.14 }} />
            </g>
          );
        })}
      </svg>
      <dl className="m-0 grid min-w-0 gap-3">
        {rows.map((g) => (
          <div key={g.k} className="grid gap-px border-l-[3px] pl-3" style={{ borderColor: `var(--pn-ring-${g.k})` }}>
            <dt className="pn-t2 text-[13px] font-semibold">{g.label}</dt>
            <dd className="pn-display m-0 text-[22px] leading-[1.1] font-bold tracking-[-0.02em] whitespace-nowrap">{g.val}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function RealHome({ r, reserve }: { r: PainelPagina; reserve: number }) {
  return (
    <div>
      <Head title={r.titulo} sub={r.sub} reserve={reserve}
        stats={<>{r.stats.map((s, i) => <StatTile key={s.label} i={i} label={s.label}>{s.valor}</StatTile>)}</>} />
      <div className="grid gap-[clamp(12px,1vw,16px)] lg:grid-cols-2">
        {r.listas.map((l, i) => (
          <Card key={l.titulo} i={i + 3} title={l.titulo} sub={l.sub}
            tools={l.acao && <a href={l.acao.href} className="pn-ctl pn-btn h-9 rounded-full px-3.5 text-sm font-semibold">{l.acao.label}</a>}>
            {l.itens.length ? (
              <ul className="m-0 grid list-none gap-0.5 p-0">
                {l.itens.map((it, j) => {
                  const body = (
                    <>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-[600]">{it.a}</span>
                        {it.b && <span className="pn-t2 block text-[13.5px] [overflow-wrap:anywhere]">{it.b}</span>}
                        {it.pct !== undefined && <span className="pn-fill mt-1.5 block h-2 overflow-hidden rounded-full" role="presentation"><span className="block h-full rounded-full" style={{ width: `${Math.round(Math.min(1, Math.max(0, it.pct)) * 100)}%`, background: "var(--pn-accent-ink)" }} /></span>}
                      </span>
                      {it.tag && <span className="pn-ink flex-none rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold" style={{ background: "var(--pn-accent-soft)" }}>{it.tag}</span>}
                    </>
                  );
                  const cls = "flex items-center gap-3 rounded-[14px] px-2.5 py-2";
                  return <li key={j}>{it.href ? <a href={it.href} className={cx(cls, "pn-ctl hover:bg-white/10")}>{body}</a> : <div className={cls}>{body}</div>}</li>;
                })}
              </ul>
            ) : <p className="pn-t2 m-0 text-[15px]">{l.vazio}</p>}
          </Card>
        ))}
      </div>
    </div>
  );
}

const DIAS_SEM = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
const isoDe = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** The account's lessons as a month calendar (days in a 7-column grid) beside the chosen day's timeline. */
function AgendaReal({ r, reserve }: { r: PainelReal["agenda"]; reserve: number }) {
  const hoje = isoDe(new Date());
  const [mes, setMes] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [dia, setDia] = useState(hoje);
  const porDia = new Map<string, PainelEvento[]>();
  for (const e of r.eventos) porDia.set(e.dia, [...(porDia.get(e.dia) ?? []), e]);
  const inicio = new Date(mes); inicio.setDate(1 - ((mes.getDay() + 6) % 7)); // grid starts on the Monday on or before the 1st
  const dias = Array.from({ length: 42 }, (_, i) => { const d = new Date(inicio); d.setDate(inicio.getDate() + i); return d; });
  const doDia = porDia.get(dia) ?? [];
  const titulo = mes.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const mudar = (n: number) => setMes(new Date(mes.getFullYear(), mes.getMonth() + n, 1));
  const diaLongo = new Date(`${dia}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  return (
    <div>
      <Head title={r.titulo} sub={r.sub} reserve={reserve}
        stats={<>{r.stats.map((s, i) => <StatTile key={s.label} i={i} label={s.label}>{s.valor}</StatTile>)}</>}
        actions={r.acao && <a href={r.acao.href} className="pn-ctl pn-btn pn-accent h-10 rounded-full px-4 text-sm font-semibold">{r.acao.label}</a>} />
      <div className="grid gap-[clamp(12px,1vw,16px)] lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card i={3} title={titulo.charAt(0).toUpperCase() + titulo.slice(1)} tools={
          <span className="pn-fill flex items-center gap-1 rounded-full p-[3px]">
            <button type="button" onClick={() => mudar(-1)} aria-label="Mês anterior" className="pn-ctl grid h-8 w-8 place-items-center rounded-full hover:bg-white/30">‹</button>
            <button type="button" onClick={() => { const d = new Date(); setMes(new Date(d.getFullYear(), d.getMonth(), 1)); setDia(hoje); }} className="pn-ctl pn-lens h-8 rounded-full px-3 text-[13px] font-semibold">Hoje</button>
            <button type="button" onClick={() => mudar(1)} aria-label="Próximo mês" className="pn-ctl grid h-8 w-8 place-items-center rounded-full hover:bg-white/30">›</button>
          </span>}>
          <div className="grid grid-cols-7 gap-1 pb-2">{DIAS_SEM.map((d) => <span key={d} className="pn-t3 text-center text-[12px] font-semibold uppercase">{d}</span>)}</div>
          <div className="grid grid-cols-7 gap-1">
            {dias.map((d) => {
              const iso = isoDe(d), ev = porDia.get(iso) ?? [], fora = d.getMonth() !== mes.getMonth();
              return (
                <button key={iso} type="button" onClick={() => setDia(iso)} aria-pressed={dia === iso} aria-label={`${d.getDate()}, ${ev.length} aula${ev.length === 1 ? "" : "s"}`}
                  className={cx("pn-ctl relative flex min-h-[58px] flex-col items-stretch gap-[3px] rounded-[12px] p-1.5 text-left sm:min-h-[72px]", dia === iso ? "pn-lens" : "pn-fill", fora && "opacity-45")}>
                  <span className={cx("grid size-6 place-items-center rounded-full text-[12.5px] font-semibold", iso === hoje && "pn-accent")}>{d.getDate()}</span>
                  {ev.slice(0, 3).map((e, k) => <span key={k} className={cx("h-[5px] rounded-full", k > 1 && "hidden sm:block")} style={{ background: hv(e.cor) }} />)}
                  {ev.length > 3 && <span className="pn-t3 text-[11px] leading-none font-semibold">+{ev.length - 3}</span>}
                </button>
              );
            })}
          </div>
        </Card>
        <Card i={4} title={diaLongo.charAt(0).toUpperCase() + diaLongo.slice(1)} sub={doDia.length ? `${doDia.length} aula${doDia.length === 1 ? "" : "s"}` : undefined}>
          {doDia.length ? (
            <ul className="m-0 grid list-none gap-2 p-0">
              {doDia.map((e, k) => {
                const body = (
                  <>
                    <span className="pn-t2 w-11 flex-none text-[13px] font-semibold tabular-nums">{e.hora}</span>
                    <span className="flex min-w-0 flex-1 items-center gap-2 rounded-[12px] py-2 pr-2 pl-3" style={{ background: `color-mix(in srgb,${hv(e.cor)} 16%,transparent)`, boxShadow: `inset 3px 0 0 ${hv(e.cor)}` }}>
                      <span className="min-w-0 flex-1"><span className="block truncate font-[600]">{e.titulo}</span><span className="pn-t2 block text-[13px] [overflow-wrap:anywhere]">{e.sub}</span></span>
                      {e.tag && <span className="pn-ink flex-none rounded-full px-2 py-0.5 text-[12px] font-semibold" style={{ background: "var(--pn-accent-soft)" }}>{e.tag}</span>}
                    </span>
                  </>
                );
                return <li key={k}>{e.href ? <a href={e.href} className="pn-ctl flex items-center gap-2">{body}</a> : <div className="flex items-center gap-2">{body}</div>}</li>;
              })}
            </ul>
          ) : <p className="pn-t2 m-0 text-[15px]">Nenhuma aula nesse dia.</p>}
          {r.listas[1]?.itens.length ? (
            <div className="pn-sep mt-4 border-t pt-3">
              <p className="pn-t2 m-0 mb-2 text-[13px] font-semibold">{r.listas[1].titulo}</p>
              {r.listas[1].itens.slice(0, 4).map((it, j) => <a key={j} href={it.href} className="pn-ctl flex items-center justify-between gap-2 rounded-[10px] px-1 py-1.5 text-[14px] hover:bg-white/20"><span className="truncate">{it.a}</span>{it.tag && <span className="pn-ink text-[12px] font-semibold">{it.tag}</span>}</a>)}
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}

function HomeView(p: HomeProps) {
  const reduce = useReducedMotion();
  const mine = p.tasks.filter((t) => t.who === "lin" && (t.due <= 0 || t.doneDay === 0))
    .sort((a, b) => Number(a.status === "done") - Number(b.status === "done") || a.due - b.due || a.order - b.order);
  const doneToday = mine.filter((t) => t.status === "done").length;
  const goal = Math.max(mine.length, 1);
  const late = mine.filter((t) => t.status !== "done" && t.due < 0).length;
  const left = mine.filter((t) => t.status !== "done").length;
  const meetings = EVENTS.length;
  const met = EVENTS.filter((e) => e.s + e.m / 60 <= p.nowH).length;
  const upcoming = EVENTS.filter((e) => e.s + e.m / 60 > p.nowH);
  const next = upcoming[0];
  const [people, setPeople] = useState<"team" | "activity">("team");
  const [focusTask, setFocusTask] = useState("");
  const options = mine.filter((t) => t.status !== "done");

  const ti = (p.today.getDay() + 6) % 7;
  const teamToday = 7 + p.tasks.filter((t) => t.doneDay === 0).length;
  const BASE = [16, 21, 14, 19, 17, 6, 3];
  const week = BASE.map((v, i) => (i < ti ? v : i === ti ? teamToday : 0));
  const weekSum = week.reduce((a, b) => a + b, 0);
  const lastWeek = Math.round(weekSum / 1.12);
  const delta = Math.round(((weekSum - lastWeek) / lastWeek) * 100);
  const wMax = Math.max(...week, 10);
  const [hot, setHot] = useState<number | null>(null);

  const projList = PROJECT_IDS.map((id) => {
    const inB = p.tasks.filter((t) => t.project === id);
    const d = inB.filter((t) => t.status === "done").length;
    return { id, pr: (PROJECTS[id].base[0] + d) / (PROJECTS[id].base[1] + inB.length) };
  });

  const others = (["nia", "omar", "kwame", "ines", "elise", "haruto"] as MemberId[]).map((m) => MEMBERS[m]);
  const DIAL_R = 62, DIAL_C = 2 * Math.PI * DIAL_R;
  const runProg = p.run ? 1 - p.run.left / p.run.total : 0;
  const greet = p.nowH < 12 ? "Bom dia" : p.nowH < 18 ? "Boa tarde" : "Boa noite";
  const dateLine = p.today.toLocaleDateString("pt-BR", { weekday: "long", month: "long", day: "numeric" });
  const toMin = (h: number) => Math.max(0, Math.round((h - p.nowH) * 60));
  const countdown = (h: number) => { const m = toMin(h); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };

  return (
    <div>
      <Head title={`${greet}, ${p.firstName}`} reserve={p.reserve}
        sub={`${dateLine} · ${meetings - met} aula${meetings - met === 1 ? "" : "s"} e ${left} meta${left === 1 ? "" : "s"} para hoje`}
        stats={<>
          <StatTile i={0} label="Feitas hoje"><Count value={doneToday} /><small className="pn-t2 ml-1 text-sm font-semibold">/ {goal}</small></StatTile>
          <StatTile i={1} label="Treino hoje"><Count value={p.focusMin} format={(v) => fmtHours(v)} /></StatTile>
          <StatTile i={2} label="Atrasadas"><span className={late ? "pn-late" : ""}><Count value={late} /></span></StatTile>
        </>}
        actions={<>
          <button type="button" onClick={p.onNew} className="pn-ctl pn-btn pn-gel"><Plus aria-hidden="true" />Nova meta</button>
          <button type="button" onClick={() => (p.run ? p.notify("Já tem um treino em andamento", "info") : p.onStart(null))} className="pn-ctl pn-btn pn-accent"><Play aria-hidden="true" />Treino {p.focusLen}m</button>
        </>} />

      <div className="pn-home">
        <Card i={0} className="pn-a-rings" title="Hoje" sub="Feche seus anéis"><Rings done={doneToday} goal={goal} focusMin={p.focusMin} met={met} meetings={meetings} /></Card>

        <Card i={1} className="pn-a-next" title="Próxima aula" tools={<button type="button" onClick={() => p.go("calendar")} className="pn-ctl pn-btn pn-btn-sm pn-ghost">Agenda</button>}>
          {next ? (
            <div className="grid gap-2.5">
              <div className="pn-next grid gap-1.5 rounded-[20px] p-4" style={hueStyle(next.hue)}>
                <span className="pn-t2 flex items-center gap-1.5 text-[13px] font-[650]">
                  {p.nowH >= next.s ? <><i className="size-2 rounded-full" style={{ background: "#e5303c", boxShadow: "0 0 0 4px rgb(229 48 60/.2)" }} />Agora</> : <>em <b className="font-bold" style={{ color: "var(--pn-text)" }}>{countdown(next.s)}</b></>}
                </span>
                <span className="pn-display text-[19px] leading-tight font-[650] tracking-[-0.01em]">{next.t}</span>
                <span className="pn-t2 text-sm">{fmtClock(next.s)} – {fmtClock(next.s + next.m / 60)} · {next.place}</span>
                <span className="mt-1.5 flex items-center justify-between gap-2">
                  <Stack ids={next.who} img={p.img} size={28} max={4} />
                  {next.place === "WhatsApp" && <button type="button" onClick={() => p.notify(`Abrindo o WhatsApp para “${next.t}”…`, "info")} className="pn-ctl pn-btn pn-btn-sm pn-accent"><MessageCircle aria-hidden="true" />Abrir</button>}
                </span>
              </div>
              <ul className="m-0 grid list-none p-0">
                {upcoming.slice(1, 4).map((e) => (
                  <li key={e.t} className="flex items-center gap-2.5 rounded-xl px-1.5 py-[9px] text-[14.5px]">
                    <i className="h-5 w-1 flex-none rounded" style={{ background: `var(--pn-${e.hue})` }} />
                    <span className="min-w-0 flex-1 truncate font-[550]">{e.t}</span>
                    <time className="pn-t2 pn-num text-[13.5px]">{fmtClock(e.s)}</time>
                  </li>
                ))}
              </ul>
            </div>
          ) : <p className="pn-t2 py-6 text-center">Sem mais aulas hoje. Agenda livre.</p>}
        </Card>

        <Card i={2} className="pn-a-focus" title="Treino"
          tools={<span style={{ visibility: p.run ? "hidden" : "visible" }}><Seg small label="Duração do treino" value={String(p.focusLen)} onChange={(v) => p.setFocusLen(Number(v))} options={[{ v: "15", l: "15m" }, { v: "25", l: "25m" }, { v: "50", l: "50m" }]} /></span>}>
          <div className="grid flex-1 content-between gap-3.5">
            <div className="flex items-center gap-[clamp(14px,1.2vw,20px)]">
              <motion.div className="relative aspect-square w-[clamp(104px,7.5vw,124px)] flex-none" key={p.run ? "on" : "off"} initial={reduce || !p.run ? false : { opacity: 0.6, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: EASE }}>
                <svg viewBox="0 0 150 150" className="size-full -rotate-90" aria-hidden="true">
                  <circle cx="75" cy="75" r={DIAL_R} fill="none" strokeWidth="11" style={{ stroke: "var(--pn-well)" }} />
                  <circle cx="75" cy="75" r={DIAL_R} fill="none" strokeWidth="11" strokeLinecap="round" strokeDasharray={DIAL_C} strokeDashoffset={DIAL_C * (1 - runProg)} style={{ stroke: "var(--pn-focus-arc)", transition: "stroke-dashoffset 1s linear" }} />
                </svg>
                <div className="absolute inset-0 grid place-content-center text-center">
                  <b className="pn-display pn-num text-[clamp(24px,1.6vw,28px)] leading-none font-[650] tracking-[-0.02em]" style={{ color: p.run ? (p.run.paused ? "var(--pn-text-2)" : "var(--pn-focus-ink)") : undefined }}>{p.run ? fmtTimer(p.run.left) : `${p.focusLen}:00`}</b>
                  <small className="pn-t2 mt-[3px] text-xs font-semibold">{p.run ? (p.run.paused ? "Pausado" : "Treinando") : "Pronto"}</small>
                </div>
              </motion.div>
              <div className="min-w-0 flex-1">
                {p.run ? (
                  <div className="grid gap-2">
                    <span className="pn-t2 text-[12.5px] font-semibold">Treinando</span>
                    <p className="m-0 line-clamp-2 text-[15px] leading-snug font-semibold">{p.run.task ?? `${Math.round(p.run.total / 60)} minutos de treino`}</p>
                    <div className="flex gap-2">
                      <button type="button" onClick={p.onPause} className="pn-ctl pn-btn pn-btn-sm pn-gel flex-1">{p.run.paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}{p.run.paused ? "Continuar" : "Pausar"}</button>
                      <button type="button" onClick={p.onStop} className="pn-ctl pn-btn pn-btn-sm pn-gel flex-1"><Square aria-hidden="true" />Encerrar</button>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    <label className="grid min-w-0 gap-[5px]">
                      <span className="pn-t2 text-[12.5px] font-semibold">Treinar</span>
                      <select value={focusTask} onChange={(e) => setFocusTask(e.target.value)} className="pn-input pn-select min-h-10 truncate py-2 pr-8 pl-3 text-sm">
                        <option value="">Treino livre</option>
                        {options.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                      </select>
                    </label>
                    <button type="button" onClick={() => p.onStart(options.find((t) => t.id === focusTask)?.title ?? null)} className="pn-ctl pn-btn pn-accent w-full"><Play aria-hidden="true" />Começar treino</button>
                  </div>
                )}
              </div>
            </div>
            <div className="pn-fill grid gap-[7px] rounded-2xl px-3.5 py-3">
              <div className="pn-t2 flex items-baseline justify-between gap-2.5 text-[13px] font-[560]"><span>Treinado hoje</span><b className="pn-num text-sm font-[650]" style={{ color: "var(--pn-text)" }}>{fmtHours(p.focusMin)}</b></div>
              <span className="pn-well relative block h-1.5 overflow-hidden rounded-full" role="progressbar" aria-label="Treino de hoje contra a meta de duas horas" aria-valuemin={0} aria-valuemax={120} aria-valuenow={Math.min(120, Math.round(p.focusMin))}>
                <motion.i className="absolute inset-0 origin-left rounded-full" style={{ background: "linear-gradient(90deg,#f28c00,#ffb340)" }} initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: Math.min(1, p.focusMin / 120) }} transition={{ duration: 1.3, ease: EASE, delay: 0.45 }} />
              </span>
            </div>
          </div>
        </Card>

        <Card i={3} className="pn-a-tasks" title="Minhas metas" sub="Para hoje e atrasadas" tools={<button type="button" onClick={() => p.go("tasks")} className="pn-ctl pn-btn pn-btn-sm pn-ghost">Todos os treinos</button>}>
          <ul className="m-0 grid list-none p-0">
            {mine.slice(0, 7).map((t, i) => {
              const done = t.status === "done";
              return (
                <motion.li key={t.id} layout="position" transition={{ duration: 0.7, ease: INOUT }}
                  className={cx("flex items-center gap-3 px-1 py-[9px]", i > 0 && "border-t pn-sep")}>
                  <input type="checkbox" className="pn-check" checked={done} onChange={(e) => p.onToggle(t.id, e.target.checked)} aria-label={`Feito: ${t.title}`} />
                  <button type="button" onClick={() => p.onOpen(t.id)} className="grid min-w-0 flex-1 gap-1 text-left">
                    <span className={cx("truncate font-[560] transition-colors", done && "pn-t3 line-through decoration-[1.5px]")}>{t.title}</span>
                    <span className="pn-t2 flex min-w-0 items-center gap-2 text-[13px]"><ProjectChip id={t.project} /><span className={cx("whitespace-nowrap", !done && t.due < 0 && "pn-late font-semibold")}>{done ? "Feito" : dueLabel(t.due, p.today)}</span></span>
                  </button>
                  {!done && (t.priority === "urgent" || t.priority === "high") && <span className="hidden sm:inline-flex"><PrioPill p={t.priority} /></span>}
                </motion.li>
              );
            })}
          </ul>
        </Card>

        <Card i={4} className="pn-a-week" title="Esta semana" sub="Metas concluídas pelos alunos">
          <p className="pn-t2 -mt-1 mb-3.5 flex flex-wrap items-baseline gap-1.5 text-sm">
            <b className="pn-display text-[28px] leading-none font-bold tracking-[-0.02em]" style={{ color: "var(--pn-text)" }}><Count value={weekSum} /></b> concluídas até agora
            <span className={cx("ml-1.5 text-[12.5px] font-[650]", delta >= 0 ? "pn-delta-up" : "pn-delta-down")}>{delta >= 0 ? "+" : ""}{delta}% vs semana passada</span>
          </p>
          <div className="flex min-h-[clamp(150px,13vw,210px)] flex-1 items-stretch gap-[clamp(6px,.6vw,12px)]" role="img" aria-label={`Metas concluídas por dia nesta semana: ${week.slice(0, ti + 1).map((v, i) => `${["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"][i]} ${v}`).join(", ")}`}>
            {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d, i) => (
              <div key={d} className="relative flex min-w-0 flex-1 flex-col gap-2" onPointerEnter={() => setHot(i)} onPointerLeave={() => setHot(null)}>
                <div className="pn-well relative flex flex-1 items-end overflow-hidden rounded-xl">
                  {i <= ti && (
                    <motion.span className={cx("pn-bar block w-full origin-bottom rounded-xl", i !== ti && hot !== i && "pn-bar-dim")} style={{ ["--bar" as string]: "var(--pn-accent-ink)", height: `${Math.max(3, (week[i] / wMax) * 100)}%`, minHeight: 4 }}
                      initial={reduce ? false : { scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 1.3, ease: EASE, delay: 0.55 + i * 0.06 }} />
                  )}
                  <AnimatePresence>
                    {hot === i && i <= ti && (
                      <motion.span className="pn-tip pn-num absolute top-2 left-1/2 z-[2] -translate-x-1/2 rounded-lg px-2 py-1 text-xs font-[650] whitespace-nowrap" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={TWEEN}>{week[i]} feitas</motion.span>
                    )}
                  </AnimatePresence>
                </div>
                <span className={cx("text-center text-xs font-[560]", i === ti ? "pn-ink font-bold" : "pn-t2")}>{d}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card i={5} className="pn-a-proj" title="Turmas" tools={<button type="button" onClick={() => p.go("tasks")} className="pn-ctl pn-btn pn-btn-sm pn-ghost">Ver todas</button>}>
          <ul className="m-0 grid list-none p-0">
            {projList.map(({ id, pr }, i) => {
              const pj = PROJECTS[id];
              return (
                <li key={id} className={cx(i > 0 && "border-t pn-sep")}>
                  <button type="button" onClick={() => p.onProject(id)} className="pn-hproject pn-hover w-full rounded-2xl px-1.5 py-2.5 text-left" aria-label={`${pj.name}, ${Math.round(pr * 100)}% concluído. Ver treinos`}>
                    <ProjectIcon id={id} />
                    <span className="grid min-w-0"><b className="truncate font-semibold">{pj.name}</b><small className="pn-t2 text-[13px]">{pj.status} · até {addDays(p.today, pj.dueIn).toLocaleDateString("pt-BR", { month: "short", day: "numeric" })}</small></span>
                    <span className="pn-hbar pn-well relative block h-2 overflow-hidden rounded-full" style={hueStyle(pj.hue)}>
                      <motion.i className="absolute inset-0 origin-left rounded-full" style={{ background: "var(--hue)" }} initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: pr }} transition={{ duration: 1.5, ease: EASE, delay: 0.6 + i * 0.08 }} />
                    </span>
                    <span className="pn-num text-right text-[13.5px] font-[650]">{Math.round(pr * 100)}%</span>
                    <span className="hidden min-[860px]:inline-flex"><Stack ids={pj.members} img={p.img} size={22} max={3} /></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card i={6} className="pn-a-people" title="Agora" tools={<Seg small label="Mostrar" value={people} onChange={setPeople} options={[{ v: "team", l: "Alunos" }, { v: "activity", l: "Atividade" }]} />}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul key={people} className="m-0 grid list-none gap-0.5 p-0" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6, transition: { duration: 0.25 } }} transition={{ duration: 0.45, ease: EASE }}>
              {people === "team"
                ? others.map((m, i) => (
                  <motion.li key={m.id} className="flex items-center gap-3 rounded-2xl px-1.5 py-2" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + i * 0.05, duration: 0.6, ease: EASE }}>
                    <span className="relative flex-none"><Avatar id={m.id} src={p.img[m.id]} size={36} /><i className={`pn-presence pn-p-${m.presence} absolute -right-px -bottom-px size-[11px]`} /></span>
                    <span className="grid min-w-0"><b className="text-[14.5px] font-semibold">{m.name}</b><small className="pn-t2 truncate text-[13px]">{PRESENCE_NAME[m.presence]} · {m.note}</small></span>
                  </motion.li>
                ))
                : ACTIVITY.map(([who, text, pj, when], i) => (
                  <motion.li key={text} className="flex items-start gap-2.5 py-1.5 text-[14.5px]" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + i * 0.05, duration: 0.6, ease: EASE }}>
                    <Avatar id={who} src={p.img[who]} size={28} />
                    <p className="m-0 min-w-0"><b>{MEMBERS[who].name.split(" ")[0]}</b> {text}<small className="pn-t2 mt-0.5 block text-[12.5px]">{when} · {PROJECTS[pj].name}</small></p>
                  </motion.li>
                ))}
            </motion.ul>
          </AnimatePresence>
        </Card>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ tasks */
function TaskCardBody({ t, img, today, celebrate, onMenu, onOpen, menuOpen }: { t: Task; img: PaneImages; today: Date; celebrate: boolean; onMenu?: (e: React.MouseEvent<HTMLButtonElement>) => void; onOpen?: () => void; menuOpen?: boolean }) {
  const done = t.status === "done";
  const hot = !done && (t.priority === "urgent" || t.priority === "high");
  const subDone = t.subs.filter((s) => s.done).length;
  const late = !done && t.due < 0;
  return (
    <>
      <div className="flex min-h-6 min-w-0 items-center gap-1.5">
        <ProjectChip id={t.project} />
        {hot && <span className="ml-auto"><PrioPill p={t.priority} /></span>}
        {onMenu && (
          <button type="button" data-nodrag onClick={onMenu} aria-label={`Mover ou abrir “${t.title}”`} aria-haspopup="menu" aria-expanded={!!menuOpen}
            className={cx("pn-more pn-ctl relative z-[2] -my-1 -mr-1.5 grid size-[30px] flex-none place-items-center rounded-full pn-t2 hover:bg-[var(--pn-fill-2)]", !hot && "ml-auto")}>
            <Ellipsis className="size-[18px]" aria-hidden="true" />
          </button>
        )}
      </div>
      <h3 className="m-0 text-[15px] leading-[1.32] font-semibold tracking-[-0.005em]">
        <button type="button" onClick={onOpen} className="pn-open flex w-full items-start gap-2 text-left" style={{ cursor: "inherit" }}>
          {done && (
            <span className="relative mt-px grid size-5 flex-none place-items-center rounded-full text-white" style={{ background: "var(--pn-accent)" }} aria-hidden="true">
              <motion.span className="grid place-items-center" initial={celebrate ? { scale: 0.6, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease: EASE, delay: 0.1 }}><Check className="size-[13px]" strokeWidth={3} /></motion.span>
              {celebrate && <motion.span className="absolute inset-0 rounded-full" style={{ boxShadow: "0 0 0 2px var(--pn-accent)" }} initial={{ scale: 1, opacity: 0.6 }} animate={{ scale: 2, opacity: 0 }} transition={{ duration: 1.1, ease: EASE, delay: 0.18 }} />}
            </span>
          )}
          <span className={cx("line-clamp-3", done && "pn-t2")}>{t.title}</span>
          {done && <span className="sr-only">, feito</span>}
        </button>
      </h3>
      {t.subs.length > 0 && (
        <div className="pn-t2 flex items-center gap-[9px] text-[12.5px] font-[650]" style={hueStyle(PROJECTS[t.project].hue)}>
          <span className="pn-meter flex-1" aria-hidden="true"><i style={{ transform: `scaleX(${subDone / t.subs.length})`, transition: "transform .7s cubic-bezier(.22,1,.36,1)" }} /></span>
          <span className="pn-num">{subDone}/{t.subs.length}</span><span className="sr-only">etapas feitas</span>
        </div>
      )}
      <div className="pn-t2 flex min-h-[22px] items-center gap-3 text-[12.5px] font-semibold">
        <span className={cx("inline-flex items-center gap-[5px] whitespace-nowrap", late && "pn-late", !done && t.due === 0 && "pn-ink")}>
          {late ? <Flag className="size-[15px]" strokeWidth={2} aria-hidden="true" /> : done ? <Check className="size-[15px]" strokeWidth={2} aria-hidden="true" /> : <CalendarDays className="size-[15px]" strokeWidth={2} aria-hidden="true" />}
          {done ? doneLabel(t.doneDay ?? 0, today) : dueLabel(t.due, today)}
        </span>
        {t.comments > 0 && <span className="inline-flex items-center gap-[5px]"><MessageCircle className="size-[15px]" strokeWidth={2} aria-hidden="true" /><span className="pn-num">{t.comments}</span><span className="sr-only"> comentários</span></span>}
        <span className="ml-auto"><Avatar id={t.who} src={img[t.who]} size={22} ring label={MEMBERS[t.who].name} /></span>
      </div>
    </>
  );
}

interface DragState { id: string; col: Status; idx: number; w: number; h: number }
interface DragRef {
  id: string; pid: number; sx: number; sy: number; offX: number; offY: number; w: number; h: number; on: boolean; mouse: boolean;
  timer: number; dropping: boolean; x: number; y: number; col: Status; idx: number; card: HTMLElement;
}

function Board({ cols, tasks, img, today, onMove, onOpen, onMenu, menuId, adding, setAdding, onAdd, fresh, celebrate }: {
  cols: Record<Status, Task[]>; tasks: Task[]; img: PaneImages; today: Date;
  onMove: (id: string, to: Status, beforeId: string | null) => void; onOpen: (id: string) => void;
  onMenu: (id: string, rect: DOMRect) => void; menuId: string | null;
  adding: Status | null; setAdding: (s: Status | null) => void; onAdd: (s: Status, title: string) => void; fresh: Set<string>; celebrate: string | null;
}) {
  const reduce = useReducedMotion();
  const boardRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef<Partial<Record<Status, HTMLElement | null>>>({});
  const listRefs = useRef<Partial<Record<Status, HTMLDivElement | null>>>({});
  const slotRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const d = useRef<DragRef | null>(null);
  const justDragged = useRef(false);
  // the lifted card follows the pointer 1:1; it only grows a little and casts a deeper shadow, it never tilts
  const fx = useMotionValue(0), fy = useMotionValue(0), fscale = useMotionValue(1);
  const raf = useRef(0);
  const [draft, setDraft] = useState("");
  const onMoveRef = useRef<(e: PointerEvent) => void>(() => {});
  const onUpRef = useRef<(e: PointerEvent) => void>(() => {});
  const L = useRef({
    move: (e: PointerEvent) => onMoveRef.current(e),
    up: (e: PointerEvent) => onUpRef.current(e),
    touch: (ev: TouchEvent) => { if (d.current?.on) ev.preventDefault(); },
  }).current;

  const view = (s: Status) => cols[s].filter((t) => t.id !== drag?.id);

  const hit = useCallback((x: number, y: number): { col: Status; idx: number } => {
    let best: Status = "todo", bestD = Infinity;
    for (const s of ORDER) {
      const c = colRefs.current[s];
      if (!c) continue;
      const r = c.getBoundingClientRect();
      const dist = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      if (dist < bestD) { bestD = dist; best = s; }
    }
    const list = listRefs.current[best];
    let idx = 0;
    if (list) {
      const lr = list.getBoundingClientRect();
      const cards = Array.from(list.querySelectorAll<HTMLElement>("[data-card]"));
      idx = cards.length;
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        if (y < lr.top + c.offsetTop + c.offsetHeight / 2) { idx = i; break; }
      }
    }
    return { col: best, idx };
  }, []);

  const retarget = useCallback(() => {
    const r = d.current;
    if (!r || !r.on || r.dropping) return;
    const t = hit(r.x, r.y);
    if (t.col !== r.col || t.idx !== r.idx) {
      r.col = t.col; r.idx = t.idx;
      setDrag((s) => (s ? { ...s, col: t.col, idx: t.idx } : s));
    }
  }, [hit]);

  const cleanup = useCallback(() => {
    const r = d.current;
    if (r) window.clearTimeout(r.timer);
    cancelAnimationFrame(raf.current);
    window.removeEventListener("pointermove", L.move);
    window.removeEventListener("pointerup", L.up);
    window.removeEventListener("pointercancel", L.up);
    window.removeEventListener("touchmove", L.touch);
    d.current = null;
  }, [L]);

  const start = useCallback(() => {
    const r = d.current;
    if (!r) return;
    r.on = true;
    fx.set(r.x - r.offX); fy.set(r.y - r.offY);
    const col0 = (Object.keys(cols) as Status[]).find((s) => cols[s].some((t) => t.id === r.id)) ?? "todo";
    const idx0 = cols[col0].findIndex((t) => t.id === r.id);
    r.col = col0; r.idx = idx0;
    setDrag({ id: r.id, col: col0, idx: idx0, w: r.w, h: r.h });
    fscale.set(1);
    if (!reduce) animate(fscale, 1.03, { duration: 0.4, ease: EASE });
    const loop = () => {
      const rr = d.current, b = boardRef.current;
      if (rr && rr.on && !rr.dropping && b) {
        const br = b.getBoundingClientRect();
        const edge = 64;
        let dx = 0;
        if (rr.x < br.left + edge) dx = -Math.ceil((br.left + edge - rr.x) / 5);
        else if (rr.x > br.right - edge) dx = Math.ceil((rr.x - (br.right - edge)) / 5);
        if (dx && b.scrollWidth > b.clientWidth) { b.scrollLeft += dx; retarget(); }
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
  }, [cols, fx, fy, fscale, reduce, retarget]);

  onMoveRef.current = (e: PointerEvent) => {
    const r = d.current;
    if (!r || e.pointerId !== r.pid) return;
    r.x = e.clientX; r.y = e.clientY;
    if (!r.on) {
      const dist = Math.hypot(e.clientX - r.sx, e.clientY - r.sy);
      if (r.mouse && dist > 5) start();
      else if (!r.mouse && dist > 8) cleanup();
      return;
    }
    if (r.dropping) return;
    fx.set(e.clientX - r.offX); fy.set(e.clientY - r.offY);
    retarget();
  };
  onUpRef.current = (e: PointerEvent) => {
    const r = d.current;
    if (!r || e.pointerId !== r.pid) return;
    if (!r.on) { cleanup(); return; }
    if (r.dropping) return;
    r.dropping = true;
    justDragged.current = true;
    const id = r.id, col = r.col, idx = r.idx;
    const list = listRefs.current[col], slot = slotRef.current;
    const lr = list?.getBoundingClientRect();
    const tx = lr && slot ? lr.left + slot.offsetLeft : fx.get();
    const ty = lr && slot ? lr.top + slot.offsetTop : fy.get();
    const finish = () => {
      const before = view(col)[idx]?.id ?? null;
      onMove(id, col, before);
      setDrag(null);
      fscale.set(1);
      cleanup();
      window.setTimeout(() => { justDragged.current = false; }, 60);
    };
    if (reduce) { finish(); return; }
    animate(fscale, 1, { duration: 0.5, ease: EASE });
    animate(fx, tx, { duration: 0.5, ease: EASE });
    animate(fy, ty, { duration: 0.5, ease: EASE, onComplete: finish });
  };

  useEffect(() => () => cleanup(), [cleanup]);

  const onDown = (e: ReactPointerEvent<HTMLElement>, t: Task) => {
    if (e.button !== 0 || d.current) return;
    if ((e.target as Element).closest("[data-nodrag]")) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    d.current = {
      id: t.id, pid: e.pointerId, sx: e.clientX, sy: e.clientY, offX: e.clientX - r.left, offY: e.clientY - r.top, w: r.width, h: r.height,
      on: false, mouse: e.pointerType === "mouse", timer: 0, dropping: false, x: e.clientX, y: e.clientY, col: t.status, idx: 0, card: el,
    };
    if (e.pointerType !== "mouse") {
      d.current.timer = window.setTimeout(() => { start(); navigator.vibrate?.(8); }, 280);
      window.addEventListener("touchmove", L.touch, { passive: false });
    }
    window.addEventListener("pointermove", L.move);
    window.addEventListener("pointerup", L.up);
    window.addEventListener("pointercancel", L.up);
  };

  const dragged = drag ? tasks.find((t) => t.id === drag.id) : undefined;

  return (
    <>
      <div ref={boardRef} className={cx("pn-board", drag && "is-dragging")} aria-label="Quadro">
        {ORDER.map((s, ci) => {
          const list = view(s);
          const over = drag?.col === s;
          const items: ReactNode[] = list.map((t) => (
            <motion.article key={t.id} data-card={t.id} layout="position" transition={{ duration: 0.6, ease: INOUT }}
              initial={fresh.has(t.id) && !reduce ? { opacity: 0, y: 12, scale: 0.98 } : false} animate={{ opacity: 1, y: 0, scale: 1 }}
              onPointerDown={(e) => onDown(e, t)} onContextMenu={(e) => e.preventDefault()}
              className="pn-card pn-paper grid gap-2.5 py-3 pr-3 pl-3.5" style={{ touchAction: "pan-x pan-y" }}>
              <TaskCardBody t={t} img={img} today={today} celebrate={celebrate === t.id} menuOpen={menuId === t.id}
                onMenu={(e) => onMenu(t.id, e.currentTarget.getBoundingClientRect())}
                onOpen={() => { if (!justDragged.current) onOpen(t.id); }} />
            </motion.article>
          ));
          if (drag && over) {
            items.splice(clamp(drag.idx, 0, items.length), 0, (
              <motion.div key="slot" ref={slotRef} className="pn-slot flex-none" style={{ height: drag.h }} layout="position"
                initial={reduce ? false : { opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: EASE }} />
            ));
          }
          return (
            <GlassIn key={s} i={ci} label={STATUS_NAME[s]} className={cx("flex min-h-[56vh] flex-col px-2.5 pt-3.5 pb-3 transition-shadow duration-500 lg:min-h-[min(68vh,760px)]", over && "pn-col-over")} inner="flex min-h-0 flex-1 flex-col">
              <div ref={(el) => { colRefs.current[s] = el?.parentElement ?? null; }} className="flex items-center gap-2.5 pr-0.5 pb-3 pl-2">
                <i className={cx("pn-dot", s === "todo" && "pn-dot-todo")} style={{ ["--dot" as string]: s === "doing" ? "var(--pn-blue)" : s === "review" ? "var(--pn-purple)" : "var(--pn-green)" }} aria-hidden="true" />
                <h2 className="pn-display m-0 text-base leading-tight font-[650] tracking-[-0.01em] whitespace-nowrap">{STATUS_NAME[s]}</h2>
                <span className="pn-fill pn-t2 pn-num inline-grid h-[22px] min-w-[26px] place-items-center rounded-full px-[7px] text-[12.5px] font-[650]">{cols[s].length}</span>
                <button type="button" onClick={() => { setDraft(""); setAdding(s); }} aria-label={`Adicionar meta em ${STATUS_NAME[s]}`} className="pn-ctl pn-ibtn pn-t2 ml-auto size-8 hover:text-[var(--pn-text)]"><Plus className="size-[17px]" aria-hidden="true" /></button>
              </div>
              <div ref={(el) => { listRefs.current[s] = el; }} className="relative flex min-h-[72px] flex-1 flex-col gap-2.5">
                {adding === s && (
                  <form className="pn-paper grid gap-2 rounded-[18px] p-2.5" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { onAdd(s, draft.trim()); setDraft(""); } }}>
                    <label className="sr-only" htmlFor={`pn-new-${s}`}>Título da nova meta</label>
                    <input id={`pn-new-${s}`} ref={(el) => { if (el && document.activeElement !== el && !el.dataset.f) { el.dataset.f = "1"; el.focus(); } }} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="O que o aluno precisa treinar?"
                      onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setAdding(null); } }} className="pn-input h-10 px-3 text-[15px]" />
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setAdding(null)} className="pn-ctl pn-btn pn-btn-sm pn-ghost">Cancelar</button>
                      <button type="submit" disabled={!draft.trim()} className="pn-ctl pn-btn pn-btn-sm pn-accent disabled:opacity-45">Adicionar</button>
                    </div>
                  </form>
                )}
                {list.length === 0 && !(drag && over) && adding !== s && (
                  <p className="pn-dashed pn-t2 m-0 grid min-h-[92px] place-items-center rounded-[18px] p-3 text-center text-[13.5px] font-[560]">{drag ? "Solte aqui" : "Nada aqui"}</p>
                )}
                {items}
              </div>
            </GlassIn>
          );
        })}
      </div>
      {drag && dragged && (
        <motion.div aria-hidden="true" className="pn-card pn-lifted pointer-events-none fixed top-0 left-0 z-[70] grid gap-2.5 py-3 pr-3 pl-3.5"
          style={{ x: fx, y: fy, scale: fscale, width: drag.w }}>
          <TaskCardBody t={dragged} img={img} today={today} celebrate={false} />
        </motion.div>
      )}
    </>
  );
}

function TasksView({ tasks, img, today, filter, setFilter, reserve, onMove, onOpen, onMenu, menuId, adding, setAdding, onAdd, fresh, celebrate }: {
  tasks: Task[]; img: PaneImages; today: Date; filter: Filter; setFilter: (f: Filter) => void; reserve: number;
  onMove: (id: string, to: Status, beforeId: string | null) => void; onOpen: (id: string) => void; onMenu: (id: string, rect: DOMRect) => void; menuId: string | null;
  adding: Status | null; setAdding: (s: Status | null) => void; onAdd: (s: Status, title: string) => void; fresh: Set<string>; celebrate: string | null;
}) {
  const q = filter.q.trim().toLowerCase();
  const match = (t: Task) => (!filter.project || t.project === filter.project) && (!filter.mine || t.who === "lin")
    && (!q || `${t.title} ${PROJECTS[t.project].name} ${MEMBERS[t.who].name}`.toLowerCase().includes(q));
  const cols = useMemo(() => {
    const out = { todo: [], doing: [], review: [], done: [] } as Record<Status, Task[]>;
    tasks.filter(match).forEach((t) => out[t.status].push(t));
    ORDER.forEach((s) => out[s].sort((a, b) => a.order - b.order));
    return out;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, filter]);
  const open = tasks.filter((t) => t.status !== "done");
  const filtering = !!(filter.project || filter.mine || q);
  return (
    <div>
      <Head title="Treinos" reserve={reserve} sub={`${open.length} metas abertas em ${new Set(open.map((t) => t.project)).size} turmas · arraste um cartão para mover`}
        stats={<>
          <StatTile i={0} label="Abertas"><Count value={open.length} /></StatTile>
          <StatTile i={1} label="Vencem na semana"><Count value={open.filter((t) => t.due >= 0 && t.due < 7).length} /></StatTile>
          <StatTile i={2} label="Atrasadas"><span className="pn-late"><Count value={open.filter((t) => t.due < 0).length} /></span></StatTile>
          <StatTile i={3} label="Feitas na semana"><Count value={31 + tasks.filter((t) => t.doneDay === 0).length} /></StatTile>
        </>}
        actions={<button type="button" onClick={() => setAdding("todo")} className="pn-ctl pn-btn pn-accent"><Plus aria-hidden="true" />Nova meta</button>} />
      <GlassIn i={0} className="mb-[var(--pn-gap)] rounded-[26px] p-1.5 md:rounded-full md:p-[7px]" label="Filtrar metas" inner="flex flex-wrap items-center gap-1.5 md:gap-2">
        <div className="pn-chips -m-0.5 flex min-w-0 flex-[1_1_100%] gap-1.5 overflow-x-auto p-0.5 md:flex-[0_1_auto] md:gap-2" role="group" aria-label="Turma">
          <button type="button" aria-pressed={!filter.project} onClick={() => setFilter({ ...filter, project: "" })} className="pn-ctl pn-chip"><i className="pn-hue pn-hue-all" />Todas</button>
          {PROJECT_IDS.map((id) => (
            <button key={id} type="button" aria-pressed={filter.project === id} onClick={() => setFilter({ ...filter, project: filter.project === id ? "" : id })} className="pn-ctl pn-chip">
              <i className="pn-hue" style={hueStyle(PROJECTS[id].hue)} />{PROJECTS[id].name.replace("Torneio de Verão", "Torneio")}
            </button>
          ))}
          <button type="button" aria-pressed={filter.mine} onClick={() => setFilter({ ...filter, mine: !filter.mine })} className="pn-ctl pn-chip">
            <Avatar id="lin" src={img.lin} size={22} ring />Só as minhas
          </button>
        </div>
        <label className="pn-fill flex h-10 min-w-0 flex-[1_1_180px] cursor-text items-center gap-[9px] rounded-full pr-4 pl-3.5 focus-within:shadow-[0_0_0_2.5px_var(--pn-accent-ink)]">
          <Search className="pn-t2 size-[18px] flex-none" aria-hidden="true" />
          <span className="sr-only">Filtrar metas por texto</span>
          <input type="search" value={filter.q} onChange={(e) => setFilter({ ...filter, q: e.target.value })} placeholder="Filtrar por meta, turma ou aluno" autoComplete="off" spellCheck={false}
            className="pn-bare h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-base placeholder:text-[var(--pn-text-3)] md:text-[15px]" style={{ color: "var(--pn-text)" }} data-pn-filter />
        </label>
        {filtering && <button type="button" onClick={() => setFilter({ project: "", mine: false, q: "" })} className="pn-ctl pn-btn pn-btn-sm pn-ghost mr-1">Limpar</button>}
      </GlassIn>
      <Board cols={cols} tasks={tasks} img={img} today={today} onMove={onMove} onOpen={onOpen} onMenu={onMenu} menuId={menuId} adding={adding} setAdding={setAdding} onAdd={onAdd} fresh={fresh} celebrate={celebrate} />
    </div>
  );
}

/* --------------------------------------------------------------- insights */
interface Series { done: number[]; prevDone: number[]; ontime: number[]; focus: number[]; proj: number[][] }
function buildSeries(): { done: number[]; ontime: number[]; focus: number[]; proj: number[][]; dow: number[] } {
  const r = rng(174);
  const N = 182;
  const done: number[] = [], ontime: number[] = [], focus: number[] = [], proj: number[][] = [], dow: number[] = [];
  const today = new Date();
  const W = [0.32, 0.24, 0.2, 0.14, 0.1];
  for (let i = 0; i < N; i++) {
    const ago = N - 1 - i;
    const day = addDays(today, -ago).getDay();
    dow.push(day);
    const weekend = day === 0 || day === 6;
    const n = weekend ? (r() < 0.3 ? 1 : 0) : 2 + Math.floor(r() * 4 + (N - ago) / 60);
    done.push(n);
    ontime.push(Math.min(n, Math.round(n * (0.72 + r() * 0.2 + ((N - ago) / N) * 0.1))));
    focus.push(weekend ? Math.round(r() * 40) : Math.round(320 + r() * 280 + (N - ago) * 1.2));
    const split = [0, 0, 0, 0, 0];
    for (let k = 0; k < n; k++) {
      let x = r(), j = 0;
      while (j < 4 && x > W[j]) { x -= W[j]; j++; }
      split[j]++;
    }
    proj.push(split);
  }
  return { done, ontime, focus, proj, dow };
}

function bucket(arr: number[], r: Range, offset: number) {
  const n = r === 90 ? 13 : r, size = r === 90 ? 7 : 1, span = n * size;
  const end = arr.length - offset * span;
  const start = end - span;
  return Array.from({ length: n }, (_, i) => arr.slice(start + i * size, start + (i + 1) * size).reduce((a, b) => a + b, 0));
}

function resample(a: number[], n: number) {
  if (!a.length) return Array<number>(n).fill(0);
  if (a.length === n) return a.slice();
  return Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0 : (i / (n - 1)) * (a.length - 1);
    const lo = Math.floor(t), hi = Math.min(a.length - 1, lo + 1);
    return a[lo] + (a[hi] - a[lo]) * (t - lo);
  });
}
const niceMax = (v: number) => Math.max(4, Math.ceil((v * 1.08) / 4) * 4);

function smoothPath(vals: number[], max: number, W: number, H: number) {
  const pts = vals.map((v, i) => [vals.length === 1 ? 0 : (i / (vals.length - 1)) * W, H - (v / max) * H] as [number, number]);
  if (!pts.length) return "";
  let dd = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const t = 0.18;
    const c1 = [p1[0] + (p2[0] - p0[0]) * t, clamp(p1[1] + (p2[1] - p0[1]) * t, 0, H)];
    const c2 = [p2[0] - (p3[0] - p1[0]) * t, clamp(p2[1] - (p3[1] - p1[1]) * t, 0, H)];
    dd += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return dd;
}

function AreaChart({ cur, prev, labels, unit }: { cur: number[]; prev: number[]; labels: string[]; unit: string }) {
  const reduce = useReducedMotion();
  const gid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const target = useMemo(() => ({ cur, prev, max: niceMax(Math.max(...cur, ...prev)) }), [cur, prev]);
  const [shown, setShown] = useState(() => ({ cur: cur.map(() => 0), prev: prev.map(() => 0), max: target.max }));
  const last = useRef(shown);
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    const from = last.current;
    const fc = resample(from.cur, target.cur.length), fp = resample(from.prev, target.prev.length), fm = from.max;
    if (reduce) { last.current = target; setShown(target); return; }
    const c = animate(0, 1, {
      duration: 1.3, ease: EASE, delay: from.cur.every((v) => v === 0) ? 0.5 : 0,
      onUpdate: (t) => {
        const s = { cur: target.cur.map((v, i) => fc[i] + (v - fc[i]) * t), prev: target.prev.map((v, i) => fp[i] + (v - fp[i]) * t), max: fm + (target.max - fm) * t };
        last.current = s;
        setShown(s);
      },
    });
    return () => c.stop();
  }, [target, reduce]);
  const W = 600, H = 220;
  const line = smoothPath(shown.cur, shown.max, W, H);
  const pline = smoothPath(shown.prev, shown.max, W, H);
  const n = target.cur.length;
  const every = Math.ceil(n / 6);
  const pick = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setHover(clamp(Math.round(((e.clientX - r.left) / r.width) * (n - 1)), 0, n - 1));
  };
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") { e.preventDefault(); setHover((h) => clamp((h ?? -1) + 1, 0, n - 1)); }
    if (e.key === "ArrowLeft") { e.preventDefault(); setHover((h) => clamp((h ?? n) - 1, 0, n - 1)); }
    if (e.key === "Escape") setHover(null);
  };
  const hx = hover === null ? 0 : (n === 1 ? 0 : hover / (n - 1)) * 100;
  return (
    <div className="flex min-h-[clamp(220px,17vw,300px)] flex-1 flex-col">
      <div className="relative ml-8 flex-1">
        {[0, 1, 2, 3, 4].map((k) => (
          <div key={k} className="pn-grid-line absolute right-0 left-0" style={{ top: `${(k / 4) * 100}%` }}>
            <span className="pn-t2 pn-num absolute -top-2 right-[calc(100%+8px)] text-xs font-medium whitespace-nowrap">{Math.round(shown.max * (1 - k / 4))}</span>
          </div>
        ))}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
          <defs><linearGradient id={`${gid}-a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--pn-accent-ink)", stopOpacity: 0.28 }} /><stop offset="1" style={{ stopColor: "var(--pn-accent-ink)", stopOpacity: 0 }} /></linearGradient></defs>
          <path d={`${line}L${W} ${H}L0 ${H}Z`} fill={`url(#${gid}-a)`} />
          <path d={pline} fill="none" strokeWidth="2" strokeDasharray="5 6" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ stroke: "var(--pn-text-3)" }} />
          <path d={line} fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ stroke: "var(--pn-accent-ink)" }} />
        </svg>
        <div className="absolute inset-0 rounded-sm outline-none focus-visible:outline-2" tabIndex={0} role="img"
          aria-label={`Metas concluídas por ${unit}: ${hover === null ? `${cur.reduce((a, b) => a + b, 0)} neste período. Use as setas para ler cada ${unit}.` : `${labels[hover]}, ${cur[hover]} neste período, ${prev[hover]} no anterior`}`}
          onPointerMove={pick} onPointerLeave={() => setHover(null)} onKeyDown={onKey} onBlur={() => setHover(null)}>
          {hover !== null && (
            <>
              <span className="absolute top-0 bottom-0 w-px" style={{ left: `${hx}%`, background: "var(--pn-text-3)" }} />
              <span className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${hx}%`, top: `${100 - (cur[hover] / target.max) * 100}%`, background: "var(--pn-accent-ink)", boxShadow: "0 0 0 2.5px var(--pn-solid)" }} />
              <span className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${hx}%`, top: `${100 - (prev[hover] / target.max) * 100}%`, background: "var(--pn-text-3)", boxShadow: "0 0 0 2.5px var(--pn-solid)" }} />
              <span className={cx("pn-tip pointer-events-none absolute z-[3] grid min-w-[150px] gap-1 rounded-[14px] px-3 py-2.5 text-[13px]", cur[hover] / target.max > 0.5 ? "bottom-1" : "top-1")} style={{ left: `clamp(0px, calc(${hx}% - 75px), calc(100% - 150px))` }}>
                <b className="font-semibold">{labels[hover]}</b>
                <span className="pn-t2 flex items-center gap-1.5"><i className="size-2 rounded-full" style={{ background: "var(--pn-accent-ink)" }} />Este período<strong className="pn-num ml-auto pl-2.5" style={{ color: "var(--pn-text)" }}>{cur[hover]}</strong></span>
                <span className="pn-t2 flex items-center gap-1.5"><i className="size-2 rounded-full" style={{ background: "var(--pn-text-3)" }} />Anterior<strong className="pn-num ml-auto pl-2.5" style={{ color: "var(--pn-text)" }}>{prev[hover]}</strong></span>
              </span>
            </>
          )}
        </div>
      </div>
      <div className="relative mt-2 ml-8 h-4">
        {labels.map((l, i) => (i % every === 0 || i === n - 1) && (i === n - 1 || n - 1 - i >= every * 0.6) ? (
          <span key={`${l}-${i}`} className={cx("pn-t2 absolute text-xs font-medium whitespace-nowrap", i === 0 ? "" : i === n - 1 ? "-translate-x-full" : "-translate-x-1/2")} style={{ left: `${(n === 1 ? 0 : i / (n - 1)) * 100}%` }}>{l}</span>
        ) : null)}
      </div>
    </div>
  );
}

function Donut({ values }: { values: number[] }) {
  const reduce = useReducedMotion();
  const [hot, setHot] = useState<number | null>(null);
  const total = values.reduce((a, b) => a + b, 0) || 1;
  const R = 60, C = 2 * Math.PI * R, GAP = 6;
  let acc = 0;
  return (
    <div className="grid flex-1 grid-cols-1 items-center justify-items-center gap-[18px] sm:grid-cols-[auto_minmax(0,1fr)] sm:justify-items-stretch xl:grid-cols-1 xl:justify-items-center min-[1700px]:grid-cols-[auto_minmax(0,1fr)]">
      <div className="relative aspect-square w-[clamp(140px,10vw,172px)] flex-none">
        <svg viewBox="0 0 160 160" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="80" cy="80" r={R} fill="none" strokeWidth="16" style={{ stroke: "var(--pn-well)" }} />
          {values.map((v, i) => {
            const len = Math.max(0, (v / total) * C - GAP);
            const off = acc;
            acc += (v / total) * C;
            return (
              <motion.circle key={i} cx="80" cy="80" r={R} fill="none" strokeWidth="16" strokeLinecap="round"
                style={{ stroke: `var(--pn-${PROJECTS[PROJECT_IDS[i]].hue})`, transition: "opacity .4s" }} opacity={hot === null || hot === i ? 1 : 0.28}
                initial={reduce ? false : { strokeDasharray: `0 ${C}`, strokeDashoffset: 0 }}
                animate={{ strokeDasharray: `${len} ${C}`, strokeDashoffset: -off }} transition={{ duration: 1.3, ease: EASE, delay: reduce ? 0 : 0.35 + i * 0.07 }} />
            );
          })}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <b className="pn-display text-2xl leading-tight font-bold tracking-[-0.02em]"><Count value={hot === null ? total : values[hot]} /></b>
          <span className="pn-t2 text-[12.5px]">{hot === null ? "concluídas" : `${Math.round((values[hot] / total) * 100)}% das metas`}</span>
        </div>
      </div>
      <table className="w-full border-collapse text-sm">
        <tbody>
          {values.map((v, i) => {
            const pj = PROJECTS[PROJECT_IDS[i]];
            return (
              <tr key={pj.id} className={cx("cursor-default transition-opacity", i > 0 && "[&>*]:border-t [&>*]:border-[var(--pn-sep)]")} style={{ opacity: hot === null || hot === i ? 1 : 0.45 }}
                onPointerEnter={() => setHot(i)} onPointerLeave={() => setHot(null)}>
                <th className="relative w-full max-w-0 py-[7px] pl-[18px] text-left font-[560]" scope="row">
                  <i className="absolute top-1/2 left-0 -mt-[4.5px] size-[9px] rounded-[3px]" style={{ background: `var(--pn-${pj.hue})` }} />
                  <span className="block truncate">{pj.name}</span>
                </th>
                <td className="pn-num py-[7px] pl-3 text-right font-[650]">{v}</td>
                <td className="pn-t2 pn-num min-w-11 py-[7px] pl-3 text-right font-[560]">{Math.round((v / total) * 100)}%</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function HourBars({ values, labels }: { values: number[]; labels: string[] }) {
  const reduce = useReducedMotion();
  const max = Math.max(4, Math.ceil(Math.max(...values) / 4) * 4);
  const n = values.length;
  const every = Math.ceil(n / 5);
  return (
    <div className="relative h-[clamp(190px,15vw,240px)] pl-10">
      <div className="pointer-events-none absolute top-0 right-0 bottom-[26px] left-10 flex flex-col justify-between">
        {[0, 1, 2, 3, 4].map((k) => (
          <span key={k} className="pn-grid-line relative h-0"><em className="pn-t2 pn-num absolute -top-2 right-[calc(100%+8px)] text-xs font-medium whitespace-nowrap not-italic">{Math.round(max * (1 - k / 4))}h</em></span>
        ))}
      </div>
      <div className="relative flex h-full items-stretch gap-[clamp(2px,.4vw,8px)]">
        {values.map((v, i) => (
          <div key={i} className="group relative flex min-w-0 flex-1 flex-col gap-2">
            <div className="relative flex flex-1 items-end">
              <motion.span className="block w-full rounded-[8px_8px_3px_3px] transition-colors group-hover:bg-[var(--pn-purple)]!" style={{ minHeight: 3, background: i === n - 1 ? "var(--pn-purple)" : "color-mix(in srgb,var(--pn-purple) 58%,transparent)" }}
                initial={reduce ? false : { height: "0%" }} animate={{ height: `${(v / max) * 100}%` }} transition={{ duration: 1.15, ease: EASE, delay: reduce ? 0 : 0.25 + Math.min(i, 20) * 0.02 }} />
              <span className="pn-num pointer-events-none absolute left-1/2 z-[2] -ml-[30px] w-[60px] text-center text-xs font-[650] opacity-0 transition-opacity group-hover:opacity-100" style={{ bottom: `calc(${(v / max) * 100}% + 6px)` }}>{v.toFixed(v < 10 ? 1 : 0)}h</span>
            </div>
            <span className="pn-t2 relative h-[18px] text-[11.5px] font-[560]">{i % every === 0 && <span className="absolute left-0 whitespace-nowrap">{labels[i]}</span>}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const WORKLOAD: [MemberId, number, number][] = [["kwame", 38, 36], ["lin", 26, 32], ["omar", 31, 36], ["nia", 22, 32], ["ines", 29, 32], ["elise", 18, 36]];

function InsightsView({ img, today, reserve }: { img: PaneImages; today: Date; reserve: number }) {
  const reduce = useReducedMotion();
  const [range, setRange] = useState<Range>(30);
  const S = useMemo(() => buildSeries(), []);
  const data = useMemo<Series & { labels: string[]; unit: string }>(() => {
    const n = range === 90 ? 13 : range, size = range === 90 ? 7 : 1;
    const labels = Array.from({ length: n }, (_, i) => {
      const dt = addDays(today, -(n - 1 - i) * size - (size - 1));
      return range === 7 ? dt.toLocaleDateString("pt-BR", { weekday: "short" }) : dt.toLocaleDateString("pt-BR", { month: "short", day: "numeric" });
    });
    const projW = PROJECT_IDS.map((_, j) => bucket(S.proj.map((p) => p[j]), range, 0).reduce((a, b) => a + b, 0));
    return {
      done: bucket(S.done, range, 0), prevDone: bucket(S.done, range, 1), ontime: bucket(S.ontime, range, 0),
      focus: bucket(S.focus, range, 0).map((m) => Math.round((m / 60) * 10) / 10), proj: [projW], labels, unit: range === 90 ? "semana" : "dia",
    };
  }, [range, S, today]);
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const fin = sum(data.done), prevFin = sum(data.prevDone);
  const onTime = Math.round((sum(data.ontime) / Math.max(1, fin)) * 100);
  const prevOn = Math.round((sum(bucket(S.ontime, range, 1)) / Math.max(1, prevFin)) * 100);
  const focusH = Math.round(sum(data.focus));
  const prevFocus = Math.round(sum(bucket(S.focus, range, 1)) / 60);
  const cyc = { 7: [2.1, 2.6], 30: [2.4, 2.9], 90: [2.7, 3.1] }[range];
  const pct = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : 0);
  const Delta = ({ v, suffix = "%", invert = false }: { v: number; suffix?: string; invert?: boolean }) => (
    <small className={cx("ml-1.5 text-[12.5px] font-[650]", (invert ? v <= 0 : v >= 0) ? "pn-delta-up" : "pn-delta-down")}>{v >= 0 ? "+" : "−"}{Math.abs(v)}{suffix}</small>
  );
  const name = `${range} dias`;
  return (
    <div>
      <Head title="Desempenho" reserve={reserve} sub={`Como os alunos evoluíram nos últimos ${name}`}
        stats={<>
          <StatTile i={0} label="Metas concluídas"><Count value={fin} /><Delta v={pct(fin, prevFin)} /></StatTile>
          <StatTile i={1} label="No prazo"><Count value={onTime} format={(v) => `${Math.round(v)}%`} /><Delta v={onTime - prevOn} suffix=" pts" /></StatTile>
          <StatTile i={2} label="Horas de quadra"><Count value={focusH} format={(v) => `${Math.round(v)}h`} /><Delta v={pct(focusH, prevFocus)} /></StatTile>
          <StatTile i={3} label="Tempo por meta"><Count value={cyc[0]} format={(v) => `${v.toFixed(1)}d`} /><Delta v={Math.round((cyc[0] - cyc[1]) * 10) / 10} suffix="d" invert /></StatTile>
        </>}
        actions={<Seg label="Período" value={String(range)} onChange={(v) => setRange(Number(v) as Range)} options={[{ v: "7", l: "7D" }, { v: "30", l: "30D" }, { v: "90", l: "90D" }]} />} />
      <div className="pn-ins">
        <Card i={0} className="pn-a-thru" title="Evolução" sub={`Metas concluídas por ${data.unit}, os ${name} anteriores tracejados`}
          tools={<ul className="pn-t2 m-0 hidden list-none gap-4 p-0 text-[13px] font-[560] sm:flex"><li className="inline-flex items-center gap-[7px]"><i className="w-5 border-t-[2.6px]" style={{ borderColor: "var(--pn-accent-ink)" }} />Este período</li><li className="inline-flex items-center gap-[7px]"><i className="w-5 border-t-2 border-dashed" style={{ borderColor: "var(--pn-text-3)" }} />Anterior</li></ul>}>
          <AreaChart cur={data.done} prev={data.prevDone} labels={data.labels} unit={data.unit} />
        </Card>
        <Card i={1} className="pn-a-pj" title="Por turma" sub="Onde as metas foram concluídas">
          <Donut values={data.proj[0]} />
        </Card>
        <Card i={2} className="pn-a-fh" title="Horas de quadra" sub={`Treino dos alunos por ${data.unit}`}>
          <p className="pn-t2 -mt-1 mb-3 flex flex-wrap items-baseline gap-2 text-sm"><b className="pn-display text-[30px] leading-none font-bold tracking-[-0.02em]" style={{ color: "var(--pn-text)" }}><Count value={focusH} format={(v) => `${Math.round(v)}h`} /></b>em quadra<Delta v={pct(focusH, prevFocus)} /></p>
          <HourBars values={data.focus} labels={data.labels} />
        </Card>
        <Card i={3} className="pn-a-work" title="Carga de aulas" sub="Horas de aula na semana contra a capacidade">
          <ul className="m-0 grid list-none gap-3 p-0">
            {WORKLOAD.map(([id, h, cap], i) => {
              const over = h > cap;
              const scale = 44;
              return (
                <li key={id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                  <Avatar id={id} src={img[id]} size={36} />
                  <div className="grid min-w-0 gap-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-sm"><b className="truncate font-semibold">{MEMBERS[id].name}</b><span className={cx("pn-num text-[13px] font-[650] whitespace-nowrap", over ? "pn-late" : "pn-t2")}>{h}h / {cap}h</span></div>
                    <span className="pn-well relative block h-2 rounded-full">
                      <motion.i className="absolute inset-y-0 left-0 rounded-full" style={{ background: over ? "var(--pn-danger)" : "var(--pn-accent-ink)" }}
                        initial={reduce ? false : { width: "0%" }} animate={{ width: `${(h / scale) * 100}%` }} transition={{ duration: 1.3, ease: EASE, delay: 0.45 + i * 0.07 }} />
                      <i className="absolute -top-[3px] -bottom-[3px] w-[2.5px] rounded-sm" style={{ left: `${(cap / scale) * 100}%`, background: "var(--pn-text)" }} aria-hidden="true" />
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- drawer */
function TaskDrawer({ task, img, today, wide, onClose, onStatus, onSub }: { task: Task; img: PaneImages; today: Date; wide: boolean; onClose: () => void; onStatus: (s: Status) => void; onSub: (i: number) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => prev?.focus?.();
  }, []);
  const done = task.subs.filter((s) => s.done).length;
  const comments = Array.from({ length: Math.min(task.comments, 2) }, (_, i) => {
    const pool = PROJECTS[task.project].members;
    const who = pool[(task.id.length + i) % pool.length];
    return { who, text: COMMENTS[(Number(task.id.slice(1)) + i) % COMMENTS.length], when: i ? "Ontem" : "há 2 h" };
  });
  return (
    <motion.aside role="dialog" aria-modal="true" aria-label={task.title}
      className={cx("pn-glass pn-thick fixed z-[61] overflow-y-auto overscroll-contain", wide ? "top-[14px] right-[14px] bottom-[14px] w-[min(460px,calc(100vw-28px))] rounded-[32px]" : "inset-x-0 bottom-0 max-h-[86dvh] rounded-t-[30px] rounded-b-none")}
      initial={wide ? { x: "110%" } : { y: "100%" }} animate={wide ? { x: 0 } : { y: 0 }} exit={wide ? { x: "110%", transition: { duration: 0.45, ease: INOUT } } : { y: "100%", transition: { duration: 0.45, ease: INOUT } }} transition={{ duration: 0.65, ease: EASE }}>
      <div className="relative grid gap-[18px] p-[22px] pt-3 md:pt-[22px]">
        {!wide && <span className="pn-fill2 mx-auto mb-1 block h-[5px] w-10 rounded-full" aria-hidden="true" />}
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Fechar" className="pn-ctl pn-ibtn pn-gel absolute top-3.5 right-3.5 z-[2] size-9"><X className="size-[18px]" aria-hidden="true" /></button>
        <div className="flex flex-wrap items-center gap-2 pr-12"><ProjectChip id={task.project} /><PrioPill p={task.priority} /></div>
        <h2 className="pn-display m-0 pr-11 text-[clamp(22px,1vw+16px,28px)] leading-[1.15] font-bold tracking-[-0.02em]">{task.title}</h2>
        <Seg full label="Situação" value={task.status} onChange={onStatus} options={ORDER.map((s) => ({ v: s, l: <span className="truncate">{STATUS_NAME[s]}</span> }))} />
        <dl className="m-0 grid grid-cols-2 gap-2.5">
          {[
            ["Aluno", <><Avatar id={task.who} src={img[task.who]} size={22} /><span className="truncate">{MEMBERS[task.who].name}</span></>],
            ["Prazo", <><CalendarDays className="pn-t2 size-[18px] flex-none" aria-hidden="true" /><span className={cx("truncate", task.status !== "done" && task.due < 0 && "pn-late")}>{task.status === "done" ? doneLabel(task.doneDay ?? 0, today) : dueLabel(task.due, today)}</span></>],
            ["Turma", <><ProjectIcon id={task.project} size={22} /><span className="truncate">{PROJECTS[task.project].name}</span></>],
            ["Aulas previstas", <><span className="pn-num">{task.est}</span></>],
          ].map(([k, v]) => (
            <div key={String(k)} className="pn-fill grid min-w-0 gap-1.5 rounded-2xl px-3.5 py-3">
              <dt className="pn-t2 text-[12.5px] font-semibold">{k}</dt>
              <dd className="m-0 flex min-w-0 items-center gap-2 font-[560]">{v}</dd>
            </div>
          ))}
        </dl>
        <section>
          <header className="mb-2 flex items-center justify-between"><h3 className="pn-display m-0 text-[15px] font-[650]">Etapas</h3>{task.subs.length > 0 && <span className="pn-t2 pn-num text-[13px] font-semibold">{done}/{task.subs.length}</span>}</header>
          {task.subs.length ? (
            <ul className="m-0 grid list-none p-0">
              {task.subs.map((s, i) => (
                <li key={s.t} className={cx(i > 0 && "border-t pn-sep")}>
                  <label className="flex cursor-pointer items-center gap-3 px-0.5 py-[9px]">
                    <input type="checkbox" className="pn-check" checked={s.done} onChange={() => onSub(i)} />
                    <span className={cx(s.done && "pn-t3 line-through")}>{s.t}</span>
                  </label>
                </li>
              ))}
            </ul>
          ) : <p className="pn-t2 m-0 text-sm">Nenhuma etapa ainda.</p>}
        </section>
        <section>
          <h3 className="pn-display m-0 mb-2 text-[15px] font-[650]">Comentários</h3>
          {comments.length ? (
            <ul className="m-0 grid list-none gap-3 p-0">
              {comments.map((c) => (
                <li key={c.text} className="flex gap-2.5"><Avatar id={c.who} src={img[c.who]} size={28} /><p className="m-0 text-[14.5px]">{c.text}<small className="pn-t2 block text-[12.5px]">{MEMBERS[c.who].name} · {c.when}</small></p></li>
              ))}
            </ul>
          ) : <p className="pn-t2 m-0 text-sm">Nenhum comentário ainda.</p>}
        </section>
      </div>
    </motion.aside>
  );
}

/* ------------------------------------------------------ full-template pages */
interface NavItem { v: View; label: string; Icon: LucideIcon; /** A page that arrives in a later step of the project. */ full?: boolean }

const NAV: NavItem[] = [
  { v: "home", label: "Início", Icon: House },
  { v: "tasks", label: "Treinos", Icon: SquareCheckBig },
  { v: "calendar", label: "Agenda", Icon: CalendarDays, full: true },
  { v: "tourn", label: "Torneios", Icon: Flag },
  { v: "projects", label: "Turmas", Icon: Trophy, full: true },
  { v: "insights", label: "Desempenho", Icon: ChartColumn },
  { v: "team", label: "Alunos", Icon: Users, full: true },
  { v: "settings", label: "Ajustes", Icon: Settings },
];
/* phone: the first three working pages sit on the bar, the rest live behind More */
const PHONE_BAR: View[] = ["home", "calendar", "tourn"];
const PHONE_MAIN = NAV.filter((n) => PHONE_BAR.includes(n.v));
const PHONE_MORE = NAV.filter((n) => !PHONE_BAR.includes(n.v));

/** Day offsets of the seeded lessons, to count this week's. */
const EVENT_DAYS = [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 4, 5, 6, 7, 4, -1, -3, -2, 12, 15, 18, 10, 8, 24, -8, -12];
function weekEvents(today: Date) {
  const fromMon = (today.getDay() + 6) % 7;
  return EVENT_DAYS.filter((d) => d >= -fromMon && d <= 6 - fromMon).length;
}

/** What each upcoming page will hold. */
const FULL: Record<FullView, { title: (today: Date) => string; sub: (today: Date) => string; step: string; href: string; points: string[] }> = {
  calendar: {
    title: (d) => d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }),
    sub: (d) => { const n = weekEvents(d); return `${n} aula${n === 1 ? "" : "s"} nesta semana`; },
    step: "Abrir a agenda de verdade", href: "/agenda",
    points: [
      "Professor abre os horários livres por quadra e por dia",
      "Aluno marca a aula pelo site ou pelo botão de WhatsApp com mensagem pronta",
      "Toda aula marcada aparece aqui para o professor confirmar ou remarcar",
      "Visão de mês e de semana, com aulas em grupo, particulares e experimentais",
    ],
  },
  projects: {
    title: () => "Turmas e ranking",
    sub: () => "Séries A, B, C e Iniciantes",
    step: "Ver o ranking e os torneios", href: "/ranking",
    points: [
      "Alunos rankeados por série (A, B, C...) definida pelo professor",
      "Subida e descida de série com base nas avaliações",
      "Eventos e campeonatos regionais só para alunos das arenas cadastradas",
      "Inscrição, chaveamento e resultados de cada torneio",
    ],
  },
  team: {
    title: () => "Alunos",
    sub: () => "12 alunos · 4 turmas",
    step: "Abrir as fichas dos alunos", href: "/alunos",
    points: [
      "Um cartão por aluno com foto, série e próximas aulas",
      "Ficha detalhada: saque, voleio, smash, deslocamento, resistência",
      "O que cada aluno precisa melhorar em quadra, com metas e observações do professor",
      "Histórico de aulas e evolução ao longo do tempo",
    ],
  },
};
const SK_HUES: Hue[] = ["blue", "pink", "purple", "green", "orange", "teal"];
const hv = (h: Hue) => `var(--pn-${h})`;

function Tile({ children, className }: { children?: ReactNode; className?: string }) {
  return <div className={cx("pn-sk relative min-w-0 rounded-[18px]", className)}>{children}</div>;
}
function Bone({ className, style }: { className?: string; style?: CSSProperties }) {
  return <span className={cx("pn-bone", className)} style={style} />;
}
function SkStats({ n }: { n: number }) {
  return (
    <div className={cx("grid gap-2", n === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3")}>
      {Array.from({ length: n }, (_, i) => (
        <Tile key={i} className="grid gap-2 rounded-[14px] px-3 py-2.5">
          <Bone className="h-2 w-2/3" />
          <Bone className="h-3.5 w-1/3" style={{ background: "var(--pn-text-3)" }} />
        </Tile>
      ))}
    </div>
  );
}
function SkTools({ segs }: { segs: number }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="pn-fill flex gap-1 rounded-full p-[3px]">
        {Array.from({ length: segs }, (_, i) => (
          <span key={i} className={cx("h-6 rounded-full", i === 0 ? "pn-lens w-12" : "w-10 sm:w-14", i > 2 && "hidden sm:block")} />
        ))}
      </span>
      <span className="pn-accent h-8 w-24 rounded-full sm:w-28" />
    </div>
  );
}

function CalendarSketch() {
  const bars: Record<number, Hue[]> = { 2: ["blue"], 5: ["pink", "teal"], 9: ["purple"], 11: ["blue", "pink", "green"], 15: ["orange"], 17: ["teal", "blue"], 18: ["purple", "pink"], 19: ["green"], 23: ["blue", "orange"], 26: ["purple"], 30: ["pink", "teal"], 33: ["orange"], 37: ["blue"] };
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="pn-fill flex gap-1 rounded-full p-[3px]">
          <span className="h-6 w-6 rounded-full" /><span className="pn-lens h-6 w-12 rounded-full" /><span className="h-6 w-6 rounded-full" />
        </span>
        <span className="flex items-center gap-2">
          <span className="pn-fill hidden gap-1 rounded-full p-[3px] sm:flex"><span className="pn-lens h-6 w-14 rounded-full" /><span className="h-6 w-12 rounded-full" /></span>
          <span className="pn-accent h-8 w-24 rounded-full sm:w-28" />
        </span>
      </div>
      <div className="grid flex-1 gap-2.5 sm:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Tile className="flex flex-col p-2.5 sm:p-3">
          <div className="grid grid-cols-7 gap-1 pb-2">
            {Array.from({ length: 7 }, (_, i) => <Bone key={i} className="mx-auto h-1.5 w-1/2" />)}
          </div>
          <div className="grid flex-1 auto-rows-fr grid-cols-7 gap-1">
            {Array.from({ length: 42 }, (_, i) => (
              <span key={i} className={cx("relative flex min-h-[34px] flex-col gap-[3px] rounded-[10px] p-1", i === 18 ? "pn-lens" : "pn-fill", (i < 2 || i > 37) && "opacity-45")}>
                <span className={cx("grid size-3.5 place-items-center rounded-full", i === 16 && "pn-accent")}><Bone className="h-1 w-1.5" /></span>
                {(bars[i] ?? []).map((h, k) => <span key={k} className={cx("h-[5px] rounded-full", k > 1 && "hidden sm:block")} style={{ background: hv(h) }} />)}
                {i === 26 ? <span className="absolute top-1 right-1 h-2 w-1.5 rounded-[2px]" style={{ background: hv("orange") }} /> : null}
              </span>
            ))}
          </div>
        </Tile>
        <Tile className="flex flex-col p-3">
          <Bone className="h-3 w-1/2" style={{ background: "var(--pn-text-3)" }} />
          <Bone className="mt-2 h-2 w-1/3" />
          <div className="mt-3 grid flex-1 content-evenly gap-2">
            {(["teal", "blue", "pink", "now", "purple", "orange"] as const).map((h, i) => h === "now" ? (
              <span key={i} className="flex items-center gap-1.5">
                <span className="size-2 flex-none rounded-full" style={{ background: "var(--pn-danger)" }} />
                <span className="h-0.5 flex-1 rounded-full" style={{ background: "var(--pn-danger)" }} />
              </span>
            ) : (
              <span key={i} className="flex items-center gap-2">
                <Bone className="h-1.5 w-7 flex-none" />
                <span className="flex min-w-0 flex-1 items-center gap-2 rounded-[10px] py-2 pr-2 pl-2.5" style={{ background: `color-mix(in srgb,${hv(h)} 16%,transparent)`, boxShadow: `inset 3px 0 0 ${hv(h)}` }}>
                  <Bone className="h-2 flex-1" />
                </span>
              </span>
            ))}
            <span className="mt-1 grid gap-2 border-t pt-3 pn-sep">
              {[0, 1].map((i) => <span key={i} className="flex items-center gap-2"><span className="size-3.5 flex-none rounded-full shadow-[inset_0_0_0_1.5px_var(--pn-text-3)]" /><Bone className="h-2 flex-1" /></span>)}
            </span>
          </div>
        </Tile>
      </div>
    </div>
  );
}

function Ring({ pct, hue }: { pct: number; hue: Hue }) {
  return (
    <span className="grid size-12 flex-none place-items-center rounded-full [mask:radial-gradient(circle,transparent_56%,#000_57%)]"
      style={{ background: `conic-gradient(${hv(hue)} 0 ${pct}%,var(--pn-fill-2) 0)` }} />
  );
}

function ProjectsSketch() {
  const pcts = [59, 55, 63, 88, 8, 100];
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <SkStats n={4} />
      <SkTools segs={4} />
      <div className="grid flex-1 auto-rows-fr gap-2.5 sm:grid-cols-2 2xl:grid-cols-3">
        {SK_HUES.map((h, i) => (
          <Tile key={h} className={cx("flex-col gap-3 p-3", i > 3 ? "hidden 2xl:flex" : i > 1 ? "hidden sm:flex" : "flex")}>
            <span className="flex items-center gap-2.5">
              <span className="pn-picon size-8 rounded-[10px]" style={hueStyle(h)} />
              <Bone className="h-2.5 flex-1" />
              <span className="size-4 flex-none rounded-[4px]" style={i < 3 ? { background: "var(--pn-orange)" } : { boxShadow: "inset 0 0 0 1.5px var(--pn-text-3)" }} />
            </span>
            <span className="grid gap-1.5"><Bone className="h-2 w-full" /><Bone className="h-2 w-3/4" /></span>
            <span className="flex flex-1 items-center gap-3">
              <Ring pct={pcts[i]} hue={h} />
              <span className="grid flex-1 gap-1.5"><Bone className="h-1.5 w-1/3" /><Bone className="h-2 w-4/5" /></span>
            </span>
            <span className="flex items-center gap-2 border-t pt-2.5 pn-sep">
              <span className="flex">{[0, 1, 2].map((k) => <span key={k} className="pn-ring -ml-1.5 size-5 rounded-full first:ml-0" style={{ background: hv(SK_HUES[(i + k + 1) % 6]) }} />)}</span>
              <Bone className="ml-auto h-2 w-10" />
              <Bone className="h-2 w-12" />
            </span>
          </Tile>
        ))}
      </div>
    </div>
  );
}

function TeamSketch() {
  const people: [Presence, number][] = [["online", 64], ["focus", 92], ["meeting", 48], ["online", 108], ["away", 36], ["focus", 72], ["online", 55], ["away", 80], ["meeting", 61]];
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <SkStats n={3} />
      <SkTools segs={5} />
      <div className="grid flex-1 auto-rows-fr grid-cols-2 gap-2.5 sm:grid-cols-3">
        {people.map(([p, load], i) => {
          const tone = load > 100 ? "var(--pn-danger)" : load > 85 ? "var(--pn-orange)" : "var(--pn-green)";
          return (
            <Tile key={i} className={cx("flex-col justify-center gap-2 p-3", i > 5 ? "hidden 2xl:flex" : i > 3 ? "hidden sm:flex" : "flex")}>
              <span className="flex items-center gap-2.5">
                <span className="relative size-9 flex-none rounded-full" style={{ background: `color-mix(in srgb,${hv(SK_HUES[i % 6])} 55%,var(--pn-fill-2))` }}>
                  <span className={cx("pn-presence absolute -right-0.5 -bottom-0.5 size-3", `pn-p-${p}`)} />
                </span>
                <span className="grid flex-1 gap-1.5"><Bone className="h-2.5 w-4/5" /><Bone className="h-2 w-1/2" /></span>
              </span>
              <span className="flex items-center gap-2"><Bone className="h-2 w-1/3" /><Bone className="ml-auto h-2 w-1/4" /></span>
              <span className="pn-meter block"><i style={{ background: tone, transform: `scaleX(${Math.min(1, load / 110)})` }} /></span>
            </Tile>
          );
        })}
      </div>
    </div>
  );
}

const SKETCH: Record<FullView, () => ReactNode> = { calendar: CalendarSketch, projects: ProjectsSketch, team: TeamSketch };

function LockedView({ id, today, reserve }: { id: FullView; today: Date; reserve: number }) {
  const reduce = useReducedMotion();
  const page = FULL[id];
  const nav = NAV.find((n) => n.v === id);
  const Icon = nav?.Icon ?? Lock;
  const name = nav?.label ?? id;
  const Sketch = SKETCH[id];
  return (
    <>
      <Head title={page.title(today)} sub={page.sub(today)} reserve={reserve} />
      <div className="pn-locked">
        <GlassIn i={0} className="min-w-0 p-3 sm:p-4" label={name}>
          <div className="pn-callout relative overflow-hidden rounded-[24px] p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="grid size-10 flex-none place-items-center rounded-[13px] bg-white/18 shadow-[inset_0_1px_0_rgb(255_255_255/.35)]">
                <Icon className="size-5" strokeWidth={1.9} aria-hidden="true" />
              </span>
              <a href={page.href} className="inline-flex items-center gap-1.5 rounded-full bg-white/18 px-3 py-1 text-[12.5px] font-semibold tracking-[0.01em] hover:bg-white/28">
                {page.step} →
              </a>
            </div>
            <h2 className="pn-display mt-4 text-[26px] leading-[1.12] font-bold tracking-[-0.025em] sm:text-[30px]">Já funciona na sua conta</h2>
            <p className="mt-2 text-[15px] leading-[1.45] text-white/80">Este painel é um exemplo. {name} de verdade fica na sua conta:</p>
          </div>
          <ul className="m-0 mt-5 grid list-none gap-3.5 px-1.5 pb-2 sm:px-2">
            {page.points.map((pt, i) => (
              <motion.li key={pt} className="flex gap-3 text-[15.5px] leading-[1.5] font-medium"
                initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.4 + i * 0.07 }}>
                <span aria-hidden="true" className="mt-[8px] size-2.5 flex-none rounded-full" style={{ background: "var(--pn-accent-ink)", boxShadow: "0 0 0 3px var(--pn-accent-soft)" }} />
                {pt}
              </motion.li>
            ))}
          </ul>
        </GlassIn>
        <GlassIn i={1} className="min-w-0 p-3 sm:p-4" inner="flex h-full min-w-0 flex-col">
          <div aria-hidden="true" className="pn-well pointer-events-none flex flex-1 flex-col rounded-[22px] p-2.5 select-none sm:p-3">
            <Sketch />
          </div>
        </GlassIn>
      </div>
    </>
  );
}

/* -------------------------------------------------------------- torneios
   Tournaments of the arena: open only to students of registered arenas.
   Sample data; real sign-ups arrive with step 4. */
type TournStatus = "open" | "live" | "done";
interface Pair { a: MemberId; b: string }
interface Tourn {
  id: string; name: string; place: string; day: number; status: TournStatus; hue: Hue; fee: string;
  cats: { n: string; max: number; pairs: Pair[]; scores: ([number, number] | null)[][] }[];
}
const TOURN_STATUS: Record<TournStatus, string> = { open: "Inscrições abertas", live: "Em andamento", done: "Finalizado" };
const P8: Pair[] = [
  { a: "nia", b: "Rafa Gomes" }, { a: "kwame", b: "Bia Lopes" }, { a: "malik", b: "Diego Rocha" }, { a: "elise", b: "Júlia Pires" },
  { a: "haruto", b: "Caio Freitas" }, { a: "omar", b: "Léo Duarte" }, { a: "ines", b: "Sofia Melo" }, { a: "vikram", b: "Gabi Torres" },
];
const TOURNS: Tourn[] = [
  { id: "verao", name: "Torneio de Verão", place: "Arena Sol · Quadras 1 a 4", day: 33, status: "open", hue: "orange", fee: "R$ 120 por dupla",
    cats: [
      { n: "Série A", max: 16, pairs: P8.slice(0, 3), scores: [] },
      { n: "Série B", max: 16, pairs: P8.slice(3, 6), scores: [] },
      { n: "Série C", max: 16, pairs: P8.slice(6), scores: [] },
      { n: "Mista", max: 12, pairs: [P8[0], P8[4]], scores: [] },
    ] },
  { id: "regional", name: "Regional Litoral Norte", place: "Arena Maré · Ubatuba", day: 0, status: "live", hue: "blue", fee: "R$ 150 por dupla",
    cats: [
      { n: "Série A", max: 8, pairs: P8, scores: [[[6, 3], [4, 6], [6, 2], [7, 5]], [[6, 4], null], [null]] },
      { n: "Série B", max: 8, pairs: [...P8].reverse(), scores: [[[6, 1], [6, 4], null, null], [null, null], [null]] },
    ] },
  { id: "primavera", name: "Copa Primavera", place: "Arena Sol", day: -40, status: "done", hue: "green", fee: "R$ 100 por dupla",
    cats: [{ n: "Série B", max: 8, pairs: P8, scores: [[[3, 6], [6, 2], [6, 4], [2, 6]], [[6, 3], [4, 6]], [[7, 6]]] }] },
];
const ROUND_NAME = ["Quartas", "Semifinal", "Final"];
const pairName = (p: Pair) => `${MEMBERS[p.a].name.split(" ")[0]} / ${p.b.split(" ")[0]}`;
/** Bracket rounds from the first-round pairs: a match's winner is the side with more games. */
function bracket(pairs: Pair[], scores: ([number, number] | null)[][]) {
  const rounds: { x: Pair | null; y: Pair | null; s: [number, number] | null; w: Pair | null }[][] = [];
  let line: (Pair | null)[] = Array.from({ length: 8 }, (_, i) => pairs[i] ?? null);
  for (let r = 0; r < 3; r++) {
    const ms = Array.from({ length: line.length / 2 }, (_, i) => {
      const x = line[2 * i], y = line[2 * i + 1], s = scores[r]?.[i] ?? null;
      return { x, y, s, w: s && x && y ? (s[0] > s[1] ? x : y) : null };
    });
    rounds.push(ms);
    line = ms.map((m) => m.w);
  }
  return rounds;
}

function TournView({ img, today, reserve, notify }: { img: PaneImages; today: Date; reserve: number; notify: (t: string, tone?: "ok" | "info") => void }) {
  const [sel, setSel] = useState(TOURNS[1].id);
  const [cat, setCat] = useState(0);
  const t = TOURNS.find((x) => x.id === sel) ?? TOURNS[0];
  const c = t.cats[Math.min(cat, t.cats.length - 1)];
  const rounds = bracket(c.pairs, c.scores);
  const champ = rounds[2][0].w;
  const date = (o: number) => addDays(today, o).toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
  const pairsIn = TOURNS.reduce((n, x) => n + (x.status === "open" ? x.cats.reduce((m, k) => m + k.pairs.length, 0) : 0), 0);
  return (
    <div>
      <Head title="Torneios" reserve={reserve} sub="Campeonatos da arena e regionais, só para alunos de arenas cadastradas"
        stats={<>
          <StatTile i={0} label="Abertos"><Count value={TOURNS.filter((x) => x.status === "open").length} /></StatTile>
          <StatTile i={1} label="Em andamento"><Count value={TOURNS.filter((x) => x.status === "live").length} /></StatTile>
          <StatTile i={2} label="Duplas inscritas"><Count value={pairsIn} /></StatTile>
        </>}
        actions={<button type="button" onClick={() => window.location.assign("/torneios#novo")} className="pn-ctl pn-btn pn-accent"><Plus aria-hidden="true" />Novo torneio</button>} />
      <div className="grid gap-[var(--pn-gap)] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Card i={0} title="Calendário" sub="Toque em um torneio para ver os detalhes">
          <ul className="m-0 grid list-none gap-1 p-0">
            {TOURNS.map((x) => (
              <li key={x.id}>
                <button type="button" aria-pressed={x.id === sel} onClick={() => { setSel(x.id); setCat(0); }}
                  className={cx("pn-ctl pn-hover flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left", x.id === sel && "pn-fill2")}>
                  <span className="grid size-[42px] flex-none place-items-center rounded-xl text-white" style={{ background: hv(x.hue) }}><Flag className="size-5" aria-hidden="true" /></span>
                  <span className="grid min-w-0 flex-1">
                    <b className="truncate font-semibold">{x.name}</b>
                    <small className="pn-t2 truncate text-[13px]">{x.day === 0 ? "Hoje" : date(x.day)} · {x.place}</small>
                    <span className={cx("mt-1 w-fit rounded-full px-2.5 py-0.5 text-[12px] font-[650]", x.status === "done" ? "pn-fill pn-t2" : "pn-ink")} style={x.status === "done" ? undefined : { background: "var(--pn-accent-soft)" }}>{TOURN_STATUS[x.status]}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
        <Card i={1} title={t.name} sub={`${t.place} · ${t.fee}`}
          tools={t.status === "open" ? <button type="button" onClick={() => notify(`Inscrição enviada para ${t.name} · ${c.n}`, "ok")} className="pn-ctl pn-btn pn-btn-sm pn-accent"><Plus aria-hidden="true" />Inscrever dupla</button> : undefined}>
          <div className="mb-4 overflow-x-auto"><Seg small label="Categoria" value={String(cat)} onChange={(v) => setCat(Number(v))} options={t.cats.map((k, i) => ({ v: String(i), l: k.n }))} /></div>
          {t.status === "open" ? (
            <div>
              <div className="pn-t2 mb-2 flex items-baseline justify-between text-[13.5px] font-[560]"><span>Duplas inscritas</span><b className="pn-num" style={{ color: "var(--pn-text)" }}>{c.pairs.length} / {c.max}</b></div>
              <span className="pn-well relative mb-4 block h-2 overflow-hidden rounded-full"><i className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${(c.pairs.length / c.max) * 100}%`, background: "var(--pn-accent-ink)" }} /></span>
              <ul className="m-0 grid list-none gap-1 p-0">
                {c.pairs.map((p) => (
                  <li key={p.a + p.b} className="flex items-center gap-3 rounded-2xl px-1.5 py-2">
                    <Avatar id={p.a} src={img[p.a]} size={34} />
                    <span className="grid min-w-0"><b className="truncate text-[14.5px] font-semibold">{MEMBERS[p.a].name} e {p.b}</b><small className="pn-t2 text-[13px]">{MEMBERS[p.a].role.split(" · ")[1] ?? c.n} · Arena Sol</small></span>
                  </li>
                ))}
              </ul>
              <p className="pn-t2 mt-3 text-[13px]">Inscrições até {date(t.day - 5)} · só alunos de arenas cadastradas podem se inscrever</p>
            </div>
          ) : (
            <div>
              {champ && <p className="mb-3 flex items-center gap-2 text-[15px] font-semibold"><Trophy className="pn-ink size-5" aria-hidden="true" />Campeões: {pairName(champ)}</p>}
              <div className="overflow-x-auto pb-1">
                <div className="grid min-w-[560px] grid-cols-3 gap-3" role="list" aria-label={`Chaveamento ${c.n}`}>
                  {rounds.map((ms, r) => (
                    <div key={r} role="listitem" className="flex flex-col gap-2.5">
                      <h3 className="pn-t3 m-0 text-xs font-[650] tracking-[.06em] uppercase">{ROUND_NAME[r]}</h3>
                      <div className="flex flex-1 flex-col justify-around gap-2.5">
                      {ms.map((m, i) => (
                        <div key={i} className="pn-well grid gap-px overflow-hidden rounded-xl text-[13.5px]">
                          {([m.x, m.y] as (Pair | null)[]).map((p, k) => (
                            <div key={k} className={cx("flex items-center justify-between gap-2 px-2.5 py-1.5", m.w && p === m.w && "font-bold")}>
                              <span className={cx("truncate", !p && "pn-t3")}>{p ? pairName(p) : "A definir"}</span>
                              <span className="pn-num flex-none">{m.s ? m.s[k] : "–"}</span>
                            </div>
                          ))}
                        </div>
                      ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- settings
   Built like the template's Settings (iOS Settings): inset grouped lists of
   cells, each with a coloured tile, a label and its control on the right.
   Appearance re-tints the whole dashboard live. */
interface Profile { name: string; email: string; role: string }
type AlertKey = "mentions" | "due" | "meetings" | "digest" | "focusEnd";
type Alerts = Record<AlertKey, boolean>;
interface LookState { theme: Theme; wall: PaneWallpaper; accent: string; glass: PaneGlass; solid: boolean }

const SECTIONS: { id: "profile" | "notifications" | "appearance"; label: string; Icon: LucideIcon; hue: Hue }[] = [
  { id: "profile", label: "Perfil", Icon: User, hue: "blue" },
  { id: "notifications", label: "Notificações", Icon: Bell, hue: "pink" },
  { id: "appearance", label: "Aparência", Icon: Palette, hue: "purple" },
];
const ALERTS: [AlertKey, string, string, LucideIcon, Hue][] = [
  ["mentions", "Menções", "Quando um aluno comentar em uma meta", MessageCircle, "blue"],
  ["due", "Prazos", "Na manhã em que uma meta vence", Flag, "orange"],
  ["meetings", "Aulas", "Cinco minutos antes de começar", CalendarDays, "pink"],
  ["digest", "Resumo do dia", "Um resumo às 9:00", Inbox, "teal"],
  ["focusEnd", "Fim do treino", "Quando o cronômetro termina", Timer, "purple"],
];


function TileIcon({ Icon, hue, size = 32 }: { Icon: LucideIcon; hue: Hue; size?: number }) {
  return <span className="pn-picon" style={hueStyle(hue, { width: size, height: size })} aria-hidden="true"><Icon style={{ width: size * 0.53, height: size * 0.53 }} strokeWidth={2} /></span>;
}

function Cell({ Icon, hue, label, hint, htmlFor, labelId, hintId, block, children }: {
  Icon: LucideIcon; hue: Hue; label: string; hint?: ReactNode; htmlFor?: string; labelId?: string; hintId?: string; block?: boolean; children?: ReactNode;
}) {
  const text = (
    <>
      <b className="text-[15px] font-[580]">{label}</b>
      {hint ? <small id={hintId} className="pn-t2 text-[13px]">{hint}</small> : null}
    </>
  );
  return (
    <li className={cx("pn-cell", block && "pn-cell-block")}>
      <TileIcon Icon={Icon} hue={hue} />
      <div className="pn-cell-main">
        {htmlFor
          ? <label htmlFor={htmlFor} id={labelId} className="grid min-w-0 cursor-pointer gap-px">{text}</label>
          : <span id={labelId} className="grid min-w-0 gap-px">{text}</span>}
        {children ? (block ? children : <div className="ml-auto flex flex-none items-center">{children}</div>) : null}
      </div>
    </li>
  );
}

function Switch({ id, on, onChange, labelledBy, describedBy }: { id: string; on: boolean; onChange: (v: boolean) => void; labelledBy: string; describedBy?: string }) {
  return <button id={id} type="button" role="switch" aria-checked={on} aria-labelledby={labelledBy} aria-describedby={describedBy} onClick={() => onChange(!on)} className="pn-switch" />;
}

/** Arrow keys, Home and End move the choice in a radiogroup and carry focus with it. */
function radioKeys<T>(items: readonly T[], value: T, set: (v: T) => void) {
  return (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const i = items.indexOf(value);
    let n = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % items.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + items.length) % items.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = items.length - 1;
    if (n < 0) return;
    e.preventDefault();
    set(items[n]);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[n]?.focus();
  };
}

/** A small picture of a wallpaper in the current theme: its colour fields under three little panes. */
function wallArt(w: PaneWallpaper, t: Theme): CSSProperties {
  const { c, line, bub } = WALLS[w][t];
  const [bg1, bg2, a1, , b1, , c1, , d1] = c;
  if (!line && !bub) return { background: bg1 };
  return {
    background: `radial-gradient(75% 65% at 8% 0%,${a1},transparent 72%),radial-gradient(60% 70% at 100% 8%,${d1},transparent 70%),radial-gradient(95% 60% at 20% 100%,${b1},transparent 72%),radial-gradient(70% 55% at 96% 100%,${c1},transparent 70%),linear-gradient(135deg,${bg1},${bg2})`,
  };
}

function SettingsGroup({ id, i, title, sub, children }: { id: string; i: number; title: string; sub: string; children: ReactNode }) {
  return (
    <GlassIn i={i} id={id} className="min-w-0 scroll-mt-24 px-4 pt-4 pb-1.5 sm:px-[clamp(16px,.6vw+12px,22px)] sm:pt-[clamp(16px,.6vw+12px,22px)]" label={title} inner="flex min-w-0 flex-col">
      <header className="mb-1.5">
        <h2 className="pn-display m-0 text-[19px] leading-tight font-[650] tracking-[-0.01em]">{title}</h2>
        <p className="pn-t2 mt-0.5 text-[13.5px]">{sub}</p>
      </header>
      {children}
    </GlassIn>
  );
}

function SettingsView({ uid, img, reserve, look, setLook, profile, setProfile, alerts, setAlerts, notify }: {
  uid: string; img: PaneImages; reserve: number; look: LookState; setLook: (l: Partial<LookState>) => void;
  profile: Profile; setProfile: (p: Profile) => void; alerts: Alerts; setAlerts: (a: Alerts) => void; notify: (t: string, tone?: "ok" | "info") => void;
}) {
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState<(typeof SECTIONS)[number]["id"]>("profile");
  const lockUntil = useRef(0);
  const saved = useRef(profile);
  const id = (k: string) => `${uid}-set-${k}`;

  /* the section list follows the scroll */
  useEffect(() => {
    const seen = new Set<string>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { const k = (e.target as HTMLElement).dataset.sec ?? ""; if (e.isIntersecting) seen.add(k); else seen.delete(k); });
      if (Date.now() < lockUntil.current) return;
      const first = SECTIONS.find((s) => seen.has(s.id));
      if (first) setCurrent(first.id);
    }, { rootMargin: "-20% 0px -55% 0px" });
    SECTIONS.forEach((s) => { const el = document.getElementById(id(s.id)); if (el) { el.dataset.sec = s.id; io.observe(el); } });
    return () => io.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const goTo = (k: (typeof SECTIONS)[number]["id"]) => {
    setCurrent(k);
    lockUntil.current = Date.now() + 1000;
    document.getElementById(id(k))?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  /* profile: live as you type, checked and confirmed when you leave a field */
  const field = (k: keyof Profile, label: string, Icon: LucideIcon, hue: Hue, type: string, auto: string) => (
    <Cell key={k} Icon={Icon} hue={hue} label={label} htmlFor={id(k)}>
      <input id={id(k)} className="pn-cinput" type={type} value={profile[k]} autoComplete={auto} spellCheck={false}
        onChange={(e) => setProfile({ ...profile, [k]: e.target.value })}
        onBlur={() => {
          const v = { name: profile.name.trim(), email: profile.email.trim(), role: profile.role.trim() };
          if (!v.name) { setProfile({ ...v, name: saved.current.name }); notify("O nome não pode ficar vazio", "info"); return; }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) { setProfile({ ...v, email: saved.current.email }); notify("Esse e-mail não parece certo", "info"); return; }
          setProfile(v);
          if (v.name !== saved.current.name || v.email !== saved.current.email || v.role !== saved.current.role) { saved.current = v; notify("Salvo", "ok"); }
        }} />
    </Cell>
  );

  const accents = ACCENT_IDS;
  const wallIds = WALLPAPERS.map(([w]) => w);
  const curWall = WALLPAPERS.find(([w]) => w === look.wall)?.[1] ?? "";
  const curAccent = isAccent(look.accent) ? ACCENTS[look.accent].name : "Personalizada";

  return (
    <div>
      <Head title="Ajustes" sub="Seu perfil, a aparência do painel e os avisos" reserve={reserve} />
      <div className="grid gap-[var(--pn-gap)] lg:grid-cols-[minmax(220px,264px)_minmax(0,1fr)] lg:items-start">
        <GlassIn i={0} className="hidden p-2.5 lg:sticky lg:top-[88px] lg:block min-[1360px]:top-[14px]" label="Seções dos ajustes" inner="grid gap-2">
          <button type="button" onClick={() => goTo("profile")} className="pn-ctl flex min-w-0 items-center gap-3 border-b px-2.5 pt-2 pb-3.5 text-left pn-sep">
            <Avatar id="lin" src={img.lin} size={44} />
            <span className="grid min-w-0"><b className="pn-display truncate text-[15.5px] font-[650]">{profile.name || "—"}</b><small className="pn-t2 truncate text-[13px]">{profile.email}</small></span>
          </button>
          <nav aria-label="Seções dos ajustes" className="grid gap-0.5">
            {SECTIONS.map((s) => {
              const on = current === s.id;
              return (
                <button key={s.id} type="button" onClick={() => goTo(s.id)} aria-current={on ? "true" : undefined}
                  className={cx("pn-ctl pn-snav-item relative isolate flex h-[50px] items-center gap-3 rounded-[16px] px-2.5 text-[15px]", on ? "font-[620]" : "font-[560]")}>
                  {on && <motion.span layoutId={`${uid}-snav`} className="pn-lens absolute inset-0 -z-10 rounded-[16px]" transition={SPRING} />}
                  <TileIcon Icon={s.Icon} hue={s.hue} size={30} />
                  {s.label}
                </button>
              );
            })}
          </nav>
        </GlassIn>

        <div className="grid min-w-0 gap-[var(--pn-gap)]">
          <SettingsGroup id={id("profile")} i={1} title="Perfil" sub="Como alunos e arenas veem você">
            <div className="flex min-w-0 items-center gap-[18px] border-b pt-2.5 pb-4 pn-sep">
              <span className="relative flex-none">
                <Avatar id="lin" src={img.lin} size={72} label={profile.name} />
                <i className="pn-presence pn-p-online absolute right-0.5 bottom-0.5 size-4" aria-hidden="true" />
              </span>
              <span className="grid min-w-0 gap-0.5">
                <b className="pn-display truncate text-[clamp(20px,.8vw+14px,26px)] leading-[1.15] font-bold tracking-[-0.02em]">{profile.name || "—"}</b>
                <span className="pn-t2 truncate text-[15px] font-[560]">{profile.role}</span>
                <small className="pn-t2 truncate text-[13.5px]">{profile.email}</small>
              </span>
            </div>
            <ul className="m-0 grid list-none p-0">
              {field("name", "Nome", User, "blue", "text", "name")}
              {field("email", "E-mail", Mail, "purple", "email", "email")}
              {field("role", "Função", Briefcase, "teal", "text", "organization-title")}
            </ul>
          </SettingsGroup>

          <SettingsGroup id={id("notifications")} i={2} title="Notificações" sub="Quando o painel avisa você">
            <ul className="m-0 grid list-none p-0">
              {ALERTS.map(([k, label, hint, Icon, hue]) => (
                <Cell key={k} Icon={Icon} hue={hue} label={label} hint={hint} htmlFor={id(`n-${k}`)} labelId={id(`n-${k}-l`)} hintId={id(`n-${k}-h`)}>
                  <Switch id={id(`n-${k}`)} on={alerts[k]} onChange={(v) => setAlerts({ ...alerts, [k]: v })} labelledBy={id(`n-${k}-l`)} describedBy={id(`n-${k}-h`)} />
                </Cell>
              ))}
            </ul>
          </SettingsGroup>

          <SettingsGroup id={id("appearance")} i={3} title="Aparência" sub="O painel inteiro muda de cor pelo vidro">
            <ul className="m-0 grid list-none p-0">
              <Cell Icon={Moon} hue="purple" label="Tema" hint="Vidro claro ou escuro">
                <Seg small label="Tema" value={look.theme} onChange={(v) => setLook({ theme: v })}
                  options={[{ v: "light", l: <><Sun className="size-[15px]" strokeWidth={2} aria-hidden="true" />Claro</> }, { v: "dark", l: <><Moon className="size-[15px]" strokeWidth={2} aria-hidden="true" />Escuro</> }]} />
              </Cell>
              <Cell block Icon={Palette} hue="pink" label="Fundo" hint={curWall} labelId={id("wall-l")}>
                <div role="radiogroup" aria-labelledby={id("wall-l")} className="pn-wps pn-bleed" onKeyDown={radioKeys(wallIds, look.wall, (w) => setLook({ wall: w }))}>
                  {WALLPAPERS.map(([w, name]) => {
                    const on = look.wall === w;
                    return (
                      <button key={w} type="button" role="radio" aria-checked={on} aria-label={`Fundo ${name}`} tabIndex={on ? 0 : -1} onClick={() => setLook({ wall: w })} className="pn-wp">
                        <span className="pn-wp-art" style={wallArt(w, look.theme)} aria-hidden="true">
                          <i className="top-[10%] bottom-[10%] left-[7%] w-[19%] rounded-[7px]" />
                          <i className="top-[10%] right-[8%] left-[32%] h-[38%] rounded-[7px]" />
                          <i className="top-[56%] left-[32%] h-[13%] w-[34%] rounded-full" />
                          <span className="pn-wp-tick"><Check className="size-[13px]" strokeWidth={3} /></span>
                        </span>
                        <span className="pn-wp-name">{name}</span>
                      </button>
                    );
                  })}
                </div>
              </Cell>
              <Cell block Icon={Palette} hue="orange" label="Cor de destaque" hint={curAccent} labelId={id("acc-l")}>
                <div role="radiogroup" aria-labelledby={id("acc-l")} className="pn-sws pn-bleed" onKeyDown={radioKeys(accents, look.accent as PaneAccent, (a) => setLook({ accent: a }))}>
                  {accents.map((a, i) => {
                    const on = look.accent === a;
                    const tab = on || (!isAccent(look.accent) && i === 0);
                    return (
                      <button key={a} type="button" role="radio" aria-checked={on} aria-label={ACCENTS[a].name} title={ACCENTS[a].name} tabIndex={tab ? 0 : -1} onClick={() => setLook({ accent: a })}
                        className="pn-sw" style={{ ["--sw" as string]: ACCENTS[a][look.theme][0] }}>
                        <span className="pn-sw-dot"><Check className="size-4" strokeWidth={2.8} aria-hidden="true" /></span>
                      </button>
                    );
                  })}
                </div>
              </Cell>
              <Cell Icon={Layers} hue="blue" label="Vidro" hint="Transparente mostra mais do fundo">
                <Seg small label="Vidro" value={look.glass} onChange={(v) => setLook({ glass: v })} options={[{ v: "clear", l: "Transparente" }, { v: "tinted", l: "Fosco" }]} />
              </Cell>
              <Cell Icon={Shield} hue="green" label="Reduzir transparência" hint="Superfícies sólidas, sem vidro" htmlFor={id("solid")} labelId={id("solid-l")} hintId={id("solid-h")}>
                <Switch id={id("solid")} on={look.solid} onChange={(v) => setLook({ solid: v })} labelledBy={id("solid-l")} describedBy={id("solid-h")} />
              </Cell>
            </ul>
          </SettingsGroup>
        </div>
      </div>
    </div>
  );
}

function TabBar({ view, onGo, uid, onSearch, real }: { view: View; onGo: (v: View) => void; uid: string; onSearch: () => void; real?: PainelReal }) {
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const sheetId = `${uid}-more`;
  const moreOn = !PHONE_BAR.includes(view);
  const moreLabel = NAV.find((n) => n.v === view)?.label;
  const close = useCallback(() => { setOpen(false); moreRef.current?.focus(); }, []);

  useEffect(() => {
    if (!open) return;
    sheetRef.current?.querySelector<HTMLElement>("[data-sheet-item]")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); close(); }
      if (e.key === "Tab" && sheetRef.current) {
        const els = Array.from(sheetRef.current.querySelectorAll<HTMLElement>("button"));
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    const mq = window.matchMedia("(min-width: 768px)");
    const wideNow = () => { if (mq.matches) setOpen(false); };
    document.addEventListener("keydown", key);
    mq.addEventListener("change", wideNow);
    return () => { document.removeEventListener("keydown", key); mq.removeEventListener("change", wideNow); };
  }, [open, close]);

  const cell = (on: boolean) => cx("pn-ctl relative isolate grid h-full w-full min-w-0 place-items-center content-center gap-0.5 rounded-full text-[11px] leading-none font-semibold", !on && "pn-t2");
  const lens = <motion.span layoutId={`${uid}-tab`} className="pn-lens absolute inset-0 -z-10 rounded-full" transition={SPRING} />;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.button key="scrim" type="button" tabIndex={-1} aria-label="Fechar mais páginas" onClick={close}
            className="fixed inset-0 z-[44] cursor-default md:hidden" style={{ background: "var(--pn-scrim)" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {open && (
          <motion.div key="sheet" ref={sheetRef} id={sheetId} role="dialog" aria-modal="true" aria-label="Mais páginas"
            className="pn-glass pn-thick fixed right-3 bottom-[calc(88px+env(safe-area-inset-bottom))] left-3 z-[46] mx-auto max-w-[360px] origin-bottom rounded-[28px] p-2.5 md:hidden"
            initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.99, transition: { duration: 0.3, ease: EASE } }} transition={{ duration: 0.5, ease: EASE }}>
            <div className="flex items-center justify-between px-2.5 pt-1 pb-1">
              <p className="pn-display m-0 text-base font-[650]">Mais</p>
              <button type="button" onClick={close} aria-label="Fechar" className="pn-ctl pn-ibtn"><X className="size-[18px]" strokeWidth={2} aria-hidden="true" /></button>
            </div>
            <ul className="m-0 grid list-none gap-0.5 p-0">
              {PHONE_MORE.map(({ v, label, Icon, full }) => {
                const on = view === v;
                return (
                  <li key={v}>
                    <button type="button" data-sheet-item aria-current={on ? "page" : undefined} onClick={() => { onGo(v); close(); }}
                      className={cx("pn-ctl relative isolate flex h-12 w-full items-center gap-3 rounded-[16px] px-3 text-left text-[15px]", on ? "font-semibold" : "pn-t2 pn-hover hover:text-[var(--pn-text)]")}
                      style={on ? { color: "var(--pn-text)" } : undefined}>
                      {on && <span className="pn-lens absolute inset-0 -z-10 rounded-[16px]" />}
                      <Icon className="size-5 flex-none" strokeWidth={1.8} style={on ? { color: "var(--pn-accent-ink)" } : undefined} aria-hidden="true" />
                      {label}
                      {full && !real && <Lock aria-hidden="true" className="pn-t3 ml-auto size-3.5 flex-none opacity-80" strokeWidth={2} />}
                      {full && <span className="sr-only">, em breve</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
      <nav aria-label="Principal" className="pointer-events-none sticky bottom-0 z-40 flex items-center gap-2.5 px-3 pb-3 md:hidden">
        <div className="pn-glass pn-chrome pointer-events-auto grid h-16 min-w-0 flex-1 grid-cols-4 rounded-full p-1">
          {PHONE_MAIN.map(({ v, label, Icon }) => {
            const on = view === v;
            return (
              <button key={v} type="button" onClick={() => onGo(v)} aria-current={on ? "page" : undefined} className={cell(on)} style={on ? { color: "var(--pn-accent-ink)" } : undefined}>
                {on && lens}
                <Icon className="size-[23px]" strokeWidth={1.8} aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
          <button ref={moreRef} type="button" aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? sheetId : undefined} onClick={() => setOpen((o) => !o)}
            className={cell(moreOn)} style={moreOn ? { color: "var(--pn-accent-ink)" } : undefined}>
            {moreOn && lens}
            <Ellipsis className="size-[23px]" strokeWidth={1.8} aria-hidden="true" />
            <span>Mais</span>
            {moreOn && moreLabel ? <span className="sr-only">, showing {moreLabel}</span> : null}
          </button>
        </div>
        {!real && <button type="button" onClick={onSearch} aria-label="Filtrar metas" className="pn-ctl pn-glass pn-chrome pointer-events-auto grid size-16 flex-none place-items-center rounded-full"><Search className="size-[22px]" strokeWidth={1.8} aria-hidden="true" /></button>}
      </nav>
    </>
  );
}

/* ------------------------------------------------------------------- root */

export default function PaneDashboard({
  workspace = "Arena Sol",
  userName = "Luana Prado",
  userRole = "Professora",
  userEmail,
  accent = "blue",
  wallpaper = "ash",
  theme: themeProp = "light",
  glass = "tinted",
  solid = false,
  images,
  className = "",
  real,
}: PaneDashboardProps) {
  const img = useMemo<PaneImages>(() => ({ ...IMAGES, ...images }), [images]);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const reduce = useReducedMotion();
  /* the look: props give the first values, Settings (and the toolbar toggle) change them live */
  const [theme, setTheme] = useState<Theme>(themeProp);
  const [wall, setWall] = useState<PaneWallpaper>(wallpaper);
  const [accentV, setAccentV] = useState<string>(accent);
  const [glassV, setGlassV] = useState<PaneGlass>(glass);
  const [solidV, setSolidV] = useState(solid);
  useEffect(() => setTheme(themeProp), [themeProp]);
  useEffect(() => setWall(wallpaper), [wallpaper]);
  useEffect(() => setAccentV(accent), [accent]);
  useEffect(() => setGlassV(glass), [glass]);
  useEffect(() => setSolidV(solid), [solid]);
  const look: LookState = { theme, wall, accent: accentV, glass: glassV, solid: solidV };
  const setLook = (l: Partial<LookState>) => {
    if (l.theme) setTheme(l.theme);
    if (l.wall) setWall(l.wall);
    if (l.accent) setAccentV(l.accent);
    if (l.glass) setGlassV(l.glass);
    if (l.solid !== undefined) setSolidV(l.solid);
  };
  const [profile, setProfile] = useState<Profile>(() => ({ name: userName, email: userEmail ?? `${(userName.split(" ")[0] || "you").toLowerCase()}@arenasol.com.br`, role: userRole }));
  useEffect(() => setProfile({ name: userName, email: userEmail ?? `${(userName.split(" ")[0] || "you").toLowerCase()}@arenasol.com.br`, role: userRole }), [userName, userRole, userEmail]);
  const [alerts, setAlerts] = useState<Alerts>({ mentions: true, due: true, meetings: true, digest: false, focusEnd: true });
  const [view, setView] = useState<View>("home");
  const [tasks, setTasks] = useState<Task[]>(SEED);
  const [filter, setFilter] = useState<Filter>({ project: "", mine: false, q: "" });
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [pop, setPop] = useState<Pop>(null);
  const [notices, setNotices] = useState<Notice[]>(NOTICES);
  const [adding, setAdding] = useState<Status | null>(null);
  const [fresh, setFresh] = useState<Set<string>>(() => new Set());
  const [celebrate, setCelebrate] = useState<string | null>(null);
  const [focusLen, setFocusLen] = useState(25);
  const [focusMin, setFocusMin] = useState(40);
  const [run, setRun] = useState<FocusRun | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [islandFull, setIslandFull] = useState(false);
  const [today, setToday] = useState(() => new Date());
  const [nowH, setNowH] = useState(DEMO_START_H);
  const wide = useMedia("(min-width: 768px)");
  const xl = useMedia("(min-width: 1280px)");
  const band = useMedia("(min-width: 1360px)");
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);
  const islandBoxRef = useRef<HTMLDivElement>(null);
  const [toolsW, setToolsW] = useState(220);
  const [islandW, setIslandW] = useState(300);
  const noteTimer = useRef(0);
  const noteSeq = useRef(0);
  const glint = useRef({ pane: null as HTMLElement | null, x: 0, y: 0, tx: 0, ty: 0, raf: 0 });

  const meName = profile.name.trim() || userName;
  const me = { ...MEMBERS.lin, name: meName, role: profile.role };
  const firstName = meName.split(" ")[0] || meName;

  /* the demo clock: opens at 1:42 PM and runs in real time from there */
  useEffect(() => {
    const t0 = Date.now();
    setToday(new Date());
    const id = window.setInterval(() => setNowH(DEMO_START_H + (Date.now() - t0) / 3_600_000), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => {
      if (toolsRef.current) setToolsW(toolsRef.current.offsetWidth);
      if (islandBoxRef.current) setIslandW(islandBoxRef.current.offsetWidth);
    });
    if (toolsRef.current) ro.observe(toolsRef.current);
    if (islandBoxRef.current) ro.observe(islandBoxRef.current);
    return () => ro.disconnect();
  }, [wide]);

  const notify = useCallback((text: string, tone: "ok" | "info" = "info", undo?: () => void) => {
    window.clearTimeout(noteTimer.current);
    setIslandFull(false);
    setNote({ id: ++noteSeq.current, text, tone, undo });
    noteTimer.current = window.setTimeout(() => setNote(null), undo ? 4200 : 2800);
  }, []);
  useEffect(() => () => window.clearTimeout(noteTimer.current), []);

  /* focus timer */
  useEffect(() => {
    if (!run || run.paused) return;
    const id = window.setInterval(() => {
      setRun((r) => (r && !r.paused ? { ...r, left: r.left - 1 } : r));
    }, 1000);
    return () => window.clearInterval(id);
  }, [run?.paused, run !== null]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (run && run.left <= 0) {
      setFocusMin((m) => m + run.total / 60);
      setRun(null);
      notify(`Treino concluído · ${Math.round(run.total / 60)} min`, "ok");
    }
  }, [run, notify]);
  const startFocus = (task: string | null) => {
    setRun({ total: focusLen * 60, left: focusLen * 60, paused: false, task });
    notify(`Treino iniciado · ${focusLen} min`, "info");
  };
  const pauseFocus = () => setRun((r) => (r ? { ...r, paused: !r.paused } : r));
  const addFive = () => setRun((r) => (r ? { ...r, left: r.left + 300, total: r.total + 300 } : r));
  const stopFocus = () => {
    if (!run) return;
    const mins = Math.max(1, Math.round((run.total - run.left) / 60));
    setFocusMin((m) => m + mins);
    setRun(null);
    setIslandFull(false);
    notify(`${mins} min de treino salvos`, "ok");
  };

  /* tasks */
  const flash = useCallback((id: string) => { setCelebrate(id); window.setTimeout(() => setCelebrate((c) => (c === id ? null : c)), 1200); }, []);
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;
  /** Moves a task; `before` is the card it lands above, "top", or null for the end of the column. */
  const setStatus = useCallback((id: string, to: Status, before: string | null | "top") => {
    const all = tasksRef.current;
    const t = all.find((x) => x.id === id);
    if (!t) return;
    const from = t.status;
    const moved: Task = { ...t, status: to, prev: from !== to ? from : t.prev, doneDay: to === "done" ? (from === "done" ? t.doneDay : 0) : undefined };
    const col = all.filter((x) => x.status === to && x.id !== id).sort((a, b) => a.order - b.order);
    let at = before === "top" ? 0 : before ? col.findIndex((x) => x.id === before) : col.length;
    if (at < 0) at = col.length;
    col.splice(at, 0, moved);
    const order = new Map(col.map((x, i) => [x.id, i]));
    const next = all.map((x) => (x.id === id ? { ...moved, order: order.get(id) ?? 0 } : order.has(x.id) ? { ...x, order: order.get(x.id) ?? x.order } : x));
    setTasks(next);
    if (to === "done" && from !== "done") { flash(id); notify(`“${t.title}” is done`, "ok", () => setTasks(all)); }
    else if (to !== from) notify(`Movido para ${STATUS_NAME[to]}`, "info", () => setTasks(all));
  }, [notify]);
  const toggleDone = (id: string, done: boolean) => {
    const t = tasks.find((x) => x.id === id);
    if (!t) return;
    setStatus(id, done ? "done" : t.prev && t.prev !== "done" ? t.prev : "todo", done ? "top" : null);
  };
  const addTask = (s: Status, title: string) => {
    const id = `n${Date.now().toString(36)}`;
    setTasks((all) => [{ id, title, project: filter.project || "tide", status: s, priority: "medium", who: "lin", due: 2, doneDay: s === "done" ? 0 : undefined, order: -1, subs: [], comments: 0, est: 1 }, ...all]);
    setFresh((f) => new Set(f).add(id));
    setAdding(null);
    notify(`Adicionado em ${STATUS_NAME[s]}`, "ok");
  };
  const toggleSub = (id: string, i: number) => setTasks((all) => all.map((t) => (t.id === id ? { ...t, subs: t.subs.map((s, j) => (j === i ? { ...s, done: !s.done } : s)) } : t)));

  /* navigation */
  const go = useCallback((v: View) => {
    const href = real?.links[v as keyof PainelReal["links"]];
    if (href) { window.location.href = href; return; }
    setView(v);
    setPop(null);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    const r = rootRef.current?.getBoundingClientRect();
    if (r && r.top < 0) window.scrollBy({ top: r.top });
  }, [real]);
  // /painel#agenda opens the Agenda tab, so links elsewhere can land on it
  useEffect(() => {
    const sync = () => { if (window.location.hash === "#agenda") setView("calendar"); };
    sync(); window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const showProject = (p: ProjectId) => { setFilter({ project: p, mine: false, q: "" }); go("tasks"); };
  const newTask = () => { go("tasks"); setAdding("todo"); };
  const focusFilter = () => {
    go("tasks");
    window.setTimeout(() => rootRef.current?.querySelector<HTMLInputElement>("[data-pn-filter]")?.focus(), 60);
  };

  /* overlays: Esc and outside clicks */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (pop) setPop(null);
      else if (drawerId) setDrawerId(null);
      else if (islandFull) setIslandFull(false);
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element;
      if (pop && !t.closest("[data-pn-pop]") && !t.closest("[data-pn-pop-anchor]")) setPop(null);
      if (islandFull && !t.closest("[data-pn-island]")) setIslandFull(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onDown); };
  }, [pop, drawerId, islandFull]);

  /* the feel of water: a soft glint trails the pointer over glass, easing after it rather than snapping */
  const clearGlint = (el: HTMLElement | null) => { el?.style.removeProperty("--gx"); el?.style.removeProperty("--gy"); };
  const stepGlint = () => {
    const g = glint.current;
    g.raf = 0;
    if (!g.pane) return;
    g.x += (g.tx - g.x) * 0.12;
    g.y += (g.ty - g.y) * 0.12;
    g.pane.style.setProperty("--gx", `${g.x.toFixed(1)}px`);
    g.pane.style.setProperty("--gy", `${g.y.toFixed(1)}px`);
    if (Math.abs(g.tx - g.x) > 0.4 || Math.abs(g.ty - g.y) > 0.4) g.raf = requestAnimationFrame(stepGlint);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const g = glint.current;
    const pane = (e.target as Element).closest<HTMLElement>(".pn-glass:not(.pn-thick)");
    const r = pane?.getBoundingClientRect();
    const px = r ? e.clientX - r.left : 0, py = r ? e.clientY - r.top : 0;
    if (pane !== g.pane) { clearGlint(g.pane); g.pane = pane; g.x = px; g.y = py; }
    if (!pane) return;
    g.tx = px; g.ty = py;
    if (reduce) { pane.style.setProperty("--gx", `${px}px`); pane.style.setProperty("--gy", `${py}px`); return; }
    if (!g.raf) g.raf = requestAnimationFrame(stepGlint);
  };
  const onPointerLeave = () => { const g = glint.current; cancelAnimationFrame(g.raf); g.raf = 0; clearGlint(g.pane); g.pane = null; };
  useEffect(() => () => cancelAnimationFrame(glint.current.raf), []);

  const popKey = pop ? (pop.kind === "card" ? `c-${pop.id}` : "bell") : "";
  useEffect(() => {
    if (!popKey) return;
    const id = window.requestAnimationFrame(() => rootRef.current?.querySelector<HTMLButtonElement>("[data-pn-pop] button:not(:disabled)")?.focus());
    return () => window.cancelAnimationFrame(id);
  }, [popKey]);

  const unread = notices.filter((n) => !n.read).length;
  const islandMode: "hidden" | "compact" | "note" | "full" = note ? "note" : run ? (islandFull ? "full" : "compact") : "hidden";
  const reserve = band ? toolsW + 28 + (run ? 216 : 0) : 0;
  const drawerTask = drawerId ? tasks.find((t) => t.id === drawerId) : undefined;
  const pinned: ProjectId[] = ["tide", "orbit", "facet"];

  const wallVars = useMemo(() => wallVarsOf(wall, theme), [wall, theme]);
  /* a new wallpaper (or theme) dissolves in: the old room fades off the top of the new one */
  const [ghost, setGhost] = useState<{ key: number; vars: Record<string, string> } | null>(null);
  const prevWall = useRef(wallVars);
  useEffect(() => {
    if (prevWall.current === wallVars) return;
    if (!reduce) setGhost({ key: Date.now(), vars: prevWall.current });
    prevWall.current = wallVars;
  }, [wallVars, reduce]);
  const acc = isAccent(accentV) ? ACCENTS[accentV] : null;
  const accVars: Record<string, string> = acc
    ? { "--pn-accent": acc[theme][0], "--pn-accent-ink": acc[theme][1], ...(acc.on ? { "--pn-switch-on": acc.on[theme === "light" ? 0 : 1] } : {}) }
    : { "--pn-accent": accentV };
  const vars = { ...wallVars, ...accVars } as CSSProperties;

  const themeBtn = (
    <button type="button" onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))} aria-label={theme === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro"} className="pn-ctl pn-ibtn relative size-11 overflow-hidden md:size-[46px]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={theme} className="grid place-items-center" initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
          {theme === "dark" ? <Sun className="size-[21px]" strokeWidth={1.8} aria-hidden="true" /> : <Moon className="size-[21px]" strokeWidth={1.8} aria-hidden="true" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
  const bellBtn = (
    <button type="button" data-pn-pop-anchor onClick={(e) => { const rect = e.currentTarget.getBoundingClientRect(); setPop((p) => (p?.kind === "bell" ? null : { kind: "bell", rect })); }}
      aria-label={`Notificações${unread ? `, ${unread} não lidas` : ""}`} aria-haspopup="dialog" aria-expanded={pop?.kind === "bell"} className="pn-ctl pn-ibtn relative size-11 md:size-[46px]">
      <Bell className="size-[21px]" strokeWidth={1.8} aria-hidden="true" />
      <AnimatePresence>{unread > 0 && <motion.span className="absolute top-2.5 right-[11px] size-[9px] rounded-full" style={{ background: "var(--pn-danger)", boxShadow: "0 0 0 2px var(--pn-av-ring)" }} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={TWEEN} />}</AnimatePresence>
    </button>
  );
  const newBtn = (
    <button type="button" onClick={newTask} aria-label="Nova meta" className="pn-ctl pn-ibtn size-11 md:size-[46px]"><Plus className="size-[22px]" strokeWidth={1.8} aria-hidden="true" /></button>
  );

  const views: Record<View, ReactNode> = {
    home: real ? <RealHome r={real} reserve={reserve} /> : <HomeView tasks={tasks} img={img} today={today} nowH={nowH} firstName={firstName} reserve={reserve} focusMin={focusMin} run={run} focusLen={focusLen} setFocusLen={setFocusLen}
      onStart={startFocus} onPause={pauseFocus} onStop={stopFocus} onToggle={toggleDone} onOpen={setDrawerId} onNew={newTask} onProject={showProject} notify={notify} go={go} />,
    tasks: real ? <RealHome r={real.treinos} reserve={reserve} /> : <TasksView tasks={tasks} img={img} today={today} filter={filter} setFilter={setFilter} reserve={reserve} onMove={(id, to, before) => setStatus(id, to, before)} onOpen={setDrawerId}
      onMenu={(id, rect) => setPop((p) => (p?.kind === "card" && p.id === id ? null : { kind: "card", id, rect }))} menuId={pop?.kind === "card" ? pop.id : null}
      adding={adding} setAdding={setAdding} onAdd={addTask} fresh={fresh} celebrate={celebrate} />,
    tourn: real ? <RealHome r={real.torneios} reserve={reserve} /> : <TournView img={img} today={today} reserve={reserve} notify={notify} />,
    insights: real ? <RealHome r={real.desempenho} reserve={reserve} /> : <InsightsView img={img} today={today} reserve={reserve} />,
    calendar: real ? <AgendaReal r={real.agenda} reserve={reserve} /> : <LockedView id="calendar" today={today} reserve={reserve} />,
    projects: <LockedView id="projects" today={today} reserve={reserve} />,
    team: <LockedView id="team" today={today} reserve={reserve} />,
    settings: <SettingsView uid={uid} img={img} reserve={reserve} look={look} setLook={setLook} profile={profile} setProfile={setProfile} alerts={alerts} setAlerts={setAlerts} notify={notify} />,
  };

  const island = (
    <div data-pn-island>
      <Island mode={islandMode} note={note} run={run} wide={wide} width={islandW} onOpen={() => setIslandFull(true)} onClose={() => setIslandFull(false)}
        onPause={pauseFocus} onAdd={addFive} onStop={stopFocus} onUndo={() => { note?.undo?.(); window.clearTimeout(noteTimer.current); setNote(null); }} />
    </div>
  );

  return (
    <MotionConfig reducedMotion="user" transition={TWEEN}>
      <div ref={rootRef} data-theme={theme} data-glass={glassV} data-solid={solidV ? "true" : undefined} style={vars} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}
        className={cx("pn-root relative isolate min-h-[100dvh] w-full overflow-x-clip md:h-[100dvh] md:overflow-hidden", className)}>
        <style>{STYLES}</style>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
            <Wall uid={uid} />
            {ghost && (
              <motion.div key={ghost.key} className="absolute inset-0" style={ghost.vars} initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1, ease: INOUT }}
                onAnimationComplete={() => setGhost((g) => (g?.key === ghost.key ? null : g))}>
                <Wall uid={`${uid}g`} />
              </motion.div>
            )}
          </div>
        </div>

        <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[100rem] md:h-full md:min-h-0 md:gap-[var(--pn-gutter)] md:pl-[14px]">
          {/* sidebar: floating glass, the lens rides between items */}
          <aside aria-label="Painel" className="pn-glass pn-chrome relative my-[14px] hidden w-[76px] flex-none flex-col items-center gap-[18px] rounded-[32px] px-2.5 py-3.5 md:flex xl:w-[252px] xl:items-stretch xl:px-3 xl:pt-[18px] xl:pb-3">
            <button type="button" onClick={() => go("home")} className="flex items-center gap-2.5 xl:px-2.5" aria-label={`${workspace}, home`}>
              <BrandMark />
              <span className="pn-display hidden truncate text-[21px] leading-none font-bold tracking-[-0.02em] xl:block">{workspace}</span>
            </button>
            <nav aria-label="Principal" className="flex flex-col gap-0.5 xl:w-full">
              {NAV.map(({ v, label, Icon, full }) => {
                const on = view === v;
                const count = v === "tasks" && !real ? tasks.filter((t) => t.status !== "done" && t.who === "lin").length : 0;
                return (
                  <button key={v} type="button" onClick={() => go(v)} aria-current={on ? "page" : undefined} aria-label={full && !real ? `${label}, em breve` : label} title={xl ? undefined : label}
                    className={cx("pn-ctl relative isolate flex h-12 w-[52px] items-center justify-center rounded-full transition-colors xl:h-11 xl:w-full xl:justify-start xl:gap-3 xl:px-3.5", on ? "font-semibold" : "pn-t2 hover:text-[var(--pn-text)]")}
                    style={on ? { color: "var(--pn-text)" } : undefined}>
                    {on && <motion.span layoutId={`${uid}-nav`} className="pn-lens absolute inset-0 -z-10 rounded-full" transition={SPRING} />}
                    <Icon className="size-[22px] flex-none xl:size-5" strokeWidth={1.8} style={on ? { color: "var(--pn-accent-ink)" } : undefined} aria-hidden="true" />
                    <span className="hidden text-[15px] font-[560] xl:inline" style={on ? { fontWeight: 600 } : undefined}>{label}</span>
                    {count > 0 && <b className="pn-fill pn-t2 pn-num ml-auto hidden min-w-6 rounded-full px-[7px] py-0.5 text-center text-xs leading-[1.3] font-[650] xl:block">{count}</b>}
                    {full && !real && <Lock aria-hidden="true" className="pn-t3 absolute top-2 right-2 size-3 flex-none opacity-80 xl:static xl:ml-auto xl:size-3.5" strokeWidth={2} />}
                  </button>
                );
              })}
            </nav>
            <div className="hidden min-h-0 flex-col gap-1 overflow-auto xl:flex">
              <p className="pn-t3 m-0 px-3.5 pb-1 text-xs leading-none font-[650] tracking-[.06em] uppercase" id={`${uid}-pinned`}>Turmas</p>
              <ul className="m-0 list-none p-0" aria-labelledby={`${uid}-pinned`}>
                {real && real.turmas.map((t, i) => (
                  <li key={t.label}>
                    <a href={t.href} className="pn-ctl pn-t2 pn-hover relative flex h-[38px] w-full items-center gap-2.5 rounded-full px-3.5 text-[14.5px] font-[520] hover:text-[var(--pn-text)]">
                      <i className="size-2.5 flex-none rounded" style={{ background: `var(--pn-${SK_HUES[i % SK_HUES.length]})` }} />
                      <span className="min-w-0 flex-1 truncate">{t.label}</span>
                      {t.n !== undefined && <b className="pn-num text-xs font-[650]">{t.n}</b>}
                    </a>
                  </li>
                ))}
                {!real && pinned.map((id) => {
                  const on = view === "tasks" && filter.project === id;
                  return (
                    <li key={id}>
                      <button type="button" onClick={() => showProject(id)} aria-current={on ? "page" : undefined} className={cx("pn-ctl relative flex h-[38px] w-full items-center gap-2.5 rounded-full px-3.5 text-left text-[14.5px] font-[520]", on ? "pn-fill" : "pn-t2 pn-hover hover:text-[var(--pn-text)]")} style={on ? { color: "var(--pn-text)" } : undefined}>
                        <i className="size-2.5 flex-none rounded" style={{ background: `var(--pn-${PROJECTS[id].hue})` }} />
                        <span className="min-w-0 truncate">{PROJECTS[id].name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className={cx("relative mt-auto flex items-center gap-2.5 rounded-[20px] p-1.5 xl:p-2", real && "pn-hover")}>
              {real && <a href="/conta" className="pn-ctl absolute inset-0 rounded-[20px]" aria-label="Minha conta" title="Minha conta" />}
              {real ? <span aria-hidden="true" className="pn-av pn-display grid size-9 flex-none place-items-center text-[13px] font-bold text-white" style={{ background: "var(--pn-accent-ink)" }}>{me.name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}</span> : <Avatar id="lin" src={img.lin} size={36} label={me.name} />}
              <span className="hidden min-w-0 flex-1 xl:grid"><b className="truncate text-[14.5px] font-semibold">{me.name}</b><small className="pn-t2 truncate text-[12.5px]">{me.role}</small></span>
            </div>
          </aside>

          <div className="relative flex min-w-0 flex-1 flex-col md:h-full">
            {/* toolbar: phone (sticky, title + tools) and desktop (floating tools over the content) */}
            <header aria-label="Barra de ferramentas" className="pointer-events-none sticky top-0 z-40 flex items-center justify-between gap-2 px-3 pt-2 md:absolute md:top-[14px] md:right-[var(--pn-gutter)] md:left-auto md:p-0">
              <div className={cx("pn-glass pn-chrome pointer-events-auto flex h-12 min-w-0 flex-[0_1_auto] items-center rounded-full px-[18px] md:hidden", run && !note && "invisible")}>
                <span className="pn-display truncate text-[17px] font-[650] tracking-[-0.01em]">{NAV.find((n) => n.v === view)?.label}</span>
              </div>
              <div ref={toolsRef} className="pn-glass pn-chrome pointer-events-auto ml-auto flex h-12 flex-none items-center gap-1 rounded-full p-1 md:h-[60px] md:gap-1.5 md:p-[7px]">
                {!real && <><label className="pn-fill hidden h-[46px] w-[clamp(240px,22vw,440px)] cursor-text items-center gap-2.5 rounded-full pr-2.5 pl-4 focus-within:shadow-[0_0_0_2.5px_var(--pn-accent-ink)] xl:flex">
                  <Search className="pn-t2 size-5 flex-none" strokeWidth={1.8} aria-hidden="true" />
                  <span className="sr-only">Filtrar metas</span>
                  <input type="search" value={filter.q} onChange={(e) => { setFilter({ ...filter, q: e.target.value }); if (view !== "tasks") go("tasks"); }} placeholder="Filtrar metas"
                    className="pn-bare h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-[15.5px] placeholder:text-[var(--pn-text-2)]" style={{ color: "var(--pn-text)" }} />
                </label>
                <button type="button" onClick={focusFilter} aria-label="Filtrar metas" className="pn-ctl pn-ibtn hidden size-[46px] md:grid xl:hidden"><Search className="size-[21px]" strokeWidth={1.8} aria-hidden="true" /></button>
                {newBtn}</>}
                {themeBtn}
                {!real && bellBtn}
              </div>
              {!wide && <div ref={islandBoxRef} className="pointer-events-none absolute inset-x-3 top-2 z-[2] h-0">{island}</div>}
            </header>
            {wide && <div ref={islandBoxRef} className="pointer-events-none absolute top-[14px] left-0 z-[45] h-0" style={{ right: `calc(${toolsW + 12}px + var(--pn-gutter))` }}>{island}</div>}

            <main ref={scrollRef} style={wide ? { paddingTop: band ? 14 : 88 } : undefined} className="pn-scroll relative min-w-0 flex-1 px-3.5 pt-3 pb-6 md:h-full md:overflow-x-hidden md:overflow-y-auto md:pr-[var(--pn-gutter)] md:pb-12 md:pl-0">
              <div key={view}>{views[view]}</div>
            </main>

            {/* phone: the floating tab bar (pages beyond it behind More), search split off into its own circle */}
            <TabBar view={view} onGo={go} uid={uid} onSearch={focusFilter} real={real} />
          </div>
        </div>

        {/* popovers */}
        <AnimatePresence>
          {pop && (
            <motion.div key={pop.kind === "card" ? `c-${pop.id}` : "bell"} data-pn-pop role={pop.kind === "bell" ? "dialog" : "menu"} aria-label={pop.kind === "bell" ? "Notificações" : "Mover meta"}
              className="pn-glass pn-thick fixed z-[80] max-h-[min(70vh,560px)] overflow-auto rounded-3xl p-2"
              style={{
                width: pop.kind === "bell" ? "min(380px, calc(100vw - 24px))" : 240,
                left: clamp(pop.rect.right - (pop.kind === "bell" ? 380 : 240), 12, Math.max(12, (typeof window !== "undefined" ? window.innerWidth : 1200) - (pop.kind === "bell" ? 380 : 240) - 12)),
                top: pop.rect.bottom + 8 + 300 > (typeof window !== "undefined" ? window.innerHeight : 900) && pop.kind === "card" ? pop.rect.top - 8 - 262 : pop.rect.bottom + 8,
              }}
              initial={reduce ? false : { y: -6, scale: 0.98, clipPath: "inset(10% 10% 90% 30% round 24px)" }} animate={{ y: 0, scale: 1, clipPath: "inset(-10% -10% -10% -10% round 24px)", transitionEnd: { clipPath: "none" } }}
              exit={{ y: -6, scale: 0.98, clipPath: "inset(0% 0% 92% 40% round 24px)", transition: { duration: 0.28, ease: EASE } }} transition={{ duration: 0.6, ease: EASE }}
              onKeyDown={(e) => {
                if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                e.preventDefault();
                const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
                const at = items.indexOf(document.activeElement as HTMLButtonElement);
                items[(at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
              }}>
              {pop.kind === "bell" ? (
                <>
                  <div className="flex items-center justify-between gap-2.5 px-2.5 pt-2 pb-2.5">
                    <h2 className="pn-display m-0 text-base font-[650]">Notificações</h2>
                    <button type="button" disabled={!unread} onClick={() => setNotices((n) => n.map((x) => ({ ...x, read: true })))} className="pn-ctl pn-btn pn-btn-sm pn-ghost disabled:opacity-45">Marcar todas como lidas</button>
                  </div>
                  <ul className="m-0 grid list-none p-0">
                    {notices.map((n) => (
                      <li key={n.id}>
                        <button type="button" onClick={() => { setNotices((all) => all.map((x) => (x.id === n.id ? { ...x, read: true } : x))); setPop(null); if (n.q) setFilter({ project: "", mine: false, q: n.q }); go(n.go); }}
                          className={cx("pn-ctl pn-hover relative flex w-full items-center gap-3 rounded-2xl p-2.5 text-left", !n.read && "pl-4")}>
                          {!n.read && <i className="absolute top-1/2 left-[3px] -mt-[3.5px] size-[7px] rounded-full" style={{ background: "var(--pn-accent-ink)" }} aria-label="Não lida" />}
                          <Avatar id={n.who} src={img[n.who]} size={36} />
                          <span className="min-w-0"><b className="block text-[14.5px] font-[560]">{MEMBERS[n.who].name.split(" ")[0]} {n.text}</b><small className="pn-t2 mt-0.5 block text-[12.5px]">{n.when}</small></span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (() => {
                const t = tasks.find((x) => x.id === pop.id);
                if (!t) return null;
                return (
                  <>
                    <p className="pn-t3 m-0 px-3 pt-2 pb-1.5 text-xs font-[650] tracking-[.06em] uppercase">Mover para</p>
                    {ORDER.map((s) => (
                      <button key={s} type="button" role="menuitem" disabled={t.status === s} onClick={() => { setPop(null); setStatus(t.id, s, s === "done" ? "top" : null); }}
                        className="pn-ctl pn-hover relative flex w-full items-center justify-between gap-4 rounded-[14px] px-3 py-2.5 text-left text-[15px] disabled:cursor-default">
                        <span className="flex items-center gap-2.5"><i className={cx("pn-dot", s === "todo" && "pn-dot-todo")} style={{ ["--dot" as string]: s === "doing" ? "var(--pn-blue)" : s === "review" ? "var(--pn-purple)" : "var(--pn-green)" }} />{STATUS_NAME[s]}</span>
                        {t.status === s && <Check className="pn-ink size-[18px]" aria-label="Atual" />}
                      </button>
                    ))}
                    <hr className="mx-2.5 my-1.5 h-px border-0" style={{ background: "var(--pn-sep)" }} />
                    <button type="button" role="menuitem" onClick={() => { setPop(null); setDrawerId(t.id); }} className="pn-ctl pn-hover relative flex w-full items-center rounded-[14px] px-3 py-2.5 text-left text-[15px]">Abrir detalhes</button>
                  </>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>

        {/* task details */}
        <AnimatePresence>
          {drawerTask && (
            <motion.div key="scrim" className="fixed inset-0 z-[60]" style={{ background: "var(--pn-scrim)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} onClick={() => setDrawerId(null)} aria-hidden="true" />
          )}
          {drawerTask && (
            <TaskDrawer key={drawerTask.id} task={drawerTask} img={img} today={today} wide={wide} onClose={() => setDrawerId(null)} onStatus={(s) => setStatus(drawerTask.id, s, s === "done" ? "top" : null)} onSub={(i) => toggleSub(drawerTask.id, i)} />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}


