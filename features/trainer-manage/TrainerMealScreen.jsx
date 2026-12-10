import Button from "@/components/button";
import Calendar from "@/components/calendar";
import FieldLong from "@/components/field-long";
import HeaderDetail from "@/components/header_detail";
import MealCard from "@/components/meal_card";
import MealPhotoViewer from "@/components/meal-record/MealPhotoViewer";
import { MANAGE_MEAL_DATE } from "@/constants/trainerManage";
import { format, parseISO } from "date-fns";
import { useCallback, useEffect, useState } from "react";
import { BackHandler, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTrainerManage } from "./TrainerManageProvider";
import { visibleTrainerMeals } from "./state";

function MealFeedback({ room, record, onBack }) {
  const { submitFeedback, drafts } = useTrainerManage();
  const draftKey = `${room.id}:${record.id}`;
  const [feedback, setFeedback] = useState(drafts.current[draftKey] ?? "");
  const [photoIndex, setPhotoIndex] = useState(0);
  const [viewer, setViewer] = useState(false);
  const closePhoto = useCallback(() => setViewer(false), []);
  const [width, setWidth] = useState(358);
  const insets = useSafeAreaInsets();
  const done = record.feedback === "done";
  const photos = record.photos ?? [];
  return <KeyboardAvoidingView className="flex-1 bg-white" behavior={Platform.OS === "ios" ? "padding" : undefined}>
    <HeaderDetail title={record.title} subtitle={`${format(parseISO(record.date), "M월 d일")} ${record.time} 식사`} actionType="none" onPressBack={onBack} />
    <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: Math.max(insets.bottom, 34) + 12 }}>
      {photos.length > 0 && <View onLayout={event => setWidth(event.nativeEvent.layout.width)}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={event => setPhotoIndex(Math.round(event.nativeEvent.contentOffset.x / width))}>
          {photos.map((source, index) => <Pressable key={index} accessibilityRole="button" accessibilityLabel={`식사 사진 ${index + 1} 크게 보기`} onPress={() => { setPhotoIndex(index); setViewer(true); }} style={{ width, height: width }}><Image source={source} resizeMode="cover" style={{ width, height: width }} /></Pressable>)}
        </ScrollView>
        {photos.length > 1 && <View className="my-3 flex-row justify-center gap-3">{photos.map((_, index) => <View key={index} className={`h-2 w-2 rounded-full ${index === photoIndex ? "bg-grayscale-G300" : "bg-grayscale-G100"}`} />)}</View>}
      </View>}
      {!!record.mealContent && <Text className="border-b border-grayscale-G100 pb-3 text-14 font-pretendard-regular text-text">{record.mealContent}</Text>}
      <View className="mt-3 gap-2">
        <Text className="text-16 font-pretendard-semibold text-text">피드백</Text>
        {done ? <View className="flex-row items-start gap-4 rounded-lg bg-grayscale-G50 p-3">
          <View className="h-12 w-12 overflow-hidden rounded-full bg-grayscale-G100">{record.trainerProfileSource && <Image source={record.trainerProfileSource} className="h-12 w-12" />}</View>
          <View className="min-w-0 flex-1 gap-1"><View className="flex-row flex-wrap items-center gap-2"><Text className="text-14 font-pretendard-semibold text-text">{record.trainerName}</Text><Text className="text-12 font-pretendard-regular text-grayscale-G500">{record.feedbackTime}</Text></View><Text className="text-14 font-pretendard-regular text-text">{record.trainerFeedback}</Text></View>
        </View> : <>
          <FieldLong value={feedback} onChangeText={value => { setFeedback(value); drafts.current[draftKey] = value; }} placeholder="피드백은 한 번 남기면 수정할 수 없어요." accessibilityLabel="식단 피드백" className="w-full" />
          <Button text="피드백 전송" variant="fill" accessibilityRole="button" disabled={!feedback.trim()} onPress={() => submitFeedback(room.id, record.id, feedback)} />
        </>}
      </View>
    </ScrollView>
    {viewer && <MealPhotoViewer initialIndex={photoIndex} photos={photos.map((source, index) => ({ ...(typeof source === "string" ? { uri: source } : Image.resolveAssetSource?.(source) ?? source), id: `${record.id}-photo-${index}` }))} onClose={closePhoto} />}
  </KeyboardAvoidingView>;
}

export default function TrainerMealScreen({ room, onBack, initialScenario }) {
  const { mealsByMember } = useTrainerManage();
  const meals = visibleTrainerMeals(mealsByMember[room.id] ?? []);
  const [selectedDate, setSelectedDate] = useState(MANAGE_MEAL_DATE);
  const [selectedId, setSelectedId] = useState(["meal-detail", "meal-feedback"].includes(initialScenario) ? "breakfast" : null);
  const selected = meals.find(record => record.id === selectedId);
  const back = useCallback(() => selectedId ? setSelectedId(null) : onBack(), [selectedId, onBack]);
  useEffect(() => { const subscription = BackHandler.addEventListener("hardwareBackPress", () => { if (selectedId) { setSelectedId(null); return true; } return false; }); return () => subscription.remove(); }, [selectedId]);
  if (selected) return <MealFeedback key={selected.id} room={room} record={selected} onBack={back} />;
  return <View className="flex-1 bg-white">
    <HeaderDetail title={`${room.memberName}님의 식단`} subtitle="" actionType="none" onPressBack={onBack} />
    <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 34 }}>
      <Calendar selectedDate={parseISO(selectedDate)} onDateSelect={date => setSelectedDate(format(date, "yyyy-MM-dd"))} events={meals.map(record => ({ date: record.date, type: "meal" }))} />
      <View className="gap-4 px-4"><Text className="text-16 font-pretendard-semibold text-text">{format(parseISO(selectedDate), "yyyy년 M월 d일")}</Text>
        {meals.filter(record => record.date === selectedDate).map(record => <MealCard key={record.id} className="w-full" title={record.title} time={record.time} feedback={record.feedback} thumbnailSource={record.photos?.[0]} onPress={() => setSelectedId(record.id)} />)}
        {!meals.some(record => record.date === selectedDate) && <Text className="py-5 text-center text-14 font-pretendard-regular text-grayscale-G500">피드백을 요청한 식단이 없어요.</Text>}
      </View>
    </ScrollView>
  </View>;
}
