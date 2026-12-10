import type { Metadata } from "next";
import { entrar, entrarDemo } from "@/app/acoes";
import { BotaoEnvio } from "@/components/botao-envio";
import { Aviso, Campo, Shell, btn, card, input } from "@/components/conta-ui";
import { demoLigado } from "@/lib/demo";

export const metadata: Metadata = { title: "Entrar · Areia Pro" };

const PAPEIS = [
  ["arena", "Entrar como arena", "Professores, alunos, quadras e torneios da arena."],
  ["professor", "Entrar como professor", "Agenda, pedidos de aula e ficha dos alunos."],
  ["aluno", "Entrar como aluno", "Marcar aulas, ver a ficha e se inscrever em torneios."],
] as const;

export default async function Entrar({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const demo = demoLigado();
  const formulario = (
    <form action={entrar} className={`${card} grid gap-5 ${demo ? "mt-4" : "mt-8"}`}>
      <input type="hidden" name="voltar" value={q.voltar ?? "/conta"} />
      <Campo label="E-mail"><input name="email" type="email" required autoComplete="email" defaultValue={q.email} className={input} /></Campo>
      <Campo label="Senha"><input name="senha" type="password" required autoComplete="current-password" className={input} /></Campo>
      <BotaoEnvio className={btn} enviando="Entrando…">Entrar</BotaoEnvio>
    </form>
  );
  return (
    <Shell>
      <h1 className="text-4xl font-semibold tracking-[-0.03em]">Entrar</h1>
      <p className="mt-2 text-white/60">{demo ? "Escolha como quer conhecer a plataforma. As contas já vêm com dados de exemplo." : "Arena, professor ou aluno, todo mundo entra por aqui."}</p>
      <div className="mt-6"><Aviso erro={q.erro} /></div>
      {demo ? (
        <>
          <div className="mt-6 grid gap-3">
            {PAPEIS.map(([papel, titulo, desc]) => (
              <form key={papel} action={entrarDemo}>
                <input type="hidden" name="papel" value={papel} />
                <BotaoEnvio className={`${card} block w-full !p-5 text-left transition hover:border-[#ff8a50] hover:bg-white/[0.07]`}
                  enviando={<><b className="block text-lg font-semibold">Entrando…</b><span className="text-[15px] text-white/55">Preparando a conta com os dados de exemplo. Pode levar alguns segundos.</span></>}>
                  <b className="block text-lg font-semibold">{titulo}</b>
                  <span className="text-[15px] text-white/55">{desc}</span>
                </BotaoEnvio>
              </form>
            ))}
          </div>
          <details className="mt-8" open={!!q.erro || !!q.email}>
            <summary className="cursor-pointer text-white/60 hover:text-white">Entrar com e-mail e senha</summary>
            {formulario}
          </details>
        </>
      ) : formulario}
      <p className="mt-6 text-center text-white/60">Ainda não tem conta? <a href="/cadastro" className="font-semibold text-[#ffb070] hover:underline">Criar conta</a></p>
    </Shell>
  );
}
