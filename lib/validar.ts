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
