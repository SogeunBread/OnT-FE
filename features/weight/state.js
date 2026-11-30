// Local UI rules only. API validation and per-day record policy remain server decisions.
const METRIC_KEYS = ["weight", "bodyFat", "skeletalMuscle"];

export function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function isWeightDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00`);
  return !Number.isNaN(parsed.getTime()) && localDateKey(parsed) === value;
}

export function sortWeightRecords(records) {
  return [...records].sort((a, b) => a.date.localeCompare(b.date));
}

export function getMetricRecords(records, metric = "weight") {
  if (!METRIC_KEYS.includes(metric)) return [];
  return sortWeightRecords(records).filter(record => typeof record[metric] === "number" && Number.isFinite(record[metric]));
}

export function parseWeightDraft(draft) {
  return {
    date: typeof draft.date === "string" ? draft.date.trim() : "",
    ...Object.fromEntries(METRIC_KEYS.map(key => {
      const input = draft[key] == null ? "" : String(draft[key]).trim();
      return [key, input === "" ? null : Number(input)];
    })),
  };
}

export function validateWeightDraft(draft, today = localDateKey()) {
  const errors = {};
  const parsed = parseWeightDraft(draft);
  if (!isWeightDate(parsed.date)) errors.date = "올바른 날짜를 입력해주세요.";
  else if (parsed.date > today) errors.date = "미래 날짜는 기록할 수 없어요.";
  for (const key of METRIC_KEYS) {
    const input = draft[key] == null ? "" : String(draft[key]).trim();
    if (input === "" && key !== "weight") continue;
    if (input === "") errors[key] = "체중을 입력해주세요.";
    else if (!/^\d+(?:\.\d)?$/.test(input) || !Number.isFinite(parsed[key]) || parsed[key] <= 0) {
      errors[key] = "0보다 큰 숫자를 소수점 한 자리까지 입력해주세요.";
    } else if (key === "bodyFat" && parsed[key] > 100) errors[key] = "체지방률은 100% 이하로 입력해주세요.";
  }
  return errors;
}

export function saveWeightRecord(records, draft, today = localDateKey(), recordId = null) {
  const errors = validateWeightDraft(draft, today);
  if (Object.keys(errors).length) return { records, record: null, errors };
  const parsed = parseWeightDraft(draft);
  const existing = recordId ? records.find(item => item.id === recordId) : null;
  if (recordId && !existing) return { records, record: null, errors: { recordId: "수정할 기록을 찾을 수 없어요." } };
  // Temporary local policy: one record per day; editing can move its date without duplicating it.
  if (records.some(item => item.date === parsed.date && item.id !== existing?.id)) {
    return { records, record: null, errors: { date: "이미 기록한 날짜예요. 해당 기록을 수정해주세요." } };
  }
  let id = existing?.id;
  if (!id) {
    const baseId = `weight:${parsed.date}`;
    const usedIds = new Set(records.map(item => item.id));
    id = baseId;
    let suffix = 2;
    while (usedIds.has(id)) { id = `${baseId}:${suffix}`; suffix += 1; }
  }
  const record = { ...existing, ...parsed, id };
  const next = records.filter(item => item.id !== existing?.id);
  return { records: sortWeightRecords([...next, record]), record, errors: {} };
}

export function getChartDomain(records, metric = "weight") {
  const values = getMetricRecords(records, metric).map(record => record[metric]);
  if (!values.length) return { min: 0, max: 4, step: 1, ticks: [4, 3, 2, 1, 0] };
  const low = Math.min(...values);
  const high = Math.max(...values);
  // Preserve the supplied weight designs' baseline, expanding when actual data needs it.
  if (metric === "weight" && low >= 48 && high <= 60) return { min: 48, max: 60, step: 3, ticks: [60, 57, 54, 51, 48] };
  if (metric === "bodyFat" && low >= 26 && high <= 30) return { min: 26, max: 30, step: 1, ticks: [30, 29, 28, 27, 26] };
  // Four equally spaced sections, rounded outward with room around isolated points.
  const range = Math.max(high - low, 6);
  const roughStep = range / 3;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  let step = Math.ceil(roughStep / magnitude) * magnitude;
  let min = Math.floor(low / step) * step - step;
  if (min < 0) min = 0;
  let max = min + step * 4;
  if (max < high) { min += step; max += step; }
  // Keep a finite scale even for very large finite input values.
  if (!Number.isFinite(max)) { max = high; min = Math.max(0, low - step); step = (max - min) / 4; }
  return { min, max, step, ticks: Array.from({ length: 5 }, (_, index) => max - step * index) };
}
