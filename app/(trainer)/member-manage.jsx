import { useLocalSearchParams, useRouter } from "expo-router";
import { Text, View } from "react-native";
import HeaderDetail from "@/components/header_detail";
import { useTrainerChat } from "@/features/trainer-chat/TrainerChatProvider";
import TrainerMealScreen from "@/features/trainer-manage/TrainerMealScreen";
import TrainerWeightScreen from "@/features/trainer-manage/TrainerWeightScreen";
import TrainerRoutineScreen from "@/features/trainer-manage/routines/TrainerRoutineScreen";
import TrainerJournalScreen from "@/features/trainer-manage/journal/TrainerJournalScreen";

const TOOLS = { meal: TrainerMealScreen, weight: TrainerWeightScreen, routine: TrainerRoutineScreen, journal: TrainerJournalScreen };
export default function MemberManageRoute() {
  const { memberId, tool } = useLocalSearchParams();
  const { rooms } = useTrainerChat();
  const router = useRouter();
  const room = rooms.find(item => item.id === memberId && item.category === "member");
  const Screen = TOOLS[tool];
  const onBack = () => {
    if (router.canGoBack()) router.back();
    else if (room) router.replace({ pathname: "/(trainer)/member-detail", params: { memberId: room.id } });
    else router.replace("/(trainerTabs)/manage");
  };
  if (!room || !Screen) return <View className="flex-1 bg-white"><HeaderDetail title="회원 관리" subtitle="" actionType="none" onPressBack={onBack} /><Text className="p-4 text-14 font-pretendard-regular text-grayscale-G500">회원 정보를 찾을 수 없어요.</Text></View>;
  return <Screen key={`${room.id}:${tool}`} room={room} onBack={onBack} />;
}
