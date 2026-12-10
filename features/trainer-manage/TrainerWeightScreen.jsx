import HeaderDetail from "@/components/header_detail";
import Chip from "@/components/chip/Chip";
import Sheet from "@/components/exercise/Sheet";
import RecordRight from "@/assets/figma/weight/record-right.svg";
import WeightChart from "@/features/weight/WeightChart";
import WeightSummary from "@/features/weight/WeightSummary";
import { WEIGHT_METRICS } from "@/constants/weightRecords";
import { trainerWeightAccess } from "@/constants/trainerManage";
import { format, parseISO } from "date-fns";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { visibleTrainerWeights } from "./state";

export default function TrainerWeightScreen({ room, onBack, access = trainerWeightAccess[room.id] }) {
  const records = visibleTrainerWeights(access);
  const [metric, setMetric] = useState("weight");
  const [selectedDate, setSelectedDate] = useState("2026-01-01");
  const [overview, setOverview] = useState(false);
  const [detail, setDetail] = useState(false);
  const selected = records.find(record => record.date === selectedDate) ?? records.at(-1);
  const dateLabel = selected ? format(parseISO(selected.date), "yyyy년 M월 d일") : "";
  return <View className="flex-1 bg-white">
    <HeaderDetail title={`${room.memberName}님의 체중`} subtitle="" actionType="none" onPressBack={onBack} />
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 34 }}>
      <View className="flex-row gap-3">{WEIGHT_METRICS.map(item => <Chip key={item.key} text={item.label} selected={metric === item.key} onPress={() => setMetric(item.key)} accessibilityRole="button" accessibilityState={{ selected: metric === item.key }} />)}</View>
      <View className="mt-4"><WeightChart records={records} metric={metric} unit={WEIGHT_METRICS.find(item => item.key === metric).unit} selectedDate={selected?.date} onSelect={setSelectedDate} overview={overview} onOverviewChange={setOverview} /></View>
      {selected ? <><Pressable accessibilityRole="button" accessibilityLabel={`${dateLabel} 체중 기록 상세`} className="mb-4 mt-4 h-[33px] flex-row items-center gap-2" onPress={() => setDetail(true)}><Text className="text-16 font-pretendard-semibold text-text">{dateLabel}</Text><RecordRight /></Pressable><WeightSummary record={selected} /></> : <Text className="py-6 text-center text-14 font-pretendard-regular text-grayscale-G500">PT 시작 후 등록된 체중 기록이 없어요.</Text>}
    </ScrollView>
    <Sheet visible={detail} onClose={() => setDetail(false)} initialHeight={230} header={<Text className="text-16 font-pretendard-semibold text-text">{dateLabel}</Text>}><WeightSummary record={selected} /></Sheet>
  </View>;
}
