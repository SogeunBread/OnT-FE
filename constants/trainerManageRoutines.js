// Development fixtures. Replace through the trainer routine provider when the API exists.
export const TRAINER_ROUTINE_LIMIT = 5;

export const trainerManageExercises = [
  { id: "run", name: "달리기", category: "유산소", metrics: ["duration"] },
  { id: "bench", name: "벤치프레스", category: "가슴", metrics: ["weight", "reps", "rest"] },
  { id: "deadlift", name: "데드리프트", category: "하체", metrics: ["weight", "reps", "rest"] },
  { id: "squat", name: "스쿼트", category: "하체", metrics: ["weight", "reps", "rest"] },
  { id: "pushup", name: "푸시업", category: "가슴", metrics: ["reps", "rest"] },
  { id: "stairs", name: "천국의 계단", category: "유산소", metrics: ["duration"] },
  { id: "lunge", name: "런지", category: "하체", metrics: ["reps"] },
  { id: "cycle", name: "사이클", category: "유산소", metrics: ["duration"] },
];

export function createTrainerRoutineRecords(ids = ["run", "bench", "deadlift", "squat", "pushup"]) {
  return ids.map((id, index) => {
    const exercise = trainerManageExercises.find(item => item.id === id);
    return {
      ...exercise, id: `routine-row-${index}-${id}`, exerciseId: id,
      metrics: [...exercise.metrics],
      ...(exercise.metrics[0] === "duration" ? { duration: "00:50:30", sets: [] } : {
        sets: Array.from({ length: id === "deadlift" ? 5 : 3 }, () => Object.fromEntries(exercise.metrics.map(metric => [metric, metric === "weight" ? "50" : metric === "reps" ? "15" : "30"]))),
      }),
    };
  });
}

export const trainerRoutineTemplates = ["상체A", "상체B", "상체C", "하체", "체지방 감량"].map((title, index) => ({
  id: `trainer-template-${index}`, title, records: createTrainerRoutineRecords(),
}));

export function createTrainerRoutineMember(scenario = "one") {
  const routine = { id: "assigned-upper-a", title: "상체A", trainer: true, records: createTrainerRoutineRecords() };
  if (scenario === "empty") return { routines: [], memberRoutineCount: 0 };
  if (scenario === "limit") return { routines: [routine, { id: "assigned-cardio", title: "전신 유산소", trainer: true, records: createTrainerRoutineRecords(["run", "stairs", "cycle", "lunge"]) }], memberRoutineCount: 3 };
  if (["distributed", "detail"].includes(scenario)) return { routines: [routine, { ...routine, id: "assigned-upper-b", title: "상체B", records: createTrainerRoutineRecords() }], memberRoutineCount: 0 };
  return { routines: [routine], memberRoutineCount: 0 };
}
