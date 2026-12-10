import test from "node:test";
import assert from "node:assert/strict";
import { visibleTrainerMeals, postTrainerFeedback, visibleTrainerWeights } from "../features/trainer-manage/state.js";

test("trainer sees only requested meals and can post feedback once", () => {
  const records = [
    { id: "waiting", feedbackRequested: true, feedback: "waiting" },
    { id: "done", feedbackRequested: true, feedback: "done", trainerFeedback: "existing" },
    { id: "private", feedbackRequested: false, feedback: "notRequested" },
  ];
  assert.deepEqual(visibleTrainerMeals(records).map(item => item.id), ["waiting", "done"]);
  assert.equal(postTrainerFeedback(records, "waiting", "   "), records);
  const sent = postTrainerFeedback(records, "waiting", "  좋은 식단이에요. ");
  assert.equal(sent[0].trainerFeedback, "좋은 식단이에요.");
  assert.equal(sent[0].feedback, "done");
  assert.deepEqual(postTrainerFeedback(sent, "waiting", "replace"), sent);
  assert.deepEqual(postTrainerFeedback(records, "private", "hidden"), records);
  assert.equal(records[0].feedback, "waiting");
});
test("weight privacy boundary includes first PT date and hides earlier or unknown access", () => {
  const records = [{ date: "2026-01-01" }, { date: "2026-01-02" }, { date: "2026-01-03" }];
  assert.deepEqual(visibleTrainerWeights({ firstPTDate: "2026-01-02", records }), records.slice(1));
  assert.deepEqual(visibleTrainerWeights({ records }), []);
  assert.deepEqual(visibleTrainerWeights(), []);
});
