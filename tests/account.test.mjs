import test from "node:test";
import assert from "node:assert/strict";
import {
  bindAccount,
  bindGuest,
  draftKey,
  keys,
  readProgress,
  writeProgress,
} from "../src/lib/account/storage.ts";

function memory() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}
for (const name of ["localStorage", "sessionStorage"]) {
  Object.defineProperty(globalThis, name, {
    value: memory(),
    configurable: true,
  });
}

test("Cada identidad tiene sus propias lecciones, notas y casos", () => {
  bindGuest();
  writeProgress("eggs", "invitado");
  writeProgress("architect", "1.1");
  const a = { revision: null, payload: {} };
  const b = { revision: null, payload: {} };
  let saves = 0;
  bindAccount("a", a, () => saves++);
  assert.equal(readProgress("eggs"), null);
  assert.equal(readProgress("architect"), null);
  writeProgress("eggs", "notas privadas");
  writeProgress("architect", "2.2");
  assert.equal(saves, 2);
  assert.notEqual(draftKey("a"), draftKey("b"));
  bindAccount("b", b, () => {});
  assert.equal(readProgress("eggs"), null);
  writeProgress("eggs", "otra colección");
  assert.equal(a.payload.eggs, "notas privadas");
  bindGuest();
  assert.equal(readProgress("eggs"), "invitado");
  assert.equal(localStorage.getItem(keys.architect), "1.1");
});

test("El CV se queda en la pestaña y solo lo recupera su titular", () => {
  const draft = { revision: null, payload: {} };
  const study = {
    hechas: { sap: "2026-12-15" },
    quiz: { "sap#0": 1 },
    pasos: { uno: true },
    base: "hcm",
  };
  const perfil = { nombre: "Ejemplo", contacto: "test@example.invalid" };
  bindAccount("uno", draft, () => {});
  writeProgress("ruta", JSON.stringify({ ...study, ...perfil }));
  assert.deepEqual(JSON.parse(draft.payload.ruta), study);
  assert.deepEqual(JSON.parse(readProgress("ruta")), { ...study, ...perfil });
  assert.equal(localStorage.getItem(keys.ruta), null);
  bindAccount("dos", { revision: null, payload: {} }, () => {});
  assert.equal(readProgress("ruta"), null);
});
