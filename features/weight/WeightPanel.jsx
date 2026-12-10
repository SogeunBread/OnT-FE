import { useFocusEffect } from "expo-router";
import { format, parseISO } from "date-fns";
import { useCallback, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import RecordRight from "@/assets/figma/weight/record-right.svg";
import Button from "@/components/button";
import ButtonSmall from "@/components/button/ButtonSmall";
import Chip from "@/components/chip/Chip";
import ConfirmDialog from "@/components/modal/ConfirmDialog";
import { WEIGHT_METRICS } from "@/constants/weightRecords";
import { localDateKey, sortWeightRecords } from "./state";
import { useWeightRecords } from "./WeightRecordsProvider";
import WeightChart from "./WeightChart";
import WeightRecordEditor from "./WeightRecordEditor";
import WeightSummary from "./WeightSummary";

export default function WeightPanel({ initialSelectedDate, initialMetric = "weight", initialOverview = false, showPoints = true, initialSheet = null, initialDraft, initialFocus }) {
  const { records, today, saveRecord, deleteRecord } = useWeightRecords();
  const sorted = sortWeightRecords(records);
  const insets = useSafeAreaInsets();
  const [selectedDate, setSelectedDate] = useState(initialSelectedDate ?? sorted.at(-1)?.date ?? localDateKey(today));
  const [metric, setMetric] = useState(initialMetric);
  const [overview, setOverview] = useState(initialOverview);
  const [sheet, setSheet] = useState(initialSheet === "delete" ? "detail" : initialSheet);
  const [confirmDelete, setConfirmDelete] = useState(initialSheet === "delete");
  const selected = sorted.find(record => record.date === selectedDate) ?? sorted.at(-1);
  const date = selected?.date ?? localDateKey(today);
  const dateLabel = format(parseISO(date), "yyyy년 M월 d일");
  const closeSheet = useCallback(() => { setSheet(null); setConfirmDelete(false); }, []);
  useFocusEffect(useCallback(() => closeSheet, [closeSheet]));
  const changeMetric = key => { setMetric(key); };
  const onOverviewChange = useCallback(value => setOverview(value), []);

  return <View className="flex-1 bg-white">
    <ScrollView contentContainerStyle={{ paddingTop: 16, paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
      <View className="px-4">
        <View className="flex-row gap-3">
          {WEIGHT_METRICS.map(item => <Chip key={item.key} text={item.label} selected={metric === item.key} onPress={() => changeMetric(item.key)} accessibilityLabel={item.label} accessibilityState={{ selected: metric === item.key }} hitSlop={{ top: 6, bottom: 6 }} />)}
        </View>
        <View className="mt-4">
          <WeightChart records={sorted} metric={metric} unit={WEIGHT_METRICS.find(item => item.key === metric).unit} selectedDate={date} onSelect={setSelectedDate} overview={overview} onOverviewChange={onOverviewChange} showPoints={showPoints && !(overview && sorted.length > 40)} />
        </View>
        <View className="mt-4 h-[33px] flex-row items-center justify-between">
          <Pressable disabled={!selected} accessibilityRole="button" accessibilityLabel={`${dateLabel} 체중 기록 상세`} accessibilityState={{ disabled: !selected }} onPress={() => setSheet("detail")} hitSlop={6} className="min-w-0 flex-shrink flex-row items-center gap-2">
            <Text className="text-16 font-pretendard-semibold text-text">{dateLabel}</Text>
            {selected && <RecordRight />}
          </Pressable>
          <ButtonSmall text="기록 추가" onPress={() => setSheet("add")} accessibilityRole="button" accessibilityLabel="체중 기록 추가" />
        </View>
        <View className="mt-4"><WeightSummary record={selected} /></View>
      </View>
    </ScrollView>
    {sheet === "detail" && selected && <Modal transparent animationType="slide" onRequestClose={closeSheet}>
      <View className="flex-1 justify-end" accessibilityViewIsModal>
        <Pressable className="absolute inset-0 bg-text/20" onPress={closeSheet} accessibilityRole="button" accessibilityLabel="체중 기록 상세 닫기" />
        <View className="rounded-t-[20px] bg-white px-4" style={{ paddingBottom: Math.max(insets.bottom, 34) + 12 }}>
          <View className="h-[34px] items-center pt-3"><View className="h-1 w-[60px] rounded-full bg-grayscale-G100" /></View>
          <Text className="mb-3 text-16 font-pretendard-semibold text-text">{dateLabel}</Text>
          <WeightSummary record={selected} />
          <View className="mt-3 flex-row gap-4">
            <Button text="수정" variant="weak" className="flex-1" accessibilityRole="button" onPress={() => setSheet("edit")} />
            <Button text="삭제" variant="weakDark" className="flex-1" accessibilityRole="button" onPress={() => setConfirmDelete(true)} />
          </View>
        </View>
      </View>
      <ConfirmDialog visible={confirmDelete} title={dateLabel} content="이 기록을 삭제할까요?" confirmText="삭제하기" onCancel={() => setConfirmDelete(false)} onConfirm={() => {
        deleteRecord(selected.id);
        const remaining = sorted.filter(record => record.id !== selected.id);
        setSelectedDate(remaining.at(-1)?.date ?? localDateKey(today));
        closeSheet();
      }} />
    </Modal>}
    {(sheet === "add" || sheet === "edit") && <WeightRecordEditor record={sheet === "edit" ? selected : null} initialValues={sorted.at(-1)} today={today} initialDraft={initialDraft} initialFocus={initialFocus} onClose={closeSheet} onSave={draft => {
      const result = saveRecord(draft, sheet === "edit" ? selected?.id : null);
      if (Object.keys(result.errors).length) return result.errors;
      setSelectedDate(result.record.date);
      closeSheet();
      return {};
    }} />}
  </View>;
}
