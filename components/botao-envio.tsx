"use client";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** Submit button that says it is working while the server action runs, so a slow first login is not clicked twice. */
export function BotaoEnvio({ className, children, enviando }: { className: string; children: ReactNode; enviando: ReactNode }) {
  const { pending } = useFormStatus();
  return <button className={`${className} disabled:cursor-wait disabled:opacity-70`} disabled={pending} aria-busy={pending}>{pending ? enviando : children}</button>;
}
