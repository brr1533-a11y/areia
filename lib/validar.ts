/* Input helpers: pure, so lib/validar.test.ts runs them without a server. */
export function slugDe(nome: string) {
  return nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "perfil";
}

/** Brazilian numbers typed any way become digits with the 55 country code; anything else is rejected. */
export function normalizarWhats(v: string) {
  const d = v.replace(/\D/g, "");
  if (!d) return "";
  const n = d.length === 10 || d.length === 11 ? "55" + d : d;
  return /^55\d{10,11}$/.test(n) ? n : null;
}

export const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 254;

/** "2026-12-10" + "18:30" typed in Brazil (UTC-3, no daylight saving since 2019) to a Date; null if malformed. */
export function inicioBR(data: string, hora: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !/^\d{2}:\d{2}$/.test(hora)) return null;
  const d = new Date(`${data}T${hora}:00-03:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

const TZ = "America/Sao_Paulo";
export const diaBR = (d: Date) => d.toLocaleDateString("pt-BR", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" }).replace(/^./, (c) => c.toUpperCase());
export const horaBR = (d: Date) => d.toLocaleTimeString("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
export const hojeBR = () => new Date().toLocaleDateString("en-CA", { timeZone: TZ });
