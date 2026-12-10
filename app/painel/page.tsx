import type { Metadata } from "next";
import { Shell } from "@/components/conta-ui";
import PainelCliente from "@/components/painel-cliente";
import { usuarioAtual } from "@/lib/auth";
import { painelReal } from "@/lib/painel";

export const metadata: Metadata = { title: "Painel · Areia Pro" };

/** Signed in: the account's own data on Início. Signed out: the example panel. */
export default async function Painel() {
  const u = await usuarioAtual().catch(() => null);
  if (!u) return <PainelCliente />;
  let dados: Awaited<ReturnType<typeof painelReal>>;
  try {
    dados = await painelReal(u);
  } catch (e) {
    console.error("painel: dados da conta", e);
    return (
      <Shell>
        <h1 className="text-3xl font-semibold">Não consegui montar o painel</h1>
        <p role="alert" className="mt-4 rounded-xl bg-red-500/15 px-4 py-3 text-red-200">{String((e as Error)?.message ?? e).slice(0, 200)}</p>
        <p className="mt-4 text-white/60">Tente recarregar. Se continuar, mande esta mensagem para o suporte. <a href="/conta" className="underline">Ir para a conta</a></p>
      </Shell>
    );
  }
  return <PainelCliente real={dados.real} workspace={dados.workspace} userName={u.nome} userRole={{ arena: "Arena", professor: "Professor", aluno: "Aluno" }[u.papel]} />;
}
