import { test } from "node:test";
import assert from "node:assert/strict";
import { drawNames, isDrawPossible, DrawImpossibleError } from "./draw";

const people = ["mom", "dad", "sam", "priya", "jordan", "leah"];

function assertValid(pairs: { giverId: string; receiverId: string }[], ids: string[]) {
  assert.equal(pairs.length, ids.length);
  assert.deepEqual(new Set(pairs.map((p) => p.giverId)), new Set(ids));
  assert.deepEqual(new Set(pairs.map((p) => p.receiverId)), new Set(ids));
  for (const p of pairs) assert.notEqual(p.giverId, p.receiverId);
}

test("everyone gives and receives once, never to themselves", () => {
  for (let i = 0; i < 500; i++) assertValid(drawNames(people), people);
});

test("respects both-ways exclusions", () => {
  const rules = [
    { a: "mom", b: "dad", bothWays: true },
    { a: "sam", b: "priya", bothWays: true },
  ];
  for (let i = 0; i < 500; i++) {
    const pairs = drawNames(people, rules);
    assertValid(pairs, people);
    for (const p of pairs) {
      const pair = [p.giverId, p.receiverId].sort().join("-");
      assert.notEqual(pair, "dad-mom");
      assert.notEqual(pair, "priya-sam");
    }
  }
});

test("one-way exclusion only blocks one direction", () => {
  const rules = [{ a: "mom", b: "dad", bothWays: false }];
  let dadDrewMom = false;
  for (let i = 0; i < 2000; i++) {
    const pairs = drawNames(people, rules);
    assert.ok(!pairs.some((p) => p.giverId === "mom" && p.receiverId === "dad"));
    if (pairs.some((p) => p.giverId === "dad" && p.receiverId === "mom")) dadDrewMom = true;
  }
  assert.ok(dadDrewMom, "dad should still be able to draw mom");
});

test("produces varied results", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 200; i++) seen.add(JSON.stringify(drawNames(people)));
  assert.ok(seen.size > 20);
});

test("rejects fewer than 3 people", () => {
  assert.throws(() => drawNames(["a", "b"]), DrawImpossibleError);
});

test("detects impossible rule sets", () => {
  // In a group of 3, if a can't draw b or c, a has nobody.
  const rules = [
    { a: "a", b: "b", bothWays: false },
    { a: "a", b: "c", bothWays: false },
  ];
  assert.equal(isDrawPossible(["a", "b", "c"], rules), false);
  assert.throws(() => drawNames(["a", "b", "c"], rules), DrawImpossibleError);
  assert.equal(isDrawPossible(["a", "b", "c"]), true);
});

test("handles large groups quickly", () => {
  const big = Array.from({ length: 200 }, (_, i) => `p${i}`);
  const rules = big.slice(0, 100).map((id, i) => ({ a: id, b: big[i + 100], bothWays: true }));
  assertValid(drawNames(big, rules), big);
});
