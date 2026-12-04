import test from "node:test";
import assert from "node:assert/strict";
import { simulateFIFO, simulateLRU, simulateOptimal } from "./algorithms.js";
import { parseFrameCount, parseReferenceString } from "./validation.js";

const canonicalPages = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2];

test("all strategies count the canonical reference string correctly", () => {
  assert.equal(simulateFIFO(canonicalPages, 3).faultCount, 10);
  assert.equal(simulateLRU(canonicalPages, 3).faultCount, 9);
  assert.equal(simulateOptimal(canonicalPages, 3).faultCount, 7);
});

test("each request creates an independent, frame-bounded snapshot", () => {
  const result = simulateLRU([1, 2, 1, 3], 2);
  assert.equal(result.history.length, 4);
  assert.deepEqual(result.history.map((step) => step.result), ["fault", "fault", "hit", "fault"]);
  assert.deepEqual(result.history[2].frames, [1, 2]);
  assert.deepEqual(result.history[3].frames, [1, 3]);
  assert.ok(result.history.every((step) => step.frames.length <= 2));
});

test("Optimal evicts a page that is never requested again", () => {
  const result = simulateOptimal([1, 2, 3, 1], 2);
  assert.equal(result.history[2].replaced, 2);
  assert.equal(result.faultCount, 3);
});

test("FIFO reproduces Belady's anomaly on the classic reference string", () => {
  const pages = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
  assert.equal(simulateFIFO(pages, 3).faultCount, 9);
  assert.equal(simulateFIFO(pages, 4).faultCount, 10);
});

test("page zero is a valid page value", () => {
  const result = simulateFIFO([0, 1, 0], 1);
  assert.deepEqual(result.history.map((step) => step.result), ["fault", "fault", "fault"]);
});

test("parses comma and whitespace separated page requests", () => {
  assert.deepEqual(parseReferenceString("7, 0  1,2"), [7, 0, 1, 2]);
  assert.equal(parseFrameCount("3"), 3);
});

test("rejects malformed requests and frame counts", () => {
  assert.throws(() => parseReferenceString("1, x, 3"), /not a non-negative whole number/);
  assert.throws(() => parseReferenceString("  "), /at least one/);
  assert.throws(() => parseFrameCount("0"), /between 1 and 12/);
});
