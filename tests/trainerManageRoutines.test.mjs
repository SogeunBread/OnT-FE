import assert from "node:assert/strict";
import test from "node:test";
import { createTrainerRoutineMember } from "../constants/trainerManageRoutines.js";
import { distributeTrainerRoutine, routineCount, updateTrainerRoutine } from "../features/trainer-manage/routines/state.js";

test("hidden member-owned routines count toward distribution capacity", () => {
  const member = createTrainerRoutineMember("limit");
  assert.equal(member.routines.length, 2);
  assert.equal(routineCount(member), 5);
  assert.equal(distributeTrainerRoutine(member, member.routines[0], "new").ok, false);
});

test("distribution snapshots the draft without mutating the trainer template", () => {
  const source = createTrainerRoutineMember().routines[0];
  const result = distributeTrainerRoutine(createTrainerRoutineMember("empty"), source, "new");
  assert.equal(result.ok, true);
  source.records[1].sets[0].weight = "100";
  assert.equal(result.routine.records[1].sets[0].weight, "50");
});

test("invalid and incomplete drafts cannot be distributed", () => {
  const empty = createTrainerRoutineMember("empty");
  assert.equal(distributeTrainerRoutine(empty, { title: "", records: [] }, "new").ok, false);
  const source = createTrainerRoutineMember().routines[0];
  source.records[0].duration = "00:99:00";
  assert.equal(distributeTrainerRoutine(empty, source, "new").ok, false);
});

test("editing at capacity keeps identity and does not consume another slot", () => {
  const member = createTrainerRoutineMember("limit");
  const previous = member.routines[0];
  const result = updateTrainerRoutine(member, { ...previous, title: "수정된 루틴" }, previous.id);
  assert.equal(result.ok, true);
  assert.equal(routineCount(result.member), 5);
  assert.equal(result.routine.id, previous.id);
  assert.equal(member.routines[0].title, "상체A");
  assert.equal(result.member.routines[0].title, "수정된 루틴");
});

test("member-owned and nonexistent routines cannot be edited by trainer", () => {
  const member = createTrainerRoutineMember();
  const own = { ...member.routines[0], id: "own", trainer: false };
  member.routines.push(own);
  assert.equal(updateTrainerRoutine(member, own, own.id).ok, false);
  assert.equal(updateTrainerRoutine(member, own, "missing").ok, false);
});
