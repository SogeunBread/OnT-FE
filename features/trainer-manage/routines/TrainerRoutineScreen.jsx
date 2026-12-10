import Right from "@/assets/figma/right.svg";
import Button from "@/components/button";
import Field from "@/components/field";
import HeaderDetail from "@/components/header_detail";
import Routine from "@/components/routine";
import CustomExerciseSheet from "@/components/exercise/CustomExerciseSheet";
import ExerciseEditor from "@/components/exercise/ExerciseEditor";
import ExerciseRecordList from "@/components/exercise/ExerciseRecordList";
import ExerciseSelection from "@/components/exercise/ExerciseSelection";
import Sheet from "@/components/exercise/Sheet";
import ConfirmDialog from "@/components/modal/ConfirmDialog";
import { cloneExerciseRecords, createExerciseRecord } from "@/components/exercise/exerciseModel";
import { createTrainerRoutineMember, trainerManageExercises, trainerRoutineTemplates } from "@/constants/trainerManageRoutines";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTrainerRoutines } from "./RoutineProvider";
import { distributeTrainerRoutine, routineCount, updateTrainerRoutine, validateTrainerRoutine } from "./state";

function Footer({ children }) {
  const insets = useSafeAreaInsets();
  return <View className="border-t border-grayscale-G100 bg-white px-4 pt-2.5" style={{ paddingBottom: Math.max(insets.bottom, 34) + 10 }}>{children}</View>;
}

function RoutineHeading({ routine }) {
  return <View className="flex-row items-center justify-between gap-3">
    <View className="min-w-0 flex-1 flex-row items-center gap-2">
      <Text className="shrink text-16 font-pretendard-semibold text-text">{routine?.title}</Text>
      <View className="rounded-md bg-secondary-blue/10 px-2 py-0.5"><Text className="text-12 font-pretendard-semibold text-secondary-blue">트레이너 지정</Text></View>
    </View>
    <Text className="text-14 font-pretendard-regular text-grayscale-G600">{routine?.records.length}개의 운동</Text>
  </View>;
}

export default function TrainerRoutineScreen({ room, onBack, initialScenario, onDistributed, onUpdated }) {
  const { members, distribute, remove, update } = useTrainerRoutines();
  const submitted = useRef(false);
  const [editingId, setEditingId] = useState(null);
  const [previewMember, setPreviewMember] = useState(() => createTrainerRoutineMember(initialScenario));
  const member = initialScenario ? previewMember : members[room?.id] ?? { routines: [], memberRoutineCount: 0 };
  const [phase, setPhase] = useState(() => initialScenario === "templates" ? "templates" : ["template-editor", "blank-editor"].includes(initialScenario) ? "editor" : "list");
  const [fromTemplate, setFromTemplate] = useState(initialScenario === "template-editor");
  const [draft, setDraft] = useState(() => initialScenario === "template-editor" ? {
    title: "상체B", records: [createExerciseRecord(trainerManageExercises[0]), createExerciseRecord(trainerManageExercises[2])],
  } : { title: "", records: [] });
  const [catalogue, setCatalogue] = useState(trainerManageExercises);
  const [selectedIds, setSelectedIds] = useState([]);
  const [creating, setCreating] = useState(false);
  const [detail, setDetail] = useState(() => initialScenario === "detail" ? previewMember.routines.at(-1) : null);
  const [menu, setMenu] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  const count = routineCount(member);
  const validation = validateTrainerRoutine(draft);
  const back = useCallback(() => {
    if (creating) setCreating(false);
    else if (detail) setDetail(null);
    else if (menu) setMenu(null);
    else if (phase === "selection") setPhase("editor");
    else if (phase === "editor") setPhase(editingId ? "list" : "templates");
    else if (phase === "templates") setPhase("list");
    else onBack?.();
  }, [creating, detail, menu, phase, editingId, onBack]);
  useFocusEffect(useCallback(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => { back(); return true; });
    return () => subscription.remove();
  }, [back]));

  const editTemplate = template => {
    submitted.current = false;
    setEditingId(null);
    setDraft({ title: template.title, records: cloneExerciseRecords(template.records) });
    setFromTemplate(true);
    setError("");
    setPhase("editor");
  };
  const submit = () => {
    if (submitted.current || validation || (!editingId && count >= 5) || !room) return;
    submitted.current = true;
    const result = editingId
      ? initialScenario ? updateTrainerRoutine(previewMember, draft, editingId) : update(room.id, draft, editingId)
      : initialScenario ? distributeTrainerRoutine(previewMember, draft, `preview-routine-${Date.now()}`) : distribute(room.id, draft);
    if (!result.ok) { submitted.current = false; setError(result.message); return; }
    if (initialScenario) setPreviewMember(result.member);
    if (editingId) onUpdated?.(result.routine, room);
    else onDistributed?.(result.routine, room);
    setError("");
    setPhase("list");
  };
  const deleteRoutine = () => {
    if (!deleting?.trainer) return;
    if (initialScenario) setPreviewMember(previous => ({ ...previous, routines: previous.routines.filter(item => item.id !== deleting.id) }));
    else remove(room.id, deleting.id);
    setDeleting(null);
    setMenu(null);
  };
  const title = phase === "list" ? `${room?.memberName ?? "회원"}님의 루틴함` : phase === "selection" ? "운동 추가" : phase === "editor" && editingId ? "루틴 수정" : phase === "editor" && !fromTemplate ? "루틴 등록" : "루틴 배포하기";

  return <KeyboardAvoidingView className="flex-1 bg-white" behavior={Platform.OS === "ios" ? "padding" : undefined}>
    <HeaderDetail title={title} subtitle="" actionType="none" onPressBack={back} />
    {!room ? <View className="flex-1 items-center justify-center px-4"><Text className="text-14 text-grayscale-G500">회원 정보를 찾을 수 없어요.</Text></View> : phase === "selection" ? <>
      <View className="h-3" />
      <ExerciseSelection exercises={catalogue} selectedIds={selectedIds} onSelectionChange={setSelectedIds} onCreateExercise={() => setCreating(true)} onConfirm={exercises => {
        setDraft(previous => ({ ...previous, records: [...previous.records, ...exercises.map(createExerciseRecord)] }));
        setPhase("editor");
      }} />
    </> : phase === "editor" ? <>
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24, gap: 16 }}>
        <View className="gap-2">
          <View className="flex-row items-center justify-between">
            <Text className="text-14 font-pretendard-semibold text-text">{fromTemplate ? "제목" : "루틴 제목"}<Text className="text-primary-main"> *</Text></Text>
            <Text className="text-12 font-pretendard-regular text-grayscale-G500">{draft.title.length}/20</Text>
          </View>
          <Field value={draft.title} onChangeText={title => setDraft(previous => ({ ...previous, title }))} maxLength={20} placeholder="예: 상체A" accessibilityLabel="루틴 제목" className="w-full" />
        </View>
        <ExerciseEditor records={draft.records} onChange={records => setDraft(previous => ({ ...previous, records }))} onAddExercise={() => { setSelectedIds([]); setPhase("selection"); }} />
        {!!error && <Text accessibilityLiveRegion="polite" className="text-12 text-primary-main">{error}</Text>}
      </ScrollView>
      <Footer><Button text={editingId ? "수정하기" : fromTemplate ? "루틴 배포하기" : "루틴 추가"} variant="fill" disabled={!!validation || (!editingId && count >= 5)} accessibilityRole="button" onPress={submit} /></Footer>
    </> : phase === "templates" ? <>
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, gap: 16 }}>
        <View className="flex-row items-center gap-3 pb-1"><Text className="text-16 font-pretendard-semibold text-text">내 템플릿</Text><Text className="text-12 font-pretendard-medium text-grayscale-G400">{trainerRoutineTemplates.length}개</Text></View>
        {trainerRoutineTemplates.map(template => <Pressable key={template.id} accessibilityRole="button" accessibilityLabel={`${template.title} 템플릿 불러오기`} onPress={() => editTemplate(template)} className="min-h-[66px] flex-row items-center justify-between rounded-lg bg-white p-3 shadow-[0px_0px_2px_0px_rgba(0,0,0,0.1)]">
          <View className="gap-0.5"><Text className="text-14 font-pretendard-semibold text-text">{template.title}</Text><Text className="text-12 font-pretendard-regular text-grayscale-G500">{template.records.length}개의 운동</Text></View><Right />
        </Pressable>)}
      </ScrollView>
      <Footer><Button text="템플릿없이 배포하기" variant="fill" accessibilityRole="button" onPress={() => { submitted.current = false; setEditingId(null); setDraft({ title: "", records: [] }); setFromTemplate(false); setError(""); setPhase("editor"); }} /></Footer>
    </> : <>
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, gap: 16 }}>
        {member.routines.filter(item => item.trainer).map(routine => <Routine key={routine.id} routineName={routine.title} trainer exerciseCount={routine.records.length} onPress={() => setDetail(routine)} onPressMore={() => setMenu(routine)} />)}
        {!member.routines.some(item => item.trainer) && <Text className="py-1 text-center text-16 font-pretendard-semibold text-grayscale-G500">등록된 루틴이 없어요.</Text>}
      </ScrollView>
      <Footer><Button text={`루틴 배포하기 (${count}/5)`} disabled={count >= 5} variant="fill" accessibilityRole="button" onPress={() => setPhase("templates")} /></Footer>
    </>}
    <Sheet visible={!!detail} onClose={() => setDetail(null)} initialHeight={418} header={<RoutineHeading routine={detail} />} accessibilityLabel="루틴 조회"><ExerciseRecordList records={detail?.records ?? []} /></Sheet>
    <Sheet visible={!!menu} onClose={() => setMenu(null)} initialHeight={290} header={<Text className="text-18 font-pretendard-bold text-text">{menu?.title}</Text>} accessibilityLabel="루틴 관리">
      <Button text="루틴 조회" variant="weakDark" accessibilityRole="button" onPress={() => { setDetail(menu); setMenu(null); }} />
      <Button text="수정" variant="weakDark" accessibilityRole="button" onPress={() => {
        if (!menu?.trainer) return;
        submitted.current = false;
        setEditingId(menu.id);
        setDraft({ title: menu.title, records: cloneExerciseRecords(menu.records) });
        setFromTemplate(false);
        setMenu(null);
        setError("");
        setPhase("editor");
      }} />
      <Button text="삭제" variant="weak" accessibilityRole="button" onPress={() => { setDeleting(menu); setMenu(null); }} />
    </Sheet>
    <ConfirmDialog visible={!!deleting} title={deleting?.title} content="이 루틴을 삭제할까요?" confirmText="삭제하기" onCancel={() => setDeleting(null)} onConfirm={deleteRoutine} />
    {creating && <CustomExerciseSheet visible onClose={() => setCreating(false)} onSubmit={definition => {
      const exercise = { ...definition, id: `trainer-custom-${Date.now()}` };
      setCatalogue(previous => [...previous, exercise]);
      setSelectedIds(previous => [...previous, exercise.id]);
      setCreating(false);
    }} />}
  </KeyboardAvoidingView>;
}
