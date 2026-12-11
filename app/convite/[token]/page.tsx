import type { Metadata } from "next";
import { aceitarConvite } from "@/app/acoes";
import { Aviso, Shell, btn, btnGhost, card } from "@/components/conta-ui";
import { usuarioAtual } from "@/lib/auth";
import { sql } from "@/lib/db";

export const metadata: Metadata = { title: "Convite · Areia Pro" };

export default async function Convite({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { token } = await params;
  const q = await searchParams;
  const [arena] = await sql<{ nome: string; cidade: string }>("select u.nome, u.cidade from convites c join usuarios u on u.id = c.arena_id where c.token = $1", [token]);
  const u = await usuarioAtual();
  const t = encodeURIComponent(token);
  return (
    <Shell>
      <div className={card}>
        {!arena ? (
          <><h1 className="text-3xl font-semibold tracking-[-0.03em]">Convite não encontrado</h1><p className="mt-3 text-white/60">Confira o link ou peça um novo para a arena.</p></>
        ) : (
          <>
            <p className="text-sm tracking-wide text-[#e8d3a6]/75">Convite para professor</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em]">{arena.nome}{arena.cidade ? <span className="text-white/45"> · {arena.cidade}</span> : null}</h1>
            <p className="mt-3 text-white/65">A arena quer você no time de professores. Ao aceitar, você aparece na página da arena e os alunos podem marcar aula com você.</p>
            <div className="mt-6"><Aviso erro={q.erro} /></div>
            <div className="mt-6 flex flex-wrap gap-3">
              {u ? (
                <form action={aceitarConvite}><input type="hidden" name="convite" value={token} /><button className={btn}>Aceitar convite</button></form>
              ) : (
                <>
                  <a href={`/cadastro?convite=${t}`} className={btn}>Criar conta de professor</a>
                  <a href={`/entrar?voltar=/convite/${t}`} className={btnGhost}>Já tenho conta</a>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </Shell>
  );
}
