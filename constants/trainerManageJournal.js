import { createExerciseSeed } from "../features/exercise/mockData.js";
import { cloneExerciseRecords } from "../components/exercise/exerciseModel.js";

// Local development data. Trainer/member identities and server records are not shared.
export const TRAINER_JOURNAL_DATE = "2026-04-13";
export const TRAINER_JOURNAL_SCENARIOS = [
  "journal", "pt-editor", "pt-editor-filled", "pt-created", "pt-ended",
  "pt-confirm", "pt-confirmed", "journal-detail", "pt-detail", "pt-locked",
];

export function createTrainerJournalSeed(scenario = "journal") {
  const exerciseSeed = createExerciseSeed(new Date("2026-04-13T12:00:00"));
  const records = cloneExerciseRecords(exerciseSeed.journals[0].records);
  records.push(
    { ...exerciseSeed.exercises.find(item => item.id === "squat"), id: "journal-squat", exerciseId: "squat", sets: [{ weight: "50", reps: "15" }] },
    { ...exerciseSeed.exercises.find(item => item.id === "pushup"), id: "journal-pushup", exerciseId: "pushup", sets: [{ reps: "15", rest: "30" }] },
    { ...exerciseSeed.exercises.find(item => item.id === "stairs"), id: "journal-stairs", exerciseId: "stairs", duration: "00:50:30", sets: [] },
  );
  const session = {
    id: "trainer-pt-demo", date: TRAINER_JOURNAL_DATE, startTime: "15:00", endTime: "16:00",
    trainerName: "홍길동 트레이너님", location: "다짐 헬스장", sessionNumber: 4,
    totalSessions: 10, records: cloneExerciseRecords(records), memo: "",
    memberConfirmed: scenario === "pt-locked", trainerConfirmed: ["pt-confirmed", "journal-detail", "pt-detail", "pt-locked"].includes(scenario),
  };
  return {
    exercises: exerciseSeed.exercises,
    journals: [{ id: "trainer-member-journal", title: "내일 계단 안 오를거라 다짐하고 하체 조짐", date: TRAINER_JOURNAL_DATE,
      startTime: "12:00", endTime: "14:00", records, memo: "" }],
    sessions: ["journal", "pt-editor", "pt-editor-filled"].includes(scenario) ? [] : [session],
  };
}

export function createEmptyTrainerJournal() {
  return { exercises: createTrainerJournalSeed().exercises, journals: [], sessions: [] };
}
