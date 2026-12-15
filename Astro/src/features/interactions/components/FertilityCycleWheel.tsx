import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path, Circle, G, Text as SvgText } from 'react-native-svg';
import { Info } from 'lucide-react-native';

interface FertilityCycleWheelProps {
  cycleLength: number;
  periodLength: number;
  fertileStartDay: number;
  fertileEndDay: number;
  lateLutealStartDay: number;
  currentCycleDay: number;
  currentPhase: string;
  phaseDisplayName: string;
  conceptionChance: string;
  conceptionChanceColor: string;
  isHindi?: boolean;
  onCenterInfoPress?: () => void;
  onDayPress?: (day: number) => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeAnnularSector(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startAngle: number,
  endAngle: number
) {
  const outerStart = polarToCartesian(cx, cy, rOuter, endAngle);
  const outerEnd = polarToCartesian(cx, cy, rOuter, startAngle);
  const innerStart = polarToCartesian(cx, cy, rInner, endAngle);
  const innerEnd = polarToCartesian(cx, cy, rInner, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    'M', outerStart.x, outerStart.y,
    'A', rOuter, rOuter, 0, largeArcFlag, 0, outerEnd.x, outerEnd.y,
    'L', innerEnd.x, innerEnd.y,
    'A', rInner, rInner, 0, largeArcFlag, 1, innerStart.x, innerStart.y,
    'Z',
  ].join(' ');
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return ['M', start.x, start.y, 'A', r, r, 0, largeArcFlag, 0, end.x, end.y].join(' ');
}

export const FertilityCycleWheel: React.FC<FertilityCycleWheelProps> = ({
  cycleLength,
  periodLength,
  fertileStartDay,
  fertileEndDay,
  lateLutealStartDay,
  currentCycleDay,
  currentPhase,
  phaseDisplayName,
  conceptionChance,
  conceptionChanceColor,
  isHindi,
  onCenterInfoPress,
  onDayPress,
}) => {
  const size = 310;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = 148;
  const rInner = 92;
  const rDay = 107;
  const rLabel = 132;
  const total = Math.max(20, cycleLength);
  const degPerDay = 360 / total;
  const gapDeg = 1.6;

  const phases = [
    {
      key: 'MENSTRUAL_PHASE',
      label: isHindi ? 'मासिक' : 'Menstrual',
      startDay: 1,
      endDay: periodLength,
      activeColor: '#D97706',
    },
    {
      key: 'FOLLICULAR_PHASE',
      label: isHindi ? 'फॉलिक्युलर' : 'Follicular',
      startDay: periodLength + 1,
      endDay: Math.max(periodLength + 1, fertileStartDay - 1),
      activeColor: '#D97706',
    },
    {
      key: 'OVULATION_PHASE',
      label: isHindi ? 'ओव्यूलेशन' : 'Ovulation',
      startDay: fertileStartDay,
      endDay: fertileEndDay,
      activeColor: '#059669',
    },
    {
      key: 'LUTEAL_PHASE',
      label: isHindi ? 'ल्यूटियल' : 'Luteal',
      startDay: fertileEndDay + 1,
      endDay: Math.max(fertileEndDay + 1, lateLutealStartDay - 1),
      activeColor: '#D97706',
    },
    {
      key: 'LATE_LUTEAL_PHASE',
      label: isHindi ? 'उत्तर ल्यूटियल' : 'Late Luteal',
      startDay: lateLutealStartDay,
      endDay: total,
      activeColor: '#B45309',
    },
  ];

  const activePhaseObj = phases.find((p) => p.key === currentPhase) || phases[0];
  const activeStartAngle = (activePhaseObj.startDay - 1) * degPerDay + gapDeg;
  const activeEndAngle = activePhaseObj.endDay * degPerDay - gapDeg;

  const phaseEmoji =
    currentPhase === 'MENSTRUAL_PHASE'
      ? '🩸'
      : currentPhase === 'FOLLICULAR_PHASE'
      ? '🌸'
      : currentPhase === 'OVULATION_PHASE'
      ? '🥚'
      : '🪷';

  return (
    <View style={styles.container}>
      <View style={{ width: size, height: size, position: 'relative', alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          {/* 5 Phase Annular Segments */}
          {phases.map((p) => {
            const startAngle = (p.startDay - 1) * degPerDay + gapDeg / 2;
            const endAngle = p.endDay * degPerDay - gapDeg / 2;
            if (endAngle <= startAngle) return null;
            const isActive = p.key === currentPhase;
            const midAngle = (startAngle + endAngle) / 2;
            const labelPos = polarToCartesian(cx, cy, rLabel, midAngle);
            const flipLabel = midAngle > 90 && midAngle < 270;
            const labelRot = flipLabel ? midAngle + 180 : midAngle;

            return (
              <G key={p.key}>
                <Path
                  d={describeAnnularSector(cx, cy, rInner, rOuter, startAngle, endAngle)}
                  fill={isActive ? p.activeColor : '#F3F4F6'}
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                />
                <SvgText
                  x={labelPos.x}
                  y={labelPos.y}
                  fill={isActive ? '#FFFFFF' : '#4B5563'}
                  fontSize={9.5}
                  fontWeight="700"
                  textAnchor="middle"
                  alignmentBaseline="middle"
                  rotation={labelRot}
                  origin={`${labelPos.x}, ${labelPos.y}`}
                >
                  {p.label}
                </SvgText>
              </G>
            );
          })}

          {/* Inner Warm Cream Center Circle */}
          <Circle cx={cx} cy={cy} r={rInner - 4} fill="#FFFDF9" stroke="#FDE68A" strokeWidth={1.5} />

          {/* Emerald Progress Arc along active phase inner rim */}
          {activeEndAngle > activeStartAngle && (
            <Path
              d={describeArc(cx, cy, rInner - 2, activeStartAngle, activeEndAngle)}
              stroke="#059669"
              strokeWidth={3.5}
              strokeLinecap="round"
              fill="none"
            />
          )}

          {/* Day numbers 1..cycleLength around inner track */}
          {Array.from({ length: total }, (_, idx) => {
            const d = idx + 1;
            const angle = (d - 0.5) * degPerDay;
            const pos = polarToCartesian(cx, cy, rDay, angle);
            const isToday = d === currentCycleDay;
            const isInActivePhase = d >= activePhaseObj.startDay && d <= activePhaseObj.endDay;
            return (
              <G key={d} onPress={() => onDayPress?.(d)}>
                {isToday && (
                  <Circle
                    cx={pos.x}
                    cy={pos.y}
                    r={9.5}
                    fill="#059669"
                    stroke="#FFFFFF"
                    strokeWidth={1.5}
                  />
                )}
                <SvgText
                  x={pos.x}
                  y={pos.y + 0.5}
                  fill={isToday || isInActivePhase ? '#FFFFFF' : '#4B5563'}
                  fontSize={isToday ? 9.5 : 9}
                  fontWeight={isToday ? '900' : '600'}
                  textAnchor="middle"
                  alignmentBaseline="middle"
                >
                  {d}
                </SvgText>
              </G>
            );
          })}
        </Svg>

        {/* Center Info Overlay */}
        <TouchableOpacity
          style={styles.centerOverlay}
          activeOpacity={0.85}
          onPress={onCenterInfoPress}
        >
          <Text style={styles.centerEmoji}>{phaseEmoji}</Text>
          <Text style={styles.centerSubtitle}>
            {isHindi ? 'आप इस चरण में हैं' : 'You are in'}
          </Text>
          <Text style={styles.centerPhaseName} numberOfLines={2}>
            {phaseDisplayName}
          </Text>
          <Text style={[styles.centerChanceLabel, { color: conceptionChanceColor }]}>
            {isHindi ? 'गर्भधारण संभावना' : 'Conception Chance'}
          </Text>
          <Text style={[styles.centerChanceValue, { color: conceptionChanceColor }]}>
            {conceptionChance.toUpperCase()}
          </Text>
          <View style={styles.infoIconWrap}>
            <Info size={14} color="#9CA3AF" />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 6,
  },
  centerOverlay: {
    position: 'absolute',
    width: 158,
    height: 158,
    borderRadius: 79,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  centerEmoji: {
    fontSize: 22,
    marginBottom: 4,
  },
  centerSubtitle: {
    fontSize: 11.5,
    color: '#6B7280',
    fontWeight: '600',
  },
  centerPhaseName: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#1F2937',
    textAlign: 'center',
    marginTop: 1,
    marginBottom: 4,
  },
  centerChanceLabel: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  centerChanceValue: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  infoIconWrap: {
    marginTop: 5,
    opacity: 0.9,
  },
});
