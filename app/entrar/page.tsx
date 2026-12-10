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
    <form action={entrar} className={`${card} mt-2 grid gap-5`}>
      <input type="hidden" name="voltar" value={q.voltar ?? "/conta"} />
      <Campo label={demo ? "Usuário ou e-mail" : "E-mail"}><input name="email" type="text" required autoComplete="username" autoCapitalize="none" spellCheck={false} defaultValue={q.email} className={input} /></Campo>
      <Campo label="Senha"><input name="senha" type="password" required autoComplete="current-password" className={input} /></Campo>
      <BotaoEnvio className={btn} enviando="Entrando…">Entrar</BotaoEnvio>
    </form>
  );
  return (
    <Shell>
      <h1 className="text-4xl font-semibold tracking-[-0.03em]">Entrar</h1>
      <p className="mt-2 text-white/60">Arena, professor ou aluno, todo mundo entra por aqui.</p>
      <div className="mt-6"><Aviso erro={q.erro} /></div>
      {formulario}
      {demo && (
        <>
          <div className="mt-4 rounded-2xl bg-[#ff6b2c]/10 p-4 text-[15px]">
            <p className="font-semibold">Acesso de teste (usuário e senha iguais)</p>
            <ul className="mt-2 grid gap-1 text-white/75">
              <li>Professor: <b className="font-mono text-white">pai1</b></li>
              <li>Arena: <b className="font-mono text-white">arena1</b></li>
              <li>Aluno: <b className="font-mono text-white">aluno1</b></li>
            </ul>
          </div>
          <p className="mt-8 text-sm text-white/50">Ou entre com um clique:</p>
          <div className="mt-3 grid gap-3">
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
        </>
      )}
      <p className="mt-6 text-center text-white/60">Ainda não tem conta? <a href="/cadastro" className="font-semibold text-[#ffb070] hover:underline">Criar conta</a></p>
    </Shell>
  );
}
