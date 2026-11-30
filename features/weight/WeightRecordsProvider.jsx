import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { createWeightScenario } from "@/constants/weightRecords";
import { localDateKey, saveWeightRecord, sortWeightRecords } from "./state";

const Context = createContext(null);

// Memory-only UI seed. Replace this boundary with the authenticated weight API later.
export default function WeightRecordsProvider({ children, initialRecords, today: providedToday }) {
  const [records, setRecords] = useState(() => sortWeightRecords(
    (initialRecords ?? createWeightScenario("history").records).map(record => ({ ...record })),
  ));
  const current = useRef(records);
  current.current = records;
  const today = providedToday ?? new Date();

  const saveRecord = useCallback((draft, recordId = null) => {
    const result = saveWeightRecord(current.current, draft, localDateKey(providedToday ?? new Date()), recordId);
    if (result.record) {
      // Update synchronously so repeated taps before React renders see the saved record.
      current.current = result.records;
      setRecords(result.records);
    }
    return { record: result.record, errors: result.errors };
  }, [providedToday]);

  const deleteRecord = useCallback(id => {
    if (!current.current.some(record => record.id === id)) return false;
    const next = current.current.filter(record => record.id !== id);
    current.current = next;
    setRecords(next);
    return true;
  }, []);

  const value = useMemo(() => ({ records, today, saveRecord, deleteRecord }), [records, today, saveRecord, deleteRecord]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useWeightRecords() {
  const value = useContext(Context);
  if (!value) throw new Error("WeightRecordsProvider가 필요합니다.");
  return value;
}
