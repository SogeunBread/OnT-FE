import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Modal, Pressable, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaInsetsContext, SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import HeaderMain from "@/components/header_main";
import NavigationBar from "@/components/navigation/NavigationBar";
import { trainerTabs } from "@/constants/trainerTabs";
import { trainerManageDemoRoom, trainerManageRooms } from "@/constants/trainerManage";
import { MemberDetailView } from "@/features/trainer-chat/MemberDetailScreen";
import TrainerManageProvider from "./TrainerManageProvider";
import { TrainerManageList } from "./TrainerManageScreen";
import TrainerMealScreen from "./TrainerMealScreen";
import TrainerWeightScreen from "./TrainerWeightScreen";
import RoutineProvider from "./routines/RoutineProvider";
import TrainerRoutineScreen from "./routines/TrainerRoutineScreen";
import JournalProvider from "./journal/JournalProvider";
import TrainerJournalScreen from "./journal/TrainerJournalScreen";

export const trainerManageScenarios = [
  ["1956:17622", "회원 목록", "members", "members"], ["1938:16103", "회원 상세보기", "member", "member"],
  ["1912:15255", "회원 식단 조회", "meals", "meal"], ["1912:17126", "식단 피드백 작성", "meal-detail", "meal"],
  ["1921:15924", "피드백 게시 완료", "meal-feedback", "meal"], ["1925:15647", "회원 체중 조회", "weight", "weight"],
  ["1950:18602", "회원 루틴함 · 비어 있음", "empty", "routine"], ["1943:15794", "회원 루틴함 · 루틴 존재", "one", "routine"],
  ["1943:15785", "회원 루틴 포함 5개 제한", "limit", "routine"], ["1956:16289", "배포 템플릿 선택", "templates", "routine"],
  ["1956:16553", "템플릿 불러오기", "template-editor", "routine"], ["1956:16756", "템플릿 없이 배포", "blank-editor", "routine"],
  ["1956:17041", "루틴 배포 완료", "distributed", "routine"], ["1956:17400", "루틴 조회", "detail", "routine"],
  ["1943:15906", "회원 운동일지", "journal", "journal"], ["1947:16405", "PT 일정 등록 시작", "pt-editor", "journal"],
  ["1947:17028", "PT 운동 종목 등록", "pt-editor-filled", "journal"], ["1947:16651", "PT 일정 등록 성공", "pt-created", "journal"],
  ["1947:17342", "PT 시간이 지난 후", "pt-ended", "journal"], ["1947:17483", "PT 완료 확인", "pt-confirm", "journal"],
  ["1947:17617", "PT 확인 완료 후", "pt-confirmed", "journal"], ["1947:18089", "회원 일지 · 읽기 전용", "journal-detail", "journal"],
  ["1950:18364", "PT · 상호 확인 전 취소 가능", "pt-detail", "journal"], ["2003:21958", "PT · 상호 완료 후 변경 불가", "pt-locked", "journal"],
];

function PreviewFlow({ scenario, onClose }) {
  const [screen, setScreen] = useState(trainerManageScenarios.find(item => item[2] === scenario)?.[3] ?? "members");
  const [room, setRoom] = useState(trainerManageDemoRoom);
  const goMember = () => setScreen("member");
  if (screen === "members") return <><HeaderMain menuName="관리" /><TrainerManageList rooms={[trainerManageDemoRoom, ...trainerManageRooms]} onOpenMember={value => { setRoom(value); goMember(); }} /><NavigationBar tabs={trainerTabs} state={{ routes: trainerTabs.map(tab => ({ key: tab.name, name: tab.name })), index: 1 }} navigation={{ emit: () => ({ defaultPrevented: false }), navigate: onClose }} /></>;
  if (screen === "member") return <MemberDetailView room={room} onBack={() => setScreen("members")} onChat={onClose} onOpenMealCalendar={() => setScreen("meal")} onDistributeRoutine={() => setScreen("routine")} onOpenExerciseJournal={() => setScreen("journal")} onOpenWeightGraph={() => setScreen("weight")} />;
  if (screen === "meal") return <TrainerMealScreen room={room} onBack={goMember} initialScenario={scenario} />;
  if (screen === "weight") return <TrainerWeightScreen room={room} onBack={goMember} />;
  if (screen === "routine") return <TrainerRoutineScreen room={room} onBack={goMember} initialScenario={trainerManageScenarios.find(item => item[2] === scenario)?.[3] === "routine" ? scenario : undefined} />;
  return <TrainerJournalScreen room={room} onBack={goMember} initialScenario={trainerManageScenarios.find(item => item[2] === scenario)?.[3] === "journal" ? scenario : undefined} />;
}
export default function TrainerManagePreview() {
  const { trainerManageScenario } = useLocalSearchParams();
  const [scenario, setScenario] = useState(null);
  const insets = useSafeAreaInsets();
  useEffect(() => { if (trainerManageScenarios.some(item => item[2] === trainerManageScenario)) setScenario(trainerManageScenario); }, [trainerManageScenario]);
  return <View className="gap-2">
    {trainerManageScenarios.map(([id, label, key]) => <Pressable key={id} accessibilityRole="button" onPress={() => setScenario(key)} className="rounded-lg bg-white px-3 py-2"><Text className="text-14 font-pretendard-medium text-text">{label}</Text><Text className="text-12 text-grayscale-G500">{id}</Text></Pressable>)}
    <Modal visible={!!scenario} animationType="slide" onRequestClose={() => setScenario(null)}>
      <GestureHandlerRootView style={{ flex: 1 }}><SafeAreaView edges={["top"]} className="flex-1 bg-white">
        <Pressable accessibilityRole="button" accessibilityLabel="트레이너 관리 미리보기 닫기" onPress={() => setScenario(null)} className="border-b border-grayscale-G100 px-4 py-2"><Text className="text-12 text-primary-main">미리보기 닫기</Text></Pressable>
        <SafeAreaInsetsContext.Provider value={{ ...insets, top: 0 }}>
          {scenario && <TrainerManageProvider key={scenario} initialScenario={scenario}><RoutineProvider><JournalProvider initialScenario={trainerManageScenarios.find(item => item[2] === scenario)?.[3] === "journal" ? scenario : "journal"} initialMemberId={trainerManageDemoRoom.id} now={new Date(scenario == "pt-created" ? "2026-04-13T15:00:00" : "2026-04-13T17:00:00")}><PreviewFlow scenario={scenario} onClose={() => setScenario(null)} /></JournalProvider></RoutineProvider></TrainerManageProvider>}
        </SafeAreaInsetsContext.Provider>
      </SafeAreaView></GestureHandlerRootView>
    </Modal>
  </View>;
}
