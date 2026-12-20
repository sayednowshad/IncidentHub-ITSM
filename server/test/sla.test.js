import test from "node:test";
import assert from "node:assert/strict";

function isOverdue(status, dueAt, now = new Date()) {
  return status !== "Resolved" && new Date(dueAt) < now;
}

test("unresolved incident past due date is overdue", () => {
  assert.equal(isOverdue("Open", "2020-01-01T00:00:00.000Z"), true);
});
test("resolved incident is never overdue", () => {
  assert.equal(isOverdue("Resolved", "2020-01-01T00:00:00.000Z"), false);
});
test("future due date is not overdue", () => {
  assert.equal(isOverdue("In Progress", "2099-01-01T00:00:00.000Z"), false);
});
