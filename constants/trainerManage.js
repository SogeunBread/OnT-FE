// Figma preview fixtures. Replace this boundary with member-scoped server data later.
export const MANAGE_MEMBER_IDS = ["member-jongbeom", "member-soyeon", "member-junhyung", "member-minji", "member-haneul", "member-sehoon", "member-hanyujin"];
export const trainerManageRooms = [
  ["member-soyeon", "김소연", 8, 15], ["member-junhyung", "박준형", 15, 25],
  ["member-minji", "최민지", 5, 10], ["member-haneul", "정하늘", 18, 20],
  ["member-sehoon", "오세훈", 10, 15], ["member-hanyujin", "한유진", 7, 12],
].map(([id, memberName, remaining, totalPT]) => ({
  id, memberName, category: "member", messages: [], unreadCount: 0, message: "", time: "",
  member: { gender: "미입력", age: null, totalPT, completedPT: totalPT - remaining, progress: (totalPT - remaining) / totalPT * 100 },
}));

export const trainerManageDemoRoom = {
  id: "member-jongbeom", memberName: "이종범", category: "member",
  member: { gender: "남자", age: 28, totalPT: 20, completedPT: 8, progress: 39.7 },
};
export const MANAGE_MEAL_DATE = "2026-03-11";
export const MANAGE_MEAL_DESCRIPTION = "바나나랑 단백질쉐이크 먹고 끝내려했는데 너무 배고파서 초코파이 하나를 먹어버렸습니다 흑흑";
export const MANAGE_FEEDBACK = "아니 이 고칼로리 고지방 꼬치들 뭡니까? 이런 걸 먹고 살을 어케 빼욧!! 당장 헬스장으로 와서 유산소 3시간 조지고 가세요!!";
const photo = require("../assets/figma/trainer-manage/meal-example.png");
export function createTrainerMeals(memberId, scenario) {
  if (memberId !== "member-jongbeom") return [];
  return [
    { id: "breakfast", date: MANAGE_MEAL_DATE, time: "11:30", title: "아침", mealContent: MANAGE_MEAL_DESCRIPTION,
      photos: [photo, photo, photo, photo], feedbackRequested: true, feedback: scenario === "meal-detail" ? "waiting" : "done",
      trainerFeedback: MANAGE_FEEDBACK, trainerName: "김민수 트레이너", feedbackTime: "3시간 전" },
    { id: "buffet", date: MANAGE_MEAL_DATE, time: "11:30", title: "그러려던게 아니고 정말 친한 10년지기 친구가 결혼해서 결혼식 뷔페", mealContent: MANAGE_MEAL_DESCRIPTION,
      photos: [], feedbackRequested: true, feedback: "waiting" },
    // A non-requested meal is deliberately excluded by the trainer visibility rule.
    { id: "private", date: MANAGE_MEAL_DATE, time: "18:00", title: "저녁", photos: [], feedbackRequested: false, feedback: "notRequested" },
  ];
}
export const trainerWeightHistory = [
  ["2025-12-12", 55.2], ["2025-12-24", 55.7], ["2025-12-30", 57.2], ["2026-01-01", 57.6],
  ["2026-02-12", 54.9], ["2026-03-01", 53.6], ["2026-03-08", 50.5], ["2026-03-13", 50.3],
].map(([date, weight]) => ({ id: `trainer-weight:${date}`, date, weight, bodyFat: null, skeletalMuscle: null }));
export const trainerWeightAccess = { "member-jongbeom": { firstPTDate: "2025-12-12", records: trainerWeightHistory } };
