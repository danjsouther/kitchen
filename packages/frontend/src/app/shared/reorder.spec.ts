import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { groupHeadingAt, moveGroupedRow, moveRow } from "./reorder.ts";

const rows = (text: string) =>
  text.split(" ").map((part) => ({ name: part[0], groupLabel: part.slice(1) }));
const show = (list: { name: string; groupLabel: string }[]) =>
  list.map((row) => row.name + row.groupLabel).join(" ");

describe("moveRow", () => {
  it("moves down and up", () => {
    assert.deepEqual(moveRow([1, 2, 3], 0, 2), [2, 3, 1]);
    assert.deepEqual(moveRow([1, 2, 3], 2, 0), [3, 1, 2]);
  });

  it("leaves the list alone when there is nowhere to go", () => {
    assert.deepEqual(moveRow([1, 2], 0, -1), [1, 2]);
    assert.deepEqual(moveRow([1, 2], 1, 2), [1, 2]);
  });

  it("does not touch the list it was given", () => {
    const before = [1, 2, 3];
    moveRow(before, 0, 2);
    assert.deepEqual(before, [1, 2, 3]);
  });
});

describe("moveGroupedRow", () => {
  it("joins the group it lands inside", () => {
    assert.equal(show(moveGroupedRow(rows("a1 b1 c2 d2"), 0, 2)), "b1 c2 a2 d2");
  });

  it("keeps its group while still touching it", () => {
    assert.equal(show(moveGroupedRow(rows("a1 b1 c1 d2"), 0, 2)), "b1 c1 a1 d2");
  });

  it("joins the first group when moved to the top", () => {
    assert.equal(show(moveGroupedRow(rows("a1 b1 c2 d2"), 3, 0)), "d1 a1 b1 c2");
  });

  it("leaves a group for the ungrouped lines above it", () => {
    assert.equal(show(moveGroupedRow(rows("a b c2 d2"), 3, 1)), "a d b c2");
  });
});

describe("groupHeadingAt", () => {
  it("prints a heading only where the group changes", () => {
    const list = rows("a b1 c1 d2");
    assert.deepEqual(list.map((_, i) => groupHeadingAt(list, i)), ["", "1", "", "2"]);
  });
});
