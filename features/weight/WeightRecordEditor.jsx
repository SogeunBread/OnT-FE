import Button from "@/components/button";
import Field from "@/components/field";
import MealDateTimeField from "@/components/meal-record/MealDateTimeField";
import { format, isValid, parseISO } from "date-fns";
import { useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { localDateKey, validateWeightDraft } from "./state";

const METRIC_FIELDS = [
  { key: "weight", label: "체중", unit: "kg", placeholder: "예: 51.0", required: true },
  { key: "bodyFat", label: "체지방률", unit: "%", placeholder: "예: 23.0" },
  { key: "skeletalMuscle", label: "골격근량", unit: "kg", placeholder: "예: 21.5" },
];

function FieldTitle({ label, required = false, unit }) {
  return (
    <View className="w-full flex-row items-center justify-between">
      <View className="flex-row items-center gap-0.5">
        <Text className="text-14 font-pretendard-semibold text-text">{label}</Text>
        {required && <Text className="text-14 font-pretendard-semibold text-primary-main">*</Text>}
      </View>
      {unit && <Text className="text-12 font-pretendard-regular text-text">{`(단위: ${unit})`}</Text>}
    </View>
  );
}

function FieldError({ message }) {
  return message ? (
    <Text accessibilityLiveRegion="polite" className="text-12 font-pretendard-regular text-primary-main">
      {message}
    </Text>
  ) : null;
}

// Figma weight-record sheet. Data is supplied by its parent; this form makes no server requests.
export default function WeightRecordEditor({
  record = null,
  initialValues = null,
  initialDraft,
  initialFocus,
  today = new Date(),
  onClose,
  onSave,
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const scrollRef = useRef(null);
  const inputRefs = useRef({});
  const [draft, setDraft] = useState(() => {
    const values = record ?? initialValues ?? {};
    return {
      date: record?.date ?? localDateKey(today),
      ...Object.fromEntries(METRIC_FIELDS.map(({ key }) => [key, values[key] == null ? "" : String(values[key])])),
      ...initialDraft,
    };
  });
  const [errors, setErrors] = useState({});
  const validationErrors = validateWeightDraft(draft, localDateKey(today));
  const canSubmit = Object.keys(validationErrors).length === 0;
  const parsedDate = parseISO(draft.date);

  const close = () => {
    Keyboard.dismiss();
    onClose?.();
  };
  const change = (key, value) => {
    setDraft(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: undefined }));
  };
  const save = () => {
    const nextErrors = validateWeightDraft(draft, localDateKey(today));
    if (Object.keys(nextErrors).length) return setErrors(nextErrors);
    Keyboard.dismiss();
    // The parent applies the record and closes the sheet after a successful save.
    const result = onSave?.(draft);
    if (result && Object.keys(result).length) setErrors(result);
  };

  return (
    <Modal transparent animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={close}
      onShow={() => { if (initialFocus) requestAnimationFrame(() => inputRefs.current[initialFocus]?.focus()); }}>
      <View className="flex-1">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="체중 기록 닫기"
          className="absolute inset-0 bg-text/20"
          onPress={close}
        />
        <KeyboardAvoidingView
          pointerEvents="box-none"
          className="flex-1 justify-end"
          behavior={Platform.OS === "ios" ? "padding" : Platform.OS === "android" ? "height" : undefined}
        >
          <View
            accessibilityViewIsModal
            accessibilityLabel="체중 기록"
            onAccessibilityEscape={close}
            className="w-full overflow-hidden rounded-t-[20px] bg-white pt-3"
            style={{ maxHeight: height - insets.top - 16, flexShrink: 1 }}
          >
            <View className="mx-auto h-1 w-[60px] rounded-sm bg-grayscale-G100" />
            <Text accessibilityRole="header" className="px-4 py-5 text-16 font-pretendard-semibold text-text">
              체중 기록
            </Text>
            <ScrollView
              ref={scrollRef}
              style={{ flexGrow: 0, flexShrink: 1 }}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View className="gap-2">
                <FieldTitle label="날짜" required />
                <MealDateTimeField
                  label="날짜"
                  mode="date"
                  value={isValid(parsedDate) ? parsedDate : today}
                  maximumDate={today}
                  onChange={date => change("date", format(date, "yyyy-MM-dd"))}
                />
                <FieldError message={errors.date} />
              </View>
              {METRIC_FIELDS.map(({ key, label, unit, placeholder, required }, index) => (
                <View key={key} className="gap-2">
                  <FieldTitle label={label} required={required} unit={unit} />
                  <Field
                    className="w-full"
                    accessibilityLabel={`${label}${required ? " 필수" : ""}, ${unit}`}
                    value={draft[key]}
                    onChangeText={value => change(key, value)}
                    onBlur={() => setErrors(current => ({
                      ...current,
                      [key]: validateWeightDraft(draft, localDateKey(today))[key],
                    }))}
                    placeholder={placeholder}
                    keyboardType="decimal-pad"
                    inputMode="decimal"
                    inputRef={input => { inputRefs.current[key] = input; }}
                    autoFocus={initialFocus === key}
                    autoCorrect={false}
                    returnKeyType="done"
                    onSubmitEditing={Keyboard.dismiss}
                    onFocus={() => {
                      scrollRef.current?.scrollTo({ y: Math.max(0, index * 89), animated: true });
                    }}
                  />
                  <FieldError message={errors[key]} />
                </View>
              ))}
              <FieldError message={errors.form} />
            </ScrollView>
            <View className="mt-3 px-4 py-2.5" style={{ paddingBottom: Math.max(insets.bottom, 34) + 10 }}>
              <Button
                text="등록"
                variant="fill"
                disabled={!canSubmit}
                accessibilityRole="button"
                accessibilityLabel="체중 기록 등록"
                accessibilityState={{ disabled: !canSubmit }}
                onPress={save}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
