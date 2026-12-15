import test from "node:test";
import assert from "node:assert/strict";
import { capacity, organize, place } from "../src/components/eggs/trays.ts";

test("Los formatos se ajustan a los cuatro tamaños de supermercado", () => {
  for (const [min, max] of [
    [0, 6],
    [7, 12],
    [13, 24],
    [25, 32],
  ]) {
    for (let n = min; n <= max; n++) assert.equal(capacity(n), max);
  }
  assert.throws(() => capacity(33), RangeError);
});
test("El EGG 33 se rechaza sin modificar el origen ni el destino", () => {
  const full = {
    name: "Claude",
    ids: Array.from({ length: 32 }, (_, i) => "id-" + i),
  };
  const trays = [full, { name: "SAP", ids: ["abap"] }];
  assert.throws(() => place(trays, "abap", " CLAUDE "), RangeError);
  assert.deepEqual(trays[1].ids, ["abap"]);
  assert.equal(full.ids.length, 32);
  const moved = place(trays, "id-1", "SAP");
  assert.deepEqual(moved[1].ids, ["abap", "id-1"]);
  assert.equal(moved[0].ids.length, 31);
  assert.deepEqual(place(moved, "id-1", "SAP"), moved);
});
test("Colecciones anteriores, renombradas y hueveras vacías sobreviven a la recarga", () => {
  const courses = Array.from({ length: 65 }, (_, i) => ({
    id: String(i),
    tray: "SAP",
  }));
  const trays = organize(courses);
  assert.deepEqual(
    trays.map((t) => t.ids.length),
    [32, 32, 1],
  );
  trays[0].name = "SAP HCM";
  const moved = place(trays, "64", "Claude");
  assert.deepEqual(organize(courses, moved), moved);
  assert.equal(moved[2].ids.length, 0);
});

test("Al dividir los cursos se conservan las hueveras personales y los movimientos nuevos", () => {
  const lessons = Array.from({ length: 12 }, (_, i) => ({
    id: i === 0 ? "learn-sap" : "learn-sap-" + (i + 1),
    tray: "SAP desde cero",
    lesson: { route: "sap", order: i + 1 },
  }));
  const items = [...lessons, { id: "personal", tray: "Mis tareas" }];
  const saved = [
    { name: "Formación de SaetaIA", ids: ["learn-sap"] },
    { name: "Mis tareas", ids: ["personal"] },
  ];
  const trays = organize(items, saved);
  assert.deepEqual(trays, [
    saved[1],
    { name: "SAP desde cero", ids: lessons.map((l) => l.id) },
  ]);
  const moved = place(trays, "learn-sap", "Formación de SaetaIA");
  assert.deepEqual(organize(items, moved), moved);
});
