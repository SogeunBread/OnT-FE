import Avatar from "@/assets/figma/avatar-chat.svg";
import FieldSearch from "@/components/field/FieldSearch";
import { MANAGE_MEMBER_IDS } from "@/constants/trainerManage";
import { useTrainerChat } from "@/features/trainer-chat/TrainerChatProvider";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";

export function TrainerManageList({ rooms, onOpenMember }) {
  const [query, setQuery] = useState("");
  const members = useMemo(() => rooms.filter(room => room.category === "member").sort((a, b) => {
    const rank = id => MANAGE_MEMBER_IDS.includes(id) ? MANAGE_MEMBER_IDS.indexOf(id) : MANAGE_MEMBER_IDS.length;
    return rank(a.id) - rank(b.id);
  }), [rooms]);
  const filtered = members.filter(room => room.memberName.includes(query.trim()));
  return <View className="flex-1 bg-white">
    <View className="px-4 py-4"><FieldSearch value={query} onChangeText={setQuery} placeholder="회원 이름으로 검색" accessibilityLabel="회원 이름으로 검색" className="w-full" /></View>
    <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {filtered.map(room => <Pressable key={room.id} accessibilityRole="button" accessibilityLabel={`${room.memberName} 회원 관리`} onPress={() => onOpenMember(room)} className="min-h-[77px] flex-row items-center gap-3 border-b border-grayscale-G50 px-4 py-3">
        <View className="h-[52px] w-[52px] overflow-hidden rounded-full bg-grayscale-G50">
          {room.avatarSource ? <Image source={typeof room.avatarSource === "string" ? { uri: room.avatarSource } : room.avatarSource} className="h-[52px] w-[52px]" /> : <Avatar />}
        </View>
        <View className="min-w-0 flex-1"><Text className="text-14 font-pretendard-semibold text-text">{room.memberName} 회원</Text><Text className="text-12 font-pretendard-regular text-grayscale-G700">PT 횟수 {Math.max(0, (room.member?.totalPT ?? 0) - (room.member?.completedPT ?? 0))} / {room.member?.totalPT ?? 0}</Text></View>
      </Pressable>)}
      {filtered.length === 0 && <Text className="px-4 py-8 text-center text-14 font-pretendard-regular text-grayscale-G500">{query.trim() ? "검색 결과가 없어요." : "관리 중인 회원이 없어요."}</Text>}
    </ScrollView>
  </View>;
}
export default function TrainerManageScreen() {
  const { rooms } = useTrainerChat();
  const router = useRouter();
  return <TrainerManageList rooms={rooms} onOpenMember={room => router.push({ pathname: "/(trainer)/member-detail", params: { memberId: room.id } })} />;
}
