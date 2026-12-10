import Link from "next/link";
import type { ReactNode } from "react";
import { usuarioAtual } from "@/lib/auth";

export const btn = "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#ff6b2c] px-6 font-semibold text-white transition hover:bg-[#ff7d45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb070]";
export const btnGhost = "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 px-6 font-semibold text-white transition hover:bg-white/10";
export const input = "h-12 w-full rounded-xl border border-white/15 bg-white/5 px-4 text-base text-white placeholder:text-white/35 focus:border-[#ff8a50] focus:outline-none";
export const card = "rounded-3xl border border-white/10 bg-white/[0.04] p-6 md:p-8";

export async function Shell({ children, largura = "max-w-[560px]" }: { children: ReactNode; largura?: string }) {
  const u = await usuarioAtual().catch(() => null);
  return (
    <div className="min-h-screen bg-[#0a1016] text-white [font-family:Inter,system-ui,sans-serif]">
      <header className="border-b border-white/10">
        <nav className="mx-auto flex max-w-[1100px] items-center gap-3 px-5 py-4 sm:gap-4">
          <Link href="/" className="mr-auto text-lg font-bold tracking-tight">Areia<span className="text-[#ff6b2c]">Pro</span></Link>
          {u && <a href="/painel" className="text-sm text-white/75 hover:text-white">Painel</a>}
          <Link href="/torneios" className="text-sm text-white/75 hover:text-white">Torneios</Link>
          <a href="/ranking" className="hidden text-sm text-white/75 hover:text-white sm:inline">Ranking</a>
          {u ? (
            <a href="/conta" className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/15">{u.nome.split(" ")[0]}</a>
          ) : (
            <>
              <a href="/entrar" className="text-sm text-white/75 hover:text-white">Entrar</a>
              <a href="/cadastro" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0a1016] hover:bg-white/90">Criar conta</a>
            </>
          )}
        </nav>
      </header>
      <main className={`mx-auto ${largura} px-5 py-10 md:py-16`}>{children}</main>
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
