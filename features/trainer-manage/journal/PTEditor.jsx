import Button from "@/components/button";
import Delete from "@/assets/figma/delete.svg";
import ButtonSmall from "@/components/button/ButtonSmall";
import Field from "@/components/field";
import FieldLong from "@/components/field-long";
import WorkoutCard from "@/components/workout_card";
import { isTimeOnly, metricInfo } from "@/components/exercise/exerciseModel";
import DateTimePicker, { PickerField } from "@/features/exercise/DateTimePicker";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { validateSession } from "./state";

function Label({ children, required = false }) {
  return <Text className="text-14 font-pretendard-semibold text-text">{children}{required && <Text className="text-primary-main"> *</Text>}</Text>;
}

export default function PTEditor({ draft, onChange, onSave, onAddExercise, error }) {
  const [picker, setPicker] = useState(null);
  const insets = useSafeAreaInsets();
  const patch = values => onChange({ ...draft, ...values });
  const updateRecord = (id, values) => patch({ records: draft.records.map(record => record.id === id ? { ...record, ...values } : record) });
  const validation = validateSession(draft);
  return <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
    <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16 }}>
      <View className="gap-2"><Label required>회차</Label><Field className="w-full" accessibilityLabel="PT 회차" value={`${draft.sessionNumber}회차`} disabled /></View>
      <View className="gap-2"><Label required>날짜</Label><PickerField label="PT 날짜 선택" value={draft.date} onPress={() => setPicker("date")} /></View>
      <View className="gap-2"><Label required>PT 시간</Label><View className="flex-row items-center gap-2">
        <PickerField label="PT 시작 시간" value={draft.startTime} onPress={() => setPicker("startTime")} />
        <Text className="text-14 text-grayscale-G600">~</Text>
        <PickerField label="PT 종료 시간" value={draft.endTime} onPress={() => setPicker("endTime")} />
      </View></View>
      <View className="flex-row items-center justify-between"><Label>운동 목록</Label><ButtonSmall text="운동 추가" accessibilityRole="button" onPress={onAddExercise} /></View>
      {draft.records.map((record, index) => !isTimeOnly(record) && record.sets.length === 0 ? <View key={record.id} className="gap-3 rounded-md bg-grayscale-G100/30 p-3">
        <View className="flex-row items-center justify-between border-b border-grayscale-G200 pb-2">
          <View className="min-w-0 flex-1 flex-row items-center gap-2"><Text className="text-18 font-pretendard-bold text-primary-main">{index + 1}</Text><Text className="shrink text-16 font-pretendard-medium text-text">{record.name}</Text></View>
          <Pressable accessibilityRole="button" accessibilityLabel={`${record.name} 삭제`} hitSlop={8} onPress={() => patch({ records: draft.records.filter(item => item.id !== record.id) })}><Delete /></Pressable>
        </View>
        <View className="flex-row gap-3"><Button text="세트 삭제" variant="weakDark" className="flex-1" disabled accessibilityRole="button" /><Button text="세트 추가" className="flex-1" accessibilityRole="button"
          onPress={() => updateRecord(record.id, { sets: [Object.fromEntries(record.metrics.map(id => [id, "0"]))] })} /></View>
      </View> : <WorkoutCard key={record.id} title={record.name} order={index + 1}
        variant={isTimeOnly(record) ? "no-type" : ["type-one", "type-two", "type-three"][Math.max(0, record.metrics.length - 1)]}
        className="w-full" columns={record.metrics.map(id => metricInfo(id)?.inputLabel ?? id)}
        sets={record.sets.map(set => record.metrics.map(id => set[id] ?? "0"))} duration={record.duration ?? "00:00:00"}
        onDelete={() => patch({ records: draft.records.filter(item => item.id !== record.id) })}
        onDurationChange={duration => updateRecord(record.id, { duration })}
        onSetsChange={rows => updateRecord(record.id, { sets: rows.map((row, i) => Object.fromEntries(record.metrics.map((id, j) => {
          const value = row[j] ?? "0";
          return [id, (id === "weight" ? /^\d*(?:\.\d*)?$/ : /^\d*$/).test(value) ? value : record.sets[i]?.[id] ?? "0"];
        }))) })} />)}
      {draft.records.length > 0 && <View className="gap-2"><Label>메모</Label><FieldLong className="w-full" accessibilityLabel="PT 메모" maxLength={200}
        placeholder="오늘 운동에 대한 전반적인 느낌, 컨디션 등을 기록" value={draft.memo} onChangeText={memo => patch({ memo })} /></View>}
      {!!(error || validation) && <Text accessibilityLiveRegion="polite" className="text-12 font-pretendard-regular text-primary-500">{error || validation}</Text>}
    </ScrollView>
    <View className="border-t border-grayscale-G100 px-4 pt-2.5" style={{ paddingBottom: Math.max(insets.bottom, 34) + 10 }}>
      <Button text={draft.id ? "PT 일정 수정" : "PT 일정 등록"} variant="fill" accessibilityRole="button" disabled={!!validation} onPress={onSave} />
    </View>
    <DateTimePicker picker={picker} date={draft.date} startTime={draft.startTime} endTime={draft.endTime}
      onClose={() => setPicker(null)} onChange={values => { patch(values); setPicker(null); }} />
  </KeyboardAvoidingView>;
}
