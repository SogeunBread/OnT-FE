import assert from "node:assert/strict";
import test from "node:test";
import { canConfirmSession, changeJournalMember, isMutuallyConfirmed, validateSession } from "../features/trainer-manage/journal/state.js";

const before = new Date("2026-04-13T15:59:00");
const after = new Date("2026-04-13T16:00:00");
const session = () => ({ id: "pt", date: "2026-04-13", startTime: "15:00", endTime: "16:00", memberConfirmed: false, trainerConfirmed: false,
  records: [{ id: "run", metrics: ["duration"], duration: "00:50:30", sets: [] }, { id: "bench", metrics: ["weight", "reps"], sets: [{ weight: "50", reps: "15" }] }] });
const memberSeed = (mutual = false) => ({ exercises: [], journals: [{ id: "journal", records: [] }], sessions: [{ ...session(), memberConfirmed: mutual, trainerConfirmed: mutual }] });

test("PT times must be ordered and use a real calendar date; optional exercises may be empty", () => {
  const draft = { ...session(), records: [] };
  assert.equal(validateSession(draft), null);
  assert.ok(validateSession({ ...draft, date: "2026-02-30" }));
  assert.ok(validateSession({ ...draft, startTime: "16:00" }));
  assert.ok(validateSession({ ...draft, endTime: "24:00" }));
  assert.ok(validateSession({ ...draft, records: [{ metrics: ["reps"], sets: [{ reps: "1.5" }] }] }));
  assert.equal(validateSession({ ...draft, records: [{ metrics: ["reps"], sets: [] }] }), null);
});

test("trainer confirmation becomes available at end time and changes only trainer confirmation", () => {
  const member = memberSeed();
  const action = { type: "confirm", id: member.sessions[0].id };
  assert.equal(canConfirmSession(member.sessions[0], before), false);
  assert.equal(changeJournalMember(member, action, before), member);
  const next = changeJournalMember(member, action, after);
  assert.equal(next.sessions[0].trainerConfirmed, true);
  assert.equal(next.sessions[0].memberConfirmed, false);
  assert.equal(changeJournalMember(next, action, after), next);
});

test("mutual confirmation blocks edits and deletion while trainer-only confirmation permits cancellation", () => {
  const locked = memberSeed(true);
  const saved = locked.sessions[0];
  assert.equal(isMutuallyConfirmed(saved), true);
  assert.equal(changeJournalMember(locked, { type: "delete", id: saved.id }), locked);
  assert.equal(changeJournalMember(locked, { type: "save", id: saved.id, draft: { ...saved, memo: "change" } }), locked);
  const single = memberSeed();
  single.sessions[0].trainerConfirmed = true;
  assert.equal(changeJournalMember(single, { type: "delete", id: single.sessions[0].id }).sessions.length, 0);
});

test("saving snapshots exercise sets and does not mutate member personal journals", () => {
  const member = { ...memberSeed(), sessions: [] };
  const draft = session();
  const saved = changeJournalMember(member, { type: "save", savedId: "new-pt", draft });
  draft.records[1].sets[0].weight = "900";
  assert.equal(saved.sessions[0].id, "new-pt");
  assert.equal(saved.sessions[0].records[1].sets[0].weight, "50");
  assert.equal(saved.journals, member.journals);
  assert.equal(changeJournalMember(member, { type: "delete", id: member.journals[0].id }), member);
});

test("elapsed PT schedules cannot be edited, while repeat creation of one identity is ignored", () => {
  const member = memberSeed();
  const draft = member.sessions[0];
  assert.equal(changeJournalMember(member, { type: "save", id: draft.id, draft: { ...draft, memo: "edit" } }, after), member);
  assert.equal(changeJournalMember(member, { type: "save", savedId: draft.id, draft }, before), member);
  assert.notEqual(changeJournalMember(member, { type: "save", id: draft.id, draft: { ...draft, memo: "edit" } }, before), member);
});
