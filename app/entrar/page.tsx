import type { Metadata } from "next";
import { entrar } from "@/app/acoes";
import { Aviso, Campo, Shell, btn, card, input } from "@/components/conta-ui";

export const metadata: Metadata = { title: "Entrar · Areia Pro" };

export default async function Entrar({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  return (
    <Shell>
      <h1 className="text-4xl font-semibold tracking-[-0.03em]">Entrar</h1>
      <p className="mt-2 text-white/60">Arena, professor ou aluno, todo mundo entra por aqui.</p>
      <form action={entrar} className={`${card} mt-8 grid gap-5`}>
        <Aviso erro={q.erro} />
        <input type="hidden" name="voltar" value={q.voltar ?? "/conta"} />
        <Campo label="E-mail"><input name="email" type="email" required autoComplete="email" defaultValue={q.email} className={input} /></Campo>
        <Campo label="Senha"><input name="senha" type="password" required autoComplete="current-password" className={input} /></Campo>
        <button className={btn}>Entrar</button>
      </form>
      <p className="mt-6 text-center text-white/60">Ainda não tem conta? <a href="/cadastro" className="font-semibold text-[#ffb070] hover:underline">Criar conta</a></p>
    </Shell>
  );
}
