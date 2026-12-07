// Run: node --experimental-strip-types --test lib/validar.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { slugDe, normalizarWhats, emailValido } from "./validar.ts";

test("slugDe", () => {
  assert.equal(slugDe("Arena Sol Beach!"), "arena-sol-beach");
  assert.equal(slugDe("João Pé na Areia"), "joao-pe-na-areia");
  assert.equal(slugDe("!!!"), "perfil");
});
test("normalizarWhats", () => {
  assert.equal(normalizarWhats("(11) 98765-4321"), "5511987654321");
  assert.equal(normalizarWhats("+55 12 3456-7890"), "551234567890");
  assert.equal(normalizarWhats(""), "");
  assert.equal(normalizarWhats("123"), null);
});
test("emailValido", () => {
  assert.ok(emailValido("a@b.co"));
  assert.ok(!emailValido("a@b"));
});
