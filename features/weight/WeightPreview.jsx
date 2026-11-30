import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Modal, Pressable, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaInsetsContext, SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import HeaderMain from "@/components/header_main";
import NavigationBar from "@/components/navigation/NavigationBar";
import Tab from "@/components/tab";
import { userTabs } from "@/constants/userTabs";
import { createWeightScenario, weightScenarios } from "@/constants/weightRecords";
import WeightRecordsProvider from "./WeightRecordsProvider";
import WeightPanel from "./WeightPanel";

const flowScenarios = [
  ["944:12651", "날짜 선택 → 상세 진입", "date-detail"],
  ["945:13488", "기록 상세 · 수정/삭제", "detail"],
  ["941:12029", "최근 값으로 기록 추가", "add-prefilled"],
  ["938:10487", "기록 추가 · 빈 입력", "add-empty"],
  ["938:10623", "체중 입력 포커스", "focus-weight"],
  ["938:10759", "체지방률 입력 포커스", "focus-fat"],
  ["938:10895", "골격근량 입력 포커스", "focus-muscle"],
  ["941:12403", "선택 항목이 없는 최근 기록", "add-optional"],
  ["999:10510", "기록 삭제 확인", "delete"],
  ["1047:10275", "기록 수정 · 입력 완료", "edit"],
];
const scenarios = [...weightScenarios, ...flowScenarios];
function PreviewScreen({ scenario, onClose }) {
  const key = scenario === "detail" || scenario === "delete" || scenario === "date-detail" ? "selected" : scenario.startsWith("add-") || scenario.startsWith("focus-") || scenario === "edit" ? "history" : scenario;
  const seed = createWeightScenario(key);
  let sheet = scenario === "detail" ? "detail" : scenario === "delete" ? "delete" : scenario === "edit" ? "edit" : scenario.startsWith("add-") || scenario.startsWith("focus-") ? "add" : null;
  let draft = sheet === "add" || sheet === "edit" ? { date: "2026-02-25", weight: "50.3", bodyFat: "32.2", skeletalMuscle: "23.5" } : undefined;
  if (scenario === "add-empty") draft = { date: "2026-02-25", weight: "", bodyFat: "", skeletalMuscle: "" };
  if (scenario === "add-optional") draft = { ...draft, bodyFat: "", skeletalMuscle: "" };
  if (scenario.startsWith("focus-")) draft = { ...draft, weight: "58.1", bodyFat: scenario === "focus-weight" ? "" : "31.2", skeletalMuscle: scenario === "focus-muscle" ? "23.5" : "" };
  const focus = { "focus-weight": "weight", "focus-fat": "bodyFat", "focus-muscle": "skeletalMuscle" }[scenario];
  return <WeightRecordsProvider initialRecords={seed.records} today={new Date(2026, 11, 31, 12)}>
    <HeaderMain menuName="관리" showBorder={false} />
    <View className="flex-row"><Tab text="식단" textStyle={{ fontFamily: "Pretendard" }} style={{ flex: 1, height: 45, paddingVertical: 12, borderBottomWidth: 1 }} onPress={onClose} /><Tab text="체중" selected style={{ flex: 1, height: 45, paddingVertical: 12 }} /></View>
    <WeightPanel initialSelectedDate={seed.selectedDate} initialOverview={seed.overview} initialMetric={seed.metric} showPoints={scenario !== "dense"} initialSheet={sheet} initialDraft={draft} initialFocus={focus} />
    <NavigationBar tabs={userTabs} state={{ routes: userTabs.map(tab => ({ key: tab.name, name: tab.name })), index: 1 }} navigation={{ emit: () => ({ defaultPrevented: false }), navigate: onClose }} />
  </WeightRecordsProvider>;
}
export default function WeightPreview() {
  const params = useLocalSearchParams();
  const [scenario, setScenario] = useState(null);
  const insets = useSafeAreaInsets();
  useEffect(() => { if (scenarios.some(item => item[2] === params.weightScenario)) setScenario(params.weightScenario); }, [params.weightScenario]);
  return <View className="gap-2">
    <Text className="text-12 text-grayscale-G500">그래프: 핀치 확대/축소 · 웹 Ctrl+휠 또는 +/− · 좌우 스크롤</Text>
    {scenarios.map(([id, label, key]) => <Pressable key={id} accessibilityRole="button" onPress={() => setScenario(key)} className="rounded-lg bg-white px-3 py-2"><Text className="text-14 font-pretendard-medium text-text">{label}</Text><Text className="text-12 text-grayscale-G500">{id}</Text></Pressable>)}
    <Modal visible={!!scenario} animationType="slide" onRequestClose={() => setScenario(null)}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaView edges={["top"]} className="flex-1 bg-white">
          <Pressable accessibilityRole="button" accessibilityLabel="체중 미리보기 닫기" onPress={() => setScenario(null)} className="border-b border-grayscale-G100 px-4 py-2"><Text className="text-12 text-primary-main">미리보기 닫기</Text></Pressable>
          <SafeAreaInsetsContext.Provider value={{ ...insets, top: 0 }}>{scenario && <PreviewScreen key={scenario} scenario={scenario} onClose={() => setScenario(null)} />}</SafeAreaInsetsContext.Provider>
        </SafeAreaView>
      </GestureHandlerRootView>
    </Modal>
  </View>;
}
