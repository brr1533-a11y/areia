import type { Metadata } from "next";
import Landing from "@/components/landing";

export const metadata: Metadata = {
  title: "Areia Pro · Plataforma de beach tennis",
  description: "Aulas, alunos, ranking e torneios da sua arena de beach tennis em um só lugar.",
};

export default function Home() {
  return <Landing />;
}
