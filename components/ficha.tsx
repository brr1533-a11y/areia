import { FUNDAMENTOS, nomeSerie } from "@/lib/validar";

export type Ficha = { serie: string; notas: Record<string, number>; fortes: string; melhorar: string; treino: string; professor: string | null; atualizado: Date };

/** Read-only student sheet, shown to the student and on top of the coach's editor. */
export function FichaVista({ f }: { f: Ficha }) {
  const notas = FUNDAMENTOS.filter(([k]) => f.notas[k]);
  return (
    <div className="grid gap-5">
      <p className="flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-[#ff6b2c] px-3 py-1 text-sm font-bold text-[#fff]">{nomeSerie(f.serie)}</span>
        <span className="text-sm text-white/45">Atualizada {f.atualizado.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}{f.professor ? ` por ${f.professor}` : ""}</span>
      </p>
      {notas.length > 0 && (
        <ul className="grid gap-2 sm:grid-cols-2">
          {notas.map(([k, nome]) => (
            <li key={k} className="grid grid-cols-[8rem_1fr_auto] items-center gap-3 text-[15px]">
              <span className="text-white/70">{nome}</span>
              <span className="h-2 rounded-full bg-white/10" role="meter" aria-valuemin={1} aria-valuemax={5} aria-valuenow={f.notas[k]} aria-label={nome}>
                <span className="block h-full rounded-full bg-[#e2662a]" style={{ width: `${f.notas[k] * 20}%` }} />
              </span>
              <span className="tabular-nums text-white/55">{f.notas[k]}/5</span>
            </li>
          ))}
        </ul>
      )}
      {([["Pontos fortes", f.fortes], ["O que melhorar", f.melhorar], ["Plano de treino", f.treino]] as const).filter(([, v]) => v).map(([t, v]) => (
        <div key={t}><h3 className="text-sm font-semibold text-[#b9440c]">{t}</h3><p className="mt-1 whitespace-pre-line text-white/75">{v}</p></div>
      ))}
    </div>
  );
}

export const FICHA_SQL = "select f.serie, f.notas, f.fortes, f.melhorar, f.treino, p.nome as professor, f.atualizado from fichas f left join usuarios p on p.id = f.professor_id where f.aluno_id = $1";
