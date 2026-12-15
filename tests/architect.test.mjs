import assert from "node:assert/strict";
import test from "node:test";
import { topics } from "../src/lib/architect/course.ts";

const cases = topics.flatMap((t) => t.cases);

test("Cada tema y cada caso tienen un enlace único y estable", () => {
  assert.equal(new Set(topics.map((t) => t.slug)).size, topics.length);
  assert.equal(new Set(cases.map((c) => c.id)).size, cases.length);
  for (const topic of topics) {
    assert.match(topic.slug, /^[a-z0-9-]+$/);
    assert.ok(topic.cases.length);
    assert.match(topic.reference[1], /^https:\/\//);
    for (const item of topic.cases) {
      assert.match(item.id, /^[A-Za-z0-9.-]+$/);
      assert.ok(item.choices[item.solution], item.id);
      for (const choice of item.choices) {
        assert.ok(choice.output && choice.why && choice.label, item.id);
      }
      if (item.seconds !== undefined)
        assert.ok(Number.isInteger(item.seconds) && item.seconds >= 0);
    }
  }
});

test("La guía CCAR-F v1.1 tiene un ejemplo por objetivo y un simulador por dominio", () => {
  const domains = topics.filter((t) => t.weight);
  assert.deepEqual(
    domains.map((t) => t.weight),
    [27, 18, 20, 20, 15],
  );
  const counts = [7, 5, 6, 6, 6];
  domains.forEach((topic, index) => {
    assert.ok(topic.cases.some((c) => c.simulator));
    for (let n = 1; n <= counts[index]; n++) {
      const id = index + 1 + "." + n;
      const item = topic.cases.find((c) => c.id === id);
      assert.ok(item?.example?.body && item.example.task, id);
    }
  });
});
