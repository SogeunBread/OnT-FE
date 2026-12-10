import { createContext, useCallback, useContext, useRef, useState } from "react";
import { createTrainerRoutineMember } from "@/constants/trainerManageRoutines";
import { distributeTrainerRoutine, updateTrainerRoutine } from "./state";

const RoutineContext = createContext(null);
let sequence = 0;
const emptyMember = { routines: [], memberRoutineCount: 0 };

export default function RoutineProvider({ children }) {
  const [members, setMembers] = useState(() => ({ "member-jongbeom": createTrainerRoutineMember() }));
  const current = useRef(members);
  const distribute = useCallback((memberId, draft) => {
    const result = distributeTrainerRoutine(current.current[memberId] ?? emptyMember, draft, `trainer-routine-${Date.now()}-${++sequence}`);
    if (result.ok) {
      current.current = { ...current.current, [memberId]: result.member };
      setMembers(current.current);
    }
    return result;
  }, []);
  const remove = useCallback((memberId, id) => {
    const member = current.current[memberId] ?? emptyMember;
    current.current = { ...current.current, [memberId]: { ...member, routines: member.routines.filter(item => item.id !== id || !item.trainer) } };
    setMembers(current.current);
  }, []);
  const update = useCallback((memberId, draft, id) => {
    const result = updateTrainerRoutine(current.current[memberId] ?? emptyMember, draft, id);
    if (result.ok) {
      current.current = { ...current.current, [memberId]: result.member };
      setMembers(current.current);
    }
    return result;
  }, []);
  return <RoutineContext.Provider value={{ members, distribute, remove, update }}>{children}</RoutineContext.Provider>;
}

export function useTrainerRoutines() {
  const context = useContext(RoutineContext);
  if (!context) throw new Error("RoutineProvider가 필요합니다.");
  return context;
}
