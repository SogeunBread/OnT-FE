import ConfirmCheck from "@/assets/figma/pt-confirm-check.svg";
import Button from "@/components/button";
import ButtonSmall from "@/components/button/ButtonSmall";
import Calendar from "@/components/calendar";
import ExerciseRecordCard from "@/components/exercise/ExerciseRecordCard";
import ExerciseRecordList from "@/components/exercise/ExerciseRecordList";
import ExerciseSelection from "@/components/exercise/ExerciseSelection";
import CustomExerciseSheet from "@/components/exercise/CustomExerciseSheet";
import Sheet from "@/components/exercise/Sheet";
import { cloneExerciseRecords, createExerciseRecord } from "@/components/exercise/exerciseModel";
import HeaderDetail from "@/components/header_detail";
import ConfirmDialog from "@/components/modal/ConfirmDialog";
import { createEmptyTrainerJournal, TRAINER_JOURNAL_DATE } from "@/constants/trainerManageJournal";
import { addDays, format, parseISO } from "date-fns";
import { ko } from "date-fns/locale";
import { useEffect, useMemo, useRef, useState } from "react";
import { BackHandler, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTrainerJournal } from "./JournalProvider";
import PTEditor from "./PTEditor";
import { canConfirmSession, isMutuallyConfirmed, sessionHasEnded, validateSession } from "./state";

function PTCard({ session, onPress, onConfirm, now }) {
  const ended = sessionHasEnded(session, now);
  return <View className="gap-3 rounded-lg bg-white p-3 shadow-[0px_0px_2px_0px_rgba(0,0,0,0.1)]">
    <ExerciseRecordCard type="pt" title={session.trainerName} time={`${session.startTime}-${session.endTime}`} location={session.location}
      exerciseCount={session.records.length} sessionLabel={`${session.sessionNumber} / ${session.totalSessions}회차`} onPress={onPress} className="p-0 shadow-none" />
    {ended && <View className="gap-3 border-t border-grayscale-G100 pt-3">
      <View className="gap-1">{[["회원", session.memberConfirmed], ["나", session.trainerConfirmed]].map(([label, checked]) => <View key={label} className="flex-row items-center justify-between">
        <Text className="text-14 font-pretendard-semibold text-text">{label}</Text>
        <View className="flex-row items-center gap-1">{checked && <ConfirmCheck />}<Text className={`text-12 ${checked ? "font-pretendard-semibold text-text" : "font-pretendard-regular text-grayscale-G400"}`}>{checked ? "확인 완료" : "확인 전"}</Text></View>
      </View>)}</View>
      <Button text="PT 확인 완료" variant="weakDark" accessibilityRole="button" disabled={!canConfirmSession(session, now)} onPress={onConfirm} />
    </View>}
  </View>;
}

export default function TrainerJournalScreen({ room, onBack, initialScenario = "journal" }) {
  const { members, send, now: suppliedNow } = useTrainerJournal();
  const memberId = room?.id ?? "member-jongbeom";
  const emptyMember = useMemo(() => createEmptyTrainerJournal(), []);
  const member = members[memberId] ?? emptyMember;
  const [selectedDate, setSelectedDate] = useState(TRAINER_JOURNAL_DATE);
  const [phase, setPhase] = useState(initialScenario.startsWith("pt-editor") ? "editor" : "journal");
  const [detail, setDetail] = useState(initialScenario === "journal-detail" ? { type: "journal", id: "trainer-member-journal" } : ["pt-detail", "pt-locked"].includes(initialScenario) ? { type: "pt", id: "trainer-pt-demo" } : null);
  const [confirm, setConfirm] = useState(initialScenario === "pt-confirm" ? "trainer-pt-demo" : null);
  const [cancelSession, setCancelSession] = useState(null);
  const [discard, setDiscard] = useState(false);
  const [error, setError] = useState("");
  const [custom, setCustom] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [clock, setClock] = useState(() => new Date());
  const saving = useRef(false);
  const insets = useSafeAreaInsets();
  const newDraft = (date = format(addDays(parseISO(selectedDate), 1), "yyyy-MM-dd")) => ({
    date, startTime: "12:00", endTime: "13:00", sessionNumber: Math.max(4, ...member.sessions.map(item => item.sessionNumber + 1)),
    totalSessions: room?.member?.totalPT ?? 10, trainerName: "홍길동 트레이너님", location: "다짐 헬스장", memo: "", records: [],
    memberConfirmed: false, trainerConfirmed: false,
  });
  const [draft, setDraft] = useState(() => {
    const value = newDraft();
    if (initialScenario === "pt-editor-filled") value.records = member.exercises.slice(0, 3).map(exercise => ({ ...createExerciseRecord(exercise), sets: [] }));
    return value;
  });
  const now = suppliedNow ?? clock;
  useEffect(() => {
    if (suppliedNow) return undefined;
    const timer = setInterval(() => setClock(new Date()), 30000);
    return () => clearInterval(timer);
  }, [suppliedNow]);
  const back = () => {
    if (phase === "selection") setPhase("editor");
    else if (phase === "editor") setDiscard(true);
    else onBack?.();
  };
  useEffect(() => {
    const handler = BackHandler.addEventListener("hardwareBackPress", () => {
      if (phase === "journal") return false;
      back();
      return true;
    });
    return () => handler.remove();
  }, [phase]);
  const save = () => {
    if (saving.current) return;
    const validation = validateSession(draft);
    if (validation) { setError(validation); return; }
    saving.current = true;
    const success = send(memberId, { type: "save", id: draft.id, savedId: `trainer-pt-${Date.now()}`, draft });
    if (!success) { saving.current = false; setError("이 PT 일정은 수정할 수 없어요."); return; }
    setSelectedDate(draft.date);
    setPhase("journal");
    setError("");
  };
  const selected = detail?.type === "pt" ? member.sessions.find(item => item.id === detail.id) : member.journals.find(item => item.id === detail?.id);
  const editSelected = selected && detail?.type === "pt" && !isMutuallyConfirmed(selected);
  const confirmation = member.sessions.find(item => item.id === confirm);
  const sessions = member.sessions.filter(item => item.date === selectedDate);
  const journals = member.journals.filter(item => item.date === selectedDate);
  const events = [...member.journals.map(item => ({ date: item.date, type: "journal" })), ...member.sessions.map(item => ({ date: item.date, type: "pt" }))];

  return <View className="flex-1 bg-white">
    <HeaderDetail title={phase === "selection" ? "운동 추가" : phase === "editor" ? draft.id ? "PT 일정 수정하기" : "PT 일정 등록하기" : `${room?.memberName ?? "이종범"}님의 운동일지`} subtitle="" actionType="none" onPressBack={back} />
    {phase === "selection" ? <ExerciseSelection exercises={member.exercises} selectedIds={selectedIds} onSelectionChange={setSelectedIds}
      onCreateExercise={() => setCustom(true)} onConfirm={items => {
        setDraft({ ...draft, records: [...draft.records, ...items.map(createExerciseRecord)] }); setSelectedIds([]); setPhase("editor");
      }} /> : phase === "editor" ? <PTEditor draft={draft} onChange={value => { setDraft(value); setError(""); }} onSave={save}
      onAddExercise={() => { setSelectedIds([]); setPhase("selection"); }} error={error} /> : <>
      <View className="border-b border-grayscale-G100"><Calendar mode="week" compact compactLayout="exercise" selectedTone="primary"
        selectedDate={parseISO(selectedDate)} onDateSelect={value => setSelectedDate(format(value, "yyyy-MM-dd"))} events={events}
        eventDotClasses={{ journal: "bg-primary-main", pt: "bg-secondary-blue" }} /></View>
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingTop: 12, gap: 12, paddingBottom: Math.max(insets.bottom, 16) }}>
        <View className="flex-row items-center justify-between"><Text className="text-16 font-pretendard-semibold text-text">{format(parseISO(selectedDate), "yyyy년 M월 d일")}</Text>
          <ButtonSmall text="PT 일정 추가" accessibilityRole="button" onPress={() => { saving.current = false; setDraft(newDraft()); setError(""); setPhase("editor"); }} /></View>
        {journals.map(journal => <ExerciseRecordCard key={journal.id} title={journal.title} time={`${journal.startTime}-${journal.endTime}`}
          exerciseCount={journal.records.length} onPress={() => setDetail({ type: "journal", id: journal.id })} />)}
        {sessions.map(session => <PTCard key={session.id} session={session} now={now} onPress={() => setDetail({ type: "pt", id: session.id })} onConfirm={() => setConfirm(session.id)} />)}
        {!sessions.length && !journals.length && <Text className="py-8 text-center text-14 font-pretendard-regular text-grayscale-G500">등록된 운동 기록이 없어요.</Text>}
      </ScrollView>
    </>}
    <Sheet visible={!!selected} onClose={() => setDetail(null)} initialHeight={detail?.type === "pt" ? isMutuallyConfirmed(selected) ? 471 : 535 : 418} accessibilityLabel={detail?.type === "pt" ? "PT 일정 상세" : "회원 운동 기록 상세"}
      header={selected && <View className="gap-1"><Text className="text-12 font-pretendard-regular text-grayscale-G700">{format(parseISO(selected.date), "yyyy년 M월 d일 (EEE)", { locale: ko })} {selected.startTime}-{selected.endTime}</Text>
        <View className="flex-row flex-wrap items-center justify-between gap-2"><Text className="shrink text-18 font-pretendard-bold text-text">{detail.type === "pt" ? selected.trainerName : selected.title}</Text>
          {detail.type === "pt" && <Text className="text-14 font-pretendard-semibold text-secondary-blue">{selected.sessionNumber} / {selected.totalSessions}회차</Text>}</View></View>}
      footer={editSelected && <View className="flex-row gap-3">
        {!sessionHasEnded(selected, now) && <Button text="수정" className="flex-1" accessibilityRole="button" onPress={() => { saving.current = false; setDraft({ ...selected, records: cloneExerciseRecords(selected.records) }); setDetail(null); setPhase("editor"); }} />}
        <Button text="수업 취소" variant="weakDark" className="flex-1" accessibilityRole="button" onPress={() => setCancelSession(selected.id)} />
      </View>}>
      {selected && <><ExerciseRecordList records={detail?.type === "pt" ? selected.records.map(record => ({ ...record, metrics: [], sets: [], duration: undefined })) : selected.records} />
        {detail?.type === "pt" && <View className="gap-2 border-t border-grayscale-G100 pt-4"><Text className="text-14 font-pretendard-semibold text-text">메모</Text>
          <Text className={`text-14 font-pretendard-regular ${selected.memo ? "text-text" : "text-grayscale-G400"}`}>{selected.memo || "아직 작성된 메모가 없습니다."}</Text></View>}</>}
    </Sheet>
    <ConfirmDialog visible={!!confirmation} title={`${confirmation?.sessionNumber}회차 PT 진행 완료`} content={`${room?.memberName ?? "이종범"} 회원과 ${confirmation?.sessionNumber}번째 PT를 완료하셨나요?`}
      confirmText="네" onCancel={() => setConfirm(null)} onConfirm={() => { send(memberId, { type: "confirm", id: confirm }); setConfirm(null); }} />
    <ConfirmDialog visible={!!cancelSession} title="PT 수업 취소" content="이 PT 일정을 취소할까요?" confirmText="취소하기" onCancel={() => setCancelSession(null)}
      onConfirm={() => { send(memberId, { type: "delete", id: cancelSession }); setCancelSession(null); setDetail(null); }} />
    <ConfirmDialog visible={discard} title="작성을 그만둘까요?" content="작성 중인 내용은 저장되지 않아요." confirmText="나가기" onCancel={() => setDiscard(false)} onConfirm={() => { setDiscard(false); setPhase("journal"); }} />
    <CustomExerciseSheet visible={custom} onClose={() => setCustom(false)} onSubmit={exercise => {
      const value = { ...exercise, id: `trainer-custom-${Date.now()}` };
      send(memberId, { type: "exercise", exercise: value }); setSelectedIds([...selectedIds, value.id]); setCustom(false);
    }} />
  </View>;
}
