// node --experimental-strip-types lib/chave.test.mjs
import assert from "node:assert/strict";
import { ordemSementes, primeiraRodada, grupos, todosContraTodos, classificacao, classificados, nomeRodada } from "./chave.ts";
assert.deepEqual(ordemSementes(8), [1, 8, 4, 5, 2, 7, 3, 6]);
assert.deepEqual(primeiraRodada(["a", "b", "c"]), [["a", null], ["b", "c"]]);
assert.equal(primeiraRodada([1, 2, 3, 4, 5]).filter(([x, y]) => x == null && y == null).length, 0);
assert.deepEqual(grupos([1, 2, 3, 4, 5, 6, 7, 8, 9], 4).map((g) => g.length), [5, 4]);
assert.deepEqual(grupos([1, 2, 3, 4, 5, 6, 7, 8], 4), [[1, 3, 5, 7], [2, 4, 6, 8]]);
const rr = todosContraTodos([1, 2, 3, 4, 5]);
assert.equal(rr.length, 10);
for (let r = 1; r <= 5; r++) { const n = rr.filter((g) => g.rodada === r).flatMap((g) => [g.a, g.b]); assert.equal(new Set(n).size, n.length); }
const j = (a, b, ga, gb) => ({ fase: "grupo", a, b, ga, gb, vencedor: ga > gb ? a : b });
const tab = classificacao([1, 2, 3], [j(1, 2, 6, 2), j(2, 3, 6, 4), j(1, 3, 3, 6)], 3, 1);
assert.deepEqual(tab.map((l) => l.dupla), [3, 1, 2]); // 1 and 3: same points and balance (+1); 3 won more games (10 vs 9)
assert.deepEqual(classificados([[{ dupla: 1 }, { dupla: 2 }], [{ dupla: 3 }, { dupla: 4 }]], 2), [1, 3, 2, 4]);
assert.equal(nomeRodada(3, 3), "Final"); assert.equal(nomeRodada(1, 3), "Quartas");
console.log("chave ok");
