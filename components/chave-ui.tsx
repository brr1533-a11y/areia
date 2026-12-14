import { gerarChave, salvarPlacar } from "@/app/torneio-acoes";
import { classificacao, letra, nomeRodada, type Jogo } from "@/lib/chave";
import type { TorneioChave } from "@/lib/chave-db";
import { nomeSerie } from "@/lib/validar";
import { btn, card } from "./conta-ui";

type Props = { t: TorneioChave; serie: string; jogos: Jogo[]; nomes: Map<number, string>; duplas: number; organizador: boolean };
const placar = "h-9 w-11 rounded-lg border border-white/15 bg-[#fffaf2] text-center text-white focus:border-[#ff8a50] focus:outline-none";

/** One game: two pairs and the score; the organizer types the score right there. */
function Partida({ g, t, serie, nomes, organizador }: { g: Jogo } & Omit<Props, "jogos" | "duplas">) {
  const nome = (d: number | null) => (d == null ? (g.fase === "mata" && g.rodada === 1 ? "—" : "A definir") : nomes.get(d) ?? "Dupla");
  const bye = g.fase === "mata" && g.vencedor != null && (g.a == null || g.b == null);
  const linha = (d: number | null, gols: number | null) => (
    <div className={`flex items-center justify-between gap-3 px-3 py-2 ${g.vencedor != null && g.vencedor === d ? "font-semibold text-white" : "text-white/60"}`}>
      <span className="truncate">{nome(d)}</span>
      <span className={`tabular-nums ${g.vencedor === d && d != null ? "text-[#b9440c]" : ""}`}>{gols ?? ""}</span>
    </div>
  );
  const jogavel = organizador && g.a != null && g.b != null;
  const form = (
    <form action={salvarPlacar} className="flex flex-wrap items-center gap-2 border-t border-white/10 bg-white/[0.03] px-3 py-2">
      <input type="hidden" name="torneio_id" value={t.id} /><input type="hidden" name="serie" value={serie} /><input type="hidden" name="jogo_id" value={g.id} />
      <input name="ga" type="number" min={0} max={99} required defaultValue={g.ga ?? ""} aria-label={`Games de ${nome(g.a)}`} className={placar} />
      <span className="text-white/40">x</span>
      <input name="gb" type="number" min={0} max={99} required defaultValue={g.gb ?? ""} aria-label={`Games de ${nome(g.b)}`} className={placar} />
      <button className="h-9 rounded-full bg-[#ff6b2c] px-3 text-xs font-semibold text-[#fff] hover:bg-[#ff7d45]">Salvar</button>
      {g.vencedor != null && <button name="apagar" value="1" formNoValidate className="h-9 rounded-full px-2 text-xs text-white/50 hover:text-red-700">Apagar</button>}
    </form>
  );
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#fffaf2]/80 text-sm" data-jogo={g.id}>
      {linha(g.a, g.ga)}
      <div className="h-px bg-white/10" />
      {linha(g.b, g.gb)}
      {bye && <p className="border-t border-white/10 px-3 py-1.5 text-xs text-white/45">Passou direto</p>}
      {jogavel && (g.vencedor == null ? form : (
        <details className="border-t border-white/10">
          <summary className="cursor-pointer px-3 py-1.5 text-xs text-white/45 hover:text-white">Editar placar</summary>
          {form}
        </details>
      ))}
    </div>
  );
}

export function Chave({ t, serie, jogos, nomes, duplas, organizador }: Props) {
  const gr = jogos.filter((g) => g.fase === "grupo"), mata = jogos.filter((g) => g.fase === "mata");
  const nGrupos = gr.length ? Math.max(...gr.map((g) => g.grupo!)) + 1 : 0;
  const rodadas = mata.length ? Math.max(...mata.map((g) => g.rodada)) : 0;
  const sortear = organizador && (
    <form action={gerarChave} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="torneio_id" value={t.id} /><input type="hidden" name="serie" value={serie} />
      {jogos.length
        ? <button className="text-sm text-white/50 underline hover:text-red-700">Refazer o sorteio (apaga os placares desta categoria)</button>
        : <button className={btn} disabled={duplas < 2}>Sortear chaveamento</button>}
      {!jogos.length && duplas < 2 && <span className="text-sm text-white/50">Precisa de pelo menos duas duplas.</span>}
    </form>
  );
  return (
    <div id={`chave-${serie}`} className="mt-8 scroll-mt-20">
      <h3 className="text-sm font-semibold tracking-wide text-[#b9440c] uppercase">{nomeSerie(serie)}</h3>
      {!jogos.length && <p className="mt-2 mb-4 text-white/55">{organizador ? "Quando as inscrições fecharem, sorteie a chave." : "A chave sai quando a organização sortear."}</p>}

      {nGrupos > 0 && (
        <div className={`mt-4 grid gap-4 ${nGrupos > 1 ? "lg:grid-cols-2" : ""}`}>
          {Array.from({ length: nGrupos }, (_, i) => {
            const meus = gr.filter((g) => g.grupo === i);
            const tab = classificacao([...new Set(meus.flatMap((g) => [g.a!, g.b!]))], meus, t.pts_vitoria, t.pts_derrota);
            const passam = t.formato === "grupos" ? (nGrupos === 1 ? Math.max(2, t.classificam) : t.classificam) : 0;
            return (
              <section key={i} className={`${card} !p-4 md:!p-5`} aria-label={t.formato === "corridos" ? "Tabela" : `Grupo ${letra(i)}`}>
                <h4 className="font-semibold">{t.formato === "corridos" ? "Tabela de pontos" : `Grupo ${letra(i)}`}</h4>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-left text-xs text-white/45"><tr><th className="py-1.5 pr-2 font-medium">Dupla</th><th className="px-1.5 text-center font-medium">J</th><th className="px-1.5 text-center font-medium">V</th><th className="px-1.5 text-center font-medium">Saldo</th><th className="pl-1.5 text-right font-medium">Pts</th></tr></thead>
                    <tbody>
                      {tab.map((l, k) => (
                        <tr key={l.dupla} className="border-t border-white/10">
                          <td className="py-2 pr-2"><span className={`mr-2 inline-block w-4 tabular-nums ${k < passam ? "text-[#b9440c]" : "text-white/40"}`}>{k + 1}</span>{nomes.get(l.dupla)}</td>
                          <td className="px-1.5 text-center tabular-nums text-white/70">{l.j}</td>
                          <td className="px-1.5 text-center tabular-nums text-white/70">{l.v}</td>
                          <td className="px-1.5 text-center tabular-nums text-white/70">{l.gp - l.gc > 0 ? "+" : ""}{l.gp - l.gc}</td>
                          <td className="pl-1.5 text-right font-semibold tabular-nums">{l.pts}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {passam > 0 && <p className="mt-2 text-xs text-white/45">Os {passam} primeiros vão para o mata-mata.</p>}
                <details className="group mt-4" open={organizador}>
                  <summary className="cursor-pointer text-sm text-white/60 hover:text-white">Jogos ({meus.filter((g) => g.vencedor != null).length} de {meus.length})</summary>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">{meus.map((g) => <Partida key={g.id} g={g} t={t} serie={serie} nomes={nomes} organizador={organizador} />)}</div>
                </details>
              </section>
            );
          })}
        </div>
      )}
      {t.formato === "grupos" && nGrupos > 0 && !mata.length && <p className="mt-4 text-sm text-white/55">O mata-mata aparece aqui sozinho quando todos os jogos dos grupos tiverem placar.</p>}

      {rodadas > 0 && (
        <div className="mt-6 overflow-x-auto pb-2" role="group" aria-label={`Chave de ${nomeSerie(serie)}`}>
          <div className="flex min-w-max gap-4">
            {Array.from({ length: rodadas }, (_, r) => (
              <div key={r} className="flex w-[230px] flex-col">
                <p className="mb-3 text-xs font-semibold tracking-wide text-white/45 uppercase">{nomeRodada(r + 1, rodadas)}</p>
                <div className="flex flex-1 flex-col justify-around gap-3">
                  {mata.filter((g) => g.rodada === r + 1).map((g) => <Partida key={g.id} g={g} t={t} serie={serie} nomes={nomes} organizador={organizador} />)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="mt-4">{sortear}</div>
    </div>
  );
}
