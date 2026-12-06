import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arena Sol · Beach Tennis",
  description: "Painel de aulas, alunos e turmas de beach tennis",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
