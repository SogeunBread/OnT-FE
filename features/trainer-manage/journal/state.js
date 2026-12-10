import { cloneExerciseRecords, isTimeOnly, isValidExerciseDuration } from "../../../components/exercise/exerciseModel.js";

export function validateSession(draft) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date ?? "")) return "날짜를 선택해주세요.";
  const date = new Date(`${draft.date}T12:00:00`);
  if (!Number.isFinite(date.getTime()) || `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}` !== draft.date) return "올바른 날짜를 선택해주세요.";
  if (![draft.startTime, draft.endTime].every(value => /^([01]\d|2[0-3]):[0-5]\d$/.test(value ?? ""))) return "올바른 PT 시간을 입력해주세요.";
  if (draft.startTime >= draft.endTime) return "종료 시간은 시작 시간 이후여야 해요.";
  if ((draft.memo ?? "").length > 200) return "메모는 200자까지 입력할 수 있어요.";
  if ((draft.records ?? []).some(record => isTimeOnly(record)
    ? !isValidExerciseDuration(record.duration ?? "")
    : (record.sets ?? []).some(set => (record.metrics ?? []).some(metric => !(metric === "weight" ? /^\d+(?:\.\d+)?$/ : /^\d+$/).test(String(set[metric] ?? "")))))) return "운동 시간과 세트 값을 확인해주세요.";
  return null;
}

export const isMutuallyConfirmed = session => !!session?.memberConfirmed && !!session?.trainerConfirmed;
export const sessionHasEnded = (session, now = new Date()) => !!session && new Date(`${session.date}T${session.endTime}:00`).getTime() <= new Date(now).getTime();
export const canConfirmSession = (session, now) => !!session && !session.trainerConfirmed && sessionHasEnded(session, now);

export function changeJournalMember(member, action, now = new Date()) {
  const session = member.sessions.find(item => item.id === action.id);
  if (action.type === "confirm") {
    if (!canConfirmSession(session, now)) return member;
    return { ...member, sessions: member.sessions.map(item => item.id === action.id ? { ...item, trainerConfirmed: true } : item) };
  }
  if (action.type === "delete") {
    if (!session || isMutuallyConfirmed(session)) return member;
    return { ...member, sessions: member.sessions.filter(item => item.id !== action.id) };
  }
  if (action.type === "save") {
    if (validateSession(action.draft) || (action.id && (!session || isMutuallyConfirmed(session) || sessionHasEnded(session, now))) || (!action.id && member.sessions.some(item => item.id === action.savedId))) return member;
    const saved = { ...action.draft, id: action.id || action.savedId, records: cloneExerciseRecords(action.draft.records ?? []) };
    if (session) {
      saved.memberConfirmed = session.memberConfirmed;
      saved.trainerConfirmed = session.trainerConfirmed;
    }
    return { ...member, sessions: session ? member.sessions.map(item => item.id === action.id ? saved : item) : [...member.sessions, saved] };
  }
  if (action.type === "exercise") return { ...member, exercises: [...member.exercises, action.exercise] };
  return member;
}
