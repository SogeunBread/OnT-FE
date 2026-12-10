import { TRAINER_ROUTINE_LIMIT } from "../../../constants/trainerManageRoutines.js";
import { cloneExerciseRecords, isTimeOnly, isValidExerciseDuration } from "../../../components/exercise/exerciseModel.js";

export function routineCount(member) {
  return (member?.memberRoutineCount ?? 0) + (member?.routines?.length ?? 0);
}

export function validateTrainerRoutine(draft) {
  if (!draft?.title?.trim() || draft.title.length > 20) return "루틴 제목을 1~20자로 입력해주세요.";
  if (!draft.records?.length) return "운동을 추가해주세요.";
  for (const record of draft.records) {
    if (isTimeOnly(record)) {
      if (!isValidExerciseDuration(record.duration)) return "운동 시간을 시:분:초 형식으로 입력해주세요.";
    } else if (!record.sets?.length || record.sets.some(set => record.metrics.some(metric => {
      const value = String(set[metric] ?? "");
      return !(metric === "weight" ? /^\d+(\.\d+)?$/ : /^\d+$/).test(value) || !Number.isFinite(Number(value));
    }))) return "세트의 값을 확인해주세요.";
  }
  return null;
}

export function distributeTrainerRoutine(member, draft, id) {
  const error = validateTrainerRoutine(draft);
  if (error) return { ok: false, message: error };
  if (routineCount(member) >= TRAINER_ROUTINE_LIMIT) return { ok: false, message: "회원이 만든 루틴을 포함해 최대 5개까지 배포할 수 있어요." };
  const routine = { id, title: draft.title.trim(), trainer: true, records: cloneExerciseRecords(draft.records) };
  return { ok: true, member: { ...member, routines: [...member.routines, routine] }, routine };
}

export function updateTrainerRoutine(member, draft, id) {
  const previous = member.routines.find(item => item.id === id && item.trainer);
  if (!previous) return { ok: false, message: "수정할 수 있는 루틴이 아니에요." };
  const error = validateTrainerRoutine(draft);
  if (error) return { ok: false, message: error };
  const routine = { ...previous, title: draft.title.trim(), records: cloneExerciseRecords(draft.records) };
  return { ok: true, member: { ...member, routines: member.routines.map(item => item.id === id ? routine : item) }, routine };
}
