/** On server start, open the database and create the demo accounts, so the first click on /entrar is fast. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { contaDemo, demoLigado } = await import("./lib/demo");
  if (demoLigado() && process.env.DATABASE_URL) contaDemo("arena").catch((e) => console.error("demo: preparo na partida falhou", e));
}
