import { createContext, useContext, useRef, useState } from "react";
import { createEmptyTrainerJournal, createTrainerJournalSeed } from "@/constants/trainerManageJournal";
import { changeJournalMember } from "./state";

const JournalContext = createContext(null);
export default function JournalProvider({ children, initialScenario = "journal", initialMemberId = "member-jongbeom", now }) {
  const [members, setMembers] = useState(() => ({ [initialMemberId]: createTrainerJournalSeed(initialScenario) }));
  const current = useRef(members);
  current.current = members;
  const send = (memberId, action) => {
    const before = current.current[memberId] ?? createEmptyTrainerJournal();
    const after = changeJournalMember(before, action, now ?? new Date());
    if (after === before) return false;
    const next = { ...current.current, [memberId]: after };
    current.current = next;
    setMembers(next);
    return true;
  };
  return <JournalContext.Provider value={{ members, send, now }}>{children}</JournalContext.Provider>;
}
export function useTrainerJournal() {
  const context = useContext(JournalContext);
  if (!context) throw new Error("JournalProvider가 필요합니다.");
  return context;
}
