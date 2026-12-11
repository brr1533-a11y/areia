import Link from "next/link";
import type { ReactNode } from "react";
import { usuarioAtual } from "@/lib/auth";

export const btn = "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#ff6b2c] px-6 font-semibold text-white transition hover:bg-[#ff7d45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb070] disabled:cursor-not-allowed disabled:opacity-40";
export const btnGhost = "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 px-6 font-semibold text-white transition hover:bg-white/10";
export const input = "h-12 w-full min-w-0 rounded-xl [&::-webkit-date-and-time-value]:text-left border border-white/15 bg-white/5 px-4 text-base text-white placeholder:text-white/35 focus:border-[#ff8a50] focus:outline-none";
export const card = "rounded-3xl border border-white/10 bg-[#0d1620]/70 p-6 shadow-[0_1px_0_rgba(255,176,112,0.08)_inset] backdrop-blur-sm md:p-8";

/** Every inner page wears the landing page's look: night sky, a sunset glow at the top, the floating pill nav and the same footer. */
export async function Shell({ children, largura = "max-w-[560px]" }: { children: ReactNode; largura?: string }) {
  const u = await usuarioAtual().catch(() => null);
  const link = "rounded-full px-2 py-1.5 sm:px-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white";
  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-[#0a1016] text-white [font-family:Inter,system-ui,sans-serif]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(55%_70%_at_78%_0%,rgba(255,107,44,0.30),transparent_70%),radial-gradient(40%_50%_at_10%_0%,rgba(42,79,99,0.45),transparent_70%),linear-gradient(180deg,#1b2433_0%,rgba(10,16,22,0)_100%)]" />
      <header className="sticky top-0 z-30 px-3 pt-3">
        <nav className="mx-auto flex max-w-[1200px] items-center gap-1 rounded-full border border-white/10 bg-[#0a1016]/85 py-2 pr-2 pl-4 backdrop-blur-md sm:pl-5 sm:gap-2">
          <Link href="/" className="mr-auto text-lg font-bold tracking-tight">Areia<span className="text-[#ff6b2c]">Pro</span></Link>
          {u && <a href="/painel" className={link}>Painel</a>}
          <Link href="/torneios" className={link}>Torneios</Link>
          <a href="/ranking" className={`${link} hidden sm:inline`}>Ranking</a>
          {u ? (
            <a href="/conta" className="ml-1 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0a1016] hover:bg-white/90">{u.nome.split(" ")[0]}</a>
          ) : (
            <>
              <a href="/entrar" className={link}>Entrar</a>
              <a href="/cadastro" className="ml-1 rounded-full bg-white px-3 py-2 text-sm font-semibold whitespace-nowrap text-[#0a1016] hover:bg-white/90 sm:px-4">Criar conta</a>
            </>
          )}
        </nav>
      </header>
      <main className={`mx-auto w-full flex-1 ${largura} px-5 py-10 md:py-16`}>{children}</main>
      <footer className="border-t border-white/10 px-5 py-8 text-sm text-white/50">
        <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3"><span>Areia Pro · Plataforma de beach tennis</span><a href="/painel" className="hover:text-white">Entrar no painel</a></div>
      </footer>
    </div>
  );
}

export function Campo({ label, dica, children }: { label: string; dica?: string; children: ReactNode }) {
  return (
    <label className="grid content-start gap-1.5">
      <span className="text-sm font-medium text-white/80">{label}</span>
      {children}
      {dica && <span className="text-[13px] text-white/45">{dica}</span>}
    </label>
  );
}

export function Aviso({ erro, ok }: { erro?: string; ok?: string }) {
  if (!erro && !ok) return null;
  return (
    <p role={erro ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-[15px] ${erro ? "bg-red-500/15 text-red-200" : "bg-emerald-500/15 text-emerald-200"}`}>
      {erro ?? ok}
    </p>
  );
}

export const whatsLink = (n: string, texto: string) => `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
export const whatsBonito = (n: string) => n.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3");
