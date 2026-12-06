import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arena Sol · Beach Tennis",
  description: "Painel de aulas, alunos e turmas de beach tennis",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&display=swap" />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
