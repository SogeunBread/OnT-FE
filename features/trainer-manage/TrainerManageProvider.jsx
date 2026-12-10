import { createContext, useContext, useRef, useState } from "react";
import { createTrainerMeals } from "@/constants/trainerManage";
import { postTrainerFeedback } from "./state";

const TrainerManageContext = createContext(null);
export default function TrainerManageProvider({ children, initialScenario }) {
  const [mealsByMember, setMealsByMember] = useState(() => ({ "member-jongbeom": createTrainerMeals("member-jongbeom", initialScenario) }));
  const drafts = useRef({});
  const submitFeedback = (memberId, id, text) => {
    setMealsByMember(previous => ({ ...previous, [memberId]: postTrainerFeedback(previous[memberId] ?? [], id, text) }));
    delete drafts.current[`${memberId}:${id}`];
  };
  return <TrainerManageContext.Provider value={{ mealsByMember, submitFeedback, drafts }}>{children}</TrainerManageContext.Provider>;
}
export function useTrainerManage() {
  const context = useContext(TrainerManageContext);
  if (!context) throw new Error("TrainerManageProvider가 필요합니다.");
  return context;
}
