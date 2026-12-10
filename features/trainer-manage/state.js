export function visibleTrainerMeals(records) {
  return records.filter(record => record.feedbackRequested && ["waiting", "done"].includes(record.feedback));
}

export function postTrainerFeedback(records, id, text) {
  const value = text.trim();
  if (!value) return records;
  return records.map(record => record.id === id && record.feedbackRequested && record.feedback === "waiting"
    ? { ...record, feedback: "done", trainerFeedback: value, trainerName: "김민수 트레이너", feedbackTime: "방금 전" }
    : record);
}

export function visibleTrainerWeights({ firstPTDate, records = [] } = {}) {
  // An unknown first lesson date must not expose pre-PT health data.
  return firstPTDate ? records.filter(record => record.date >= firstPTDate) : [];
}
