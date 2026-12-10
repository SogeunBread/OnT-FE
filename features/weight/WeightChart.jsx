import { area, line } from "d3-shape";
import { format, parseISO } from "date-fns";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Svg, { Circle, Defs, LinearGradient, Line, Path, Stop, Text as SvgText } from "react-native-svg";
import { colors } from "@/tailwind.config";
import { getChartDomain, sortWeightRecords } from "./state";

const TOP = 8;
const BOTTOM = 352;
const HEIGHT = 376;

// Data-generated paths, rather than the static example graph exported by Figma.
export default function WeightChart({ records, metric, unit, selectedDate, onSelect, overview, onOverviewChange, showPoints = true }) {
  const [width, setWidth] = useState(358);
  const scroll = useRef(null);
  const root = useRef(null);
  const chartId = `weight-${useId().replace(/:/g, "")}`;
  const sorted = useMemo(() => sortWeightRecords(records), [records]);
  const plotWidth = Math.max(100, width - 40);
  const spacing = (plotWidth - 24) / 7;
  const contentWidth = overview ? plotWidth : Math.max(plotWidth, 28 + (sorted.length - 1) * spacing);
  const x = index => 14 + index * (overview && sorted.length > 1 ? (plotWidth - 28) / (sorted.length - 1) : spacing);
  const domain = getChartDomain(sorted, metric);
  const y = value => BOTTOM - (value - domain.min) / (domain.max - domain.min) * (BOTTOM - TOP);
  const points = sorted.map((record, index) => ({ record, x: x(index), y: Number.isFinite(record[metric]) ? y(record[metric]) : null }));
  const available = points.filter(point => point.y !== null);
  // Missing measurements keep their date slots. Interior gaps connect without a dot;
  // a trailing gap continues horizontally, as annotated in Figma 1036:9977.
  const pathPoints = [...available];
  if (available.length && points.at(-1)?.y === null) pathPoints.push({ x: points.at(-1).x, y: available.at(-1).y });
  const stroke = line().x(point => point.x).y(point => point.y)(pathPoints);
  const fill = area().x(point => point.x).y0(BOTTOM).y1(point => point.y)(pathPoints);
  const empty = available.length === 0;
  const selectedIndex = sorted.findIndex(record => record.date === selectedDate);

  useEffect(() => {
    if (!overview && selectedIndex >= 0) {
      scroll.current?.scrollTo({ x: Math.max(0, selectedIndex >= sorted.length - 8 ? contentWidth - plotWidth : x(selectedIndex) - plotWidth / 2), animated: false });
    }
  // A point selection must not move the user's current scroll window.
  }, [overview, width, sorted.length]);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const element = root.current;
    const wheel = event => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      onOverviewChange(event.deltaY > 0);
    };
    const keydown = event => {
      if (["-", "+", "="].includes(event.key)) { event.preventDefault(); onOverviewChange(event.key === "-"); }
    };
    element?.addEventListener?.("wheel", wheel, { passive: false });
    element?.addEventListener?.("keydown", keydown);
    return () => { element?.removeEventListener?.("wheel", wheel); element?.removeEventListener?.("keydown", keydown); };
  }, [onOverviewChange]);

  const pinch = Gesture.Pinch().runOnJS(true).onEnd(event => {
    if (event.scale < 0.9) onOverviewChange(true);
    else if (event.scale > 1.1) onOverviewChange(false);
  });

  return (
    <GestureDetector gesture={pinch}>
      <View ref={root} className="relative" style={{ height: HEIGHT }} onLayout={event => setWidth(event.nativeEvent.layout.width)}
        accessible={false} tabIndex={Platform.OS === "web" ? 0 : undefined}
        accessibilityLabel={`${metric === "weight" ? "체중" : metric === "bodyFat" ? "체지방률" : "골격근량"} 그래프`}
        accessibilityHint="좌우로 스크롤하여 기록을 확인하고 두 손가락으로 확대하거나 축소하세요. 웹에서는 Control 키와 휠 또는 +, - 키를 사용하세요."
        accessibilityActions={[{ name: "increment", label: "그래프 확대" }, { name: "decrement", label: "그래프 축소" }]}
        onAccessibilityAction={event => onOverviewChange(event.nativeEvent.actionName === "decrement")}
      >
        <Svg width={width} height={HEIGHT} style={{ position: "absolute" }} pointerEvents="none">
          {domain.ticks.map((tick, index) => <Line key={index} x1={0} x2={empty ? width : plotWidth} y1={TOP + index * 86} y2={TOP + index * 86} stroke={colors.grayscale.G100} strokeWidth={1} />)}
          {!empty && domain.ticks.slice(0, 4).map((tick, index) => <SvgText key={tick} x={plotWidth + 8} y={TOP + index * 86 + 4} fontFamily="Pretendard" fontSize={10} fill={colors.grayscale.G600}>{tick.toFixed(1)}{unit}</SvgText>)}
        </Svg>
        <ScrollView ref={scroll} horizontal scrollEnabled={!overview} nestedScrollEnabled showsHorizontalScrollIndicator={false}
          style={{ width: plotWidth, height: HEIGHT, flexGrow: 0 }} contentContainerStyle={{ width: contentWidth, height: HEIGHT }}>
          <View style={{ width: contentWidth, height: HEIGHT }}>
            <Svg width={contentWidth} height={HEIGHT} pointerEvents="none" style={{ position: "absolute" }}>
              <Defs><LinearGradient id={chartId} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={colors.secondary.blue} stopOpacity={0.3} /><Stop offset="1" stopColor={colors.secondary.blue} stopOpacity={0} /></LinearGradient></Defs>
              {!empty && points.map((point, index) => <Line key={point.record.id} x1={point.x} x2={point.x} y1={TOP} y2={BOTTOM} stroke={point.record.date === selectedDate ? colors.secondary.blue : colors.grayscale.G100} strokeWidth={point.record.date === selectedDate ? 0.8 : 1} strokeDasharray={point.record.date === selectedDate ? undefined : "4 4"} />)}
              {fill && pathPoints.length > 1 && <Path d={fill} fill={`url(#${chartId})`} />}
              {stroke && <Path d={stroke} fill="none" stroke={colors.secondary.blue} strokeWidth={1} />}
              {showPoints && (!overview || (plotWidth - 28) / Math.max(1, sorted.length - 1) >= 8) && available.map(point => <Circle key={point.record.id} cx={point.x} cy={point.y} r={2.5} fill={colors.secondary.blue} />)}
              {!empty && points.map((point, index) => (!overview || index === 0 || index === points.length - 1) && <SvgText key={point.record.id} x={point.x} y={368} textAnchor="middle" fontFamily="Pretendard" fontSize={10} fill={colors.grayscale.G600}>{format(parseISO(point.record.date), "M/d")}</SvgText>)}
            </Svg>
            {!empty && points.map((point, index) => <Pressable key={point.record.id} accessibilityRole="button" accessibilityLabel={`${format(parseISO(point.record.date), "yyyy년 M월 d일")} ${point.record[metric] == null ? "기록 없음" : `${point.record[metric]}${unit}`}`}
              accessibilityState={{ selected: point.record.date === selectedDate }} onPress={() => onSelect(point.record.date)}
              style={{ position: "absolute", left: Math.max(0, point.x - (overview ? Math.max(4, (plotWidth - 28) / Math.max(1, points.length - 1)) : spacing) / 2), top: 0, height: HEIGHT, width: overview ? Math.max(4, (plotWidth - 28) / Math.max(1, points.length - 1)) : spacing }} />)}
          </View>
        </ScrollView>
        {empty && <View pointerEvents="none" className="absolute inset-0 items-center justify-center"><Text className="bg-white px-2 text-12 font-pretendard-semibold text-grayscale-G400">등록된 {metric === "weight" ? "체중" : metric === "bodyFat" ? "체지방률" : "골격근량"} 기록이 없어요.</Text></View>}
      </View>
    </GestureDetector>
  );
}
