import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { usuarioAtual } from "@/lib/auth";

export const btn = "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#ff6b2c] px-6 font-semibold text-[#fff] transition hover:bg-[#ff7d45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2662a] disabled:cursor-not-allowed disabled:opacity-40";
export const btnGhost = "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 px-6 font-semibold text-white transition hover:bg-white/10";
export const input = "h-12 w-full min-w-0 rounded-xl [&::-webkit-date-and-time-value]:text-left border border-white/15 bg-[#fffaf2]/80 px-4 text-base text-white placeholder:text-white/35 focus:border-[#ff8a50] focus:outline-none";
export const card = "rounded-3xl border border-[#fff]/70 bg-[#fffaf2]/70 p-6 shadow-[0_12px_32px_-16px_rgba(120,60,20,0.30)] backdrop-blur-md md:p-8";

/** Every inner page wears the main panel's look: sand wallpaper, cream glass cards and dark ink.
   Inside it --color-white is the ink colour, so the white/xx utilities the pages use read as dark tints. */
export async function Shell({ children, largura = "max-w-[560px]" }: { children: ReactNode; largura?: string }) {
  const u = await usuarioAtual().catch(() => null);
  const link = "rounded-full px-2 py-1.5 sm:px-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white";
  return (
    <div style={{ "--color-white": "#1d1a17", colorScheme: "light" } as CSSProperties} className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-[#f6e4d2] text-white [font-family:Inter,system-ui,sans-serif]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(45%_40%_at_85%_5%,rgba(255,154,90,0.45),transparent_70%),radial-gradient(40%_45%_at_5%_30%,rgba(255,214,216,0.7),transparent_70%),radial-gradient(50%_45%_at_70%_100%,rgba(255,194,61,0.30),transparent_70%)]" />
      <header className="sticky top-0 z-30 px-3 pt-3">
        <nav className="mx-auto flex max-w-[1200px] items-center gap-1 rounded-full border border-[#fff]/70 bg-[#fffaf2]/75 py-2 shadow-[0_10px_30px_-12px_rgba(120,60,20,0.25)] pr-2 pl-4 backdrop-blur-md sm:pl-5 sm:gap-2">
          <Link href="/" className="mr-auto text-lg font-bold tracking-tight">Areia<span className="text-[#ff6b2c]">Pro</span></Link>
          {u && <a href="/painel" className={link}>Painel</a>}
          <Link href="/torneios" className={link}>Torneios</Link>
          <a href="/ranking" className={`${link} hidden sm:inline`}>Ranking</a>
          {u ? (
            <a href="/conta" className="ml-1 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#fffaf2] hover:bg-white/90">{u.nome.split(" ")[0]}</a>
          ) : (
            <>
              <a href="/entrar" className={link}>Entrar</a>
              <a href="/cadastro" className="ml-1 rounded-full bg-white px-3 py-2 text-sm font-semibold whitespace-nowrap text-[#fffaf2] hover:bg-white/90 sm:px-4">Criar conta</a>
            </>
          )}
        </nav>
      </header>
      <main className={`mx-auto w-full flex-1 ${largura} px-5 py-10 md:py-16`}>{children}</main>
      <footer className="border-t border-white/10 bg-[#fffaf2]/40 px-5 py-8 text-sm text-white/50">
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
    <p role={erro ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-[15px] ${erro ? "bg-red-500/15 text-red-700" : "bg-emerald-500/15 text-emerald-700"}`}>
      {erro ?? ok}
    </p>
  );
}

export const whatsLink = (n: string, texto: string) => `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
export const whatsBonito = (n: string) => n.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3");
