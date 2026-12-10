import { Text, View } from "react-native";
import { WEIGHT_METRICS } from "@/constants/weightRecords";

export default function WeightSummary({ record }) {
  return <View className="h-[72px] flex-row items-center rounded-xl bg-grayscale-G100/50">
    {WEIGHT_METRICS.map(({ key, label, unit }, index) => <View key={key} className={`h-12 min-w-0 flex-1 justify-center px-3 ${index < 2 ? "border-r border-grayscale-G100" : ""}`}>
      <Text className="text-12 font-pretendard-regular text-grayscale-G400">{label}</Text>
      <Text className="text-16 font-pretendard-semibold text-text">{Number.isFinite(record?.[key]) ? `${record[key].toFixed(1)}${unit}` : "-"}</Text>
    </View>)}
  </View>;
}
