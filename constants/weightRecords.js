// Figma-only sample records. Replace the screen/provider seed when a weight API is available.
export const WEIGHT_METRICS = [
  { key: "weight", label: "체중", unit: "kg" },
  { key: "bodyFat", label: "체지방률", unit: "%" },
  { key: "skeletalMuscle", label: "골격근량", unit: "kg" },
];

const record = (date, weight, bodyFat = null, skeletalMuscle = null) => ({ id: `weight:${date}`, date, weight, bodyFat, skeletalMuscle });
const eight = [
  record("2025-06-01", 54.3, 29.1, 19.5), record("2025-06-12", 54.7),
  record("2025-07-15", 53.8), record("2025-08-10", 53.6),
  record("2025-09-02", 54.3), record("2025-09-30", 54.8),
  record("2025-10-12", 54.7), record("2025-10-27", 54.5, 29.1, 19.5),
];
const history = [
  ...eight, record("2025-12-12", 55.2, 28.4), record("2025-12-24", 55.7, 28.6),
  record("2025-12-30", 57.2, 29.2), record("2026-01-01", 57.6),
  record("2026-02-12", 54.9, 28.3), record("2026-03-01", 53.6, 27.8),
  record("2026-03-08", 50.5, 26.8), record("2026-03-13", 50.3, 32.2, 23.5),
];
const overviewWeights = [59.1, 58.8, 58.8, 58.5, 58.7, 58.1, 58.0, 58.5, 57.4, 56.3, 56.7, 54.4, 52.3, 52.9, 52.4, 52.2, 50.8];
const manyWeights = [58.3, 58.0, 57.6, 57.0, 57.3, 56.3, 55.9, 54.9, 54.1, 54.5, 55.3, 55.7, 55.6, 55.2, 54.8, 54.3, 53.5, 53.1, 52.3, 52.1, 52.5, 51.8, 51.2, 51.4, 51.3, 50.9, 50.5, 50.7, 50.4, 50.3, 50.5, 50.0, 49.4];
// Extra interpolated dates make the dense preview's points less than 8px apart.
const denseWeights = Array.from({ length: 45 }, (_, index) => {
  const position = index * (manyWeights.length - 1) / 44;
  const left = Math.floor(position);
  const fraction = position - left;
  return Number((manyWeights[left] + ((manyWeights[left + 1] ?? manyWeights[left]) - manyWeights[left]) * fraction).toFixed(1));
});

function overviewRecords(weights) {
  const start = new Date(2026, 0, 2, 12).getTime();
  const end = new Date(2026, 11, 21, 12).getTime();
  return weights.map((weight, index) => {
    const date = new Date(start + (end - start) * index / (weights.length - 1));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return record(key, weight);
  });
}

export const weightScenarios = [
  ["933:8385", "기록 8개 이상", "history"], ["938:9571", "특정 기록 선택", "selected"],
  ["937:9138", "최초 기록", "first"], ["938:9414", "전체 기록 축소", "overview"],
  ["938:9746", "기록이 더 많을 때", "many"], ["935:8995", "두 번째 기록", "two"],
  ["937:9250", "기록 8개", "eight"], ["938:10237", "아무 기록이 없을 때", "empty"],
  ["938:9997", "밀집 기록 축소", "dense"],
  ["945:13199", "체지방률 · 마지막 기록 누락", "fat-missing"],
  ["945:13340", "체지방률 · 누락 이후 연결", "fat-connected"],
  ["1036:9977", "체지방률 · 누락 구간 수평 연결", "fat-horizontal"],
];

export function createWeightScenario(key = "history") {
  let records = history;
  let selectedDate = "2026-03-13";
  let overview = false;
  let metric = "weight";
  if (key === "first") { records = eight.slice(0, 1); selectedDate = "2025-06-01"; }
  if (key === "two") { records = eight.slice(0, 2); selectedDate = "2025-06-12"; }
  if (key === "eight") { records = eight; selectedDate = "2025-10-27"; }
  if (key === "selected") selectedDate = "2026-01-01";
  if (key === "overview") { records = overviewRecords(overviewWeights); selectedDate = "2026-12-21"; overview = true; records[records.length - 1] = record(selectedDate, 50.8, 32.2, 23.5); }
  if (key === "many" || key === "dense") {
    records = overviewRecords(key === "dense" ? denseWeights : manyWeights);
    selectedDate = "2026-10-24";
    // The selected design sample is deliberately distinct from the latest record.
    const selectedIndex = key === "dense" ? 37 : 26;
    records[selectedIndex] = record(selectedDate, 49.7, 32.2);
    overview = true;
  }
  if (key === "empty") { records = []; selectedDate = null; }
  if (["fat-missing", "fat-connected", "fat-horizontal"].includes(key)) {
    records = history.slice(-8).map(item => ({ ...item }));
    records[3].bodyFat = 29.3;
    records[7].bodyFat = null;
    metric = "bodyFat";
    if (key === "fat-connected") {
      records.push(record("2026-03-16", 50.1, 26.6, 23.5));
      selectedDate = "2026-03-16";
    }
  }
  return { records: records.map(item => ({ ...item })), selectedDate, overview, metric };
}
