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
import { inicioBR, horaBR, diaBR, podeJogar } from "./validar.ts";
test("inicioBR", () => {
  assert.equal(inicioBR("2026-12-10", "18:30")?.toISOString(), "2026-12-10T21:30:00.000Z");
  assert.equal(inicioBR("10/12/2026", "18:30"), null);
  assert.equal(inicioBR("2026-12-10", "25:00"), null);
  const d = inicioBR("2026-12-10", "07:05")!;
  assert.equal(horaBR(d), "07:05");
  assert.match(diaBR(d), /10 de dez/);
});

test("diaBR e horaBR mostram o horário de Brasília", () => {
  const d = inicioBR("2026-12-08", "18:00")!;
  assert.equal(horaBR(d), "18:00");
  assert.match(diaBR(d), /^Ter\., 8 de dez/);
});

test("podeJogar: própria série ou mais forte, nunca mais fraca", () => {
  assert.equal(podeJogar("B", "B"), true);
  assert.equal(podeJogar("B", "A"), true);
  assert.equal(podeJogar("B", "C"), false);
  assert.equal(podeJogar("Iniciante", "D"), true);
  assert.equal(podeJogar("A", "Iniciante"), false);
  assert.equal(podeJogar("Z", "A"), false);
});
