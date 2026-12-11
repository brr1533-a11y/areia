// Regenerates db/base-pglite.tgz, an empty initialized PGlite data dir. Run after upgrading @electric-sql/pglite:
//   node db/gerar-base.mjs
// Starting from it skips initdb, whose ~520MB peak crashed Render's 512MB free plan.
import { PGlite } from "@electric-sql/pglite";
import { writeFileSync } from "node:fs";
const db = await PGlite.create("memory://");
writeFileSync(new URL("./base-pglite.tgz", import.meta.url), Buffer.from(await (await db.dumpDataDir("gzip")).arrayBuffer()));
process.exit(0);
