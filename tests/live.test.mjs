import test from "node:test";
import assert from "node:assert/strict";
import { execute, scenarios, totals } from "../src/lib/live.ts";

const usage = {
  input_tokens: 40,
  output_tokens: 8,
  cache_read_input_tokens: 10,
};
const answer = {
  stop_reason: "end_turn",
  content: [{ type: "text", text: "Resultado" }],
  usage,
};

for (const s of scenarios) {
  test("Comparación acotada y resultados vinculados para " + s.id, async () => {
    const direct = await execute(s, "direct", async (request) => {
      assert.equal(request.tools, undefined);
      assert.ok(request.messages[0].content.includes(JSON.stringify(s.data)));
      return answer;
    });
    assert.equal(direct.error, undefined);
    assert.equal(direct.trace.length, 1);
    const tool = await execute(s, "tool", async (request) => {
      if (request.messages.length === 1) {
        assert.equal(request.tool_choice.name, s.tool);
        return {
          stop_reason: "tool_use",
          content: [
            {
              type: "tool_use",
              id: "use1",
              name: s.tool,
              input: { ref: s.key },
            },
          ],
          usage,
        };
      }
      assert.equal(request.tool_choice.type, "none");
      assert.deepEqual(request.messages[2].content, [
        {
          type: "tool_result",
          tool_use_id: "use1",
          content: JSON.stringify(s.data),
        },
      ]);
      return answer;
    });
    assert.equal(tool.error, undefined);
    assert.equal(tool.trace.length, 2);
    assert.equal(totals(tool).total, 116);
    assert.equal(totals(direct).total, 58);
  });
}
test("Una referencia ajena detiene el bucle y una caída no se reintenta", async () => {
  const s = scenarios[0];
  const wrong = await execute(s, "tool", async () => ({
    stop_reason: "tool_use",
    content: [
      {
        type: "tool_use",
        id: "1",
        name: s.tool,
        input: { ref: "desconocido" },
      },
    ],
    usage,
  }));
  assert.equal(wrong.trace.length, 1);
  assert.ok(wrong.error);
  let n = 0;
  const partial = await execute(s, "tool", async () => {
    if (n++ === 0)
      return {
        stop_reason: "tool_use",
        content: [
          { type: "tool_use", id: "1", name: s.tool, input: { ref: s.key } },
        ],
        usage,
      };
    throw Error("interrupted");
  });
  assert.equal(partial.trace.length, 1);
  assert.equal(n, 2);
  assert.ok(partial.error);
});
