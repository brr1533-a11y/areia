import type { Metadata } from "next";
import PainelCliente from "@/components/painel-cliente";
import { usuarioAtual } from "@/lib/auth";
import { painelReal } from "@/lib/painel";

export const metadata: Metadata = { title: "Painel · Areia Pro" };

/** Signed in: the account's own data on Início. Signed out: the example panel. */
export default async function Painel() {
  const u = await usuarioAtual().catch(() => null);
  if (!u) return <PainelCliente />;
  const { real, workspace } = await painelReal(u);
  return <PainelCliente real={real} workspace={workspace} userName={u.nome} userRole={{ arena: "Arena", professor: "Professor", aluno: "Aluno" }[u.papel]} />;
}
