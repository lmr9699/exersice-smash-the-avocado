import * as Haptics from "expo-haptics";
import { useEffect, useRef } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from "react-native-reanimated";
import Svg, { Ellipse, Text as SvgText } from "react-native-svg";

export type AvocadoColor = "green" | "blue" | "black" | "pink";

export interface AvocadoObject {
  id: string;
  position: number;
  color: AvocadoColor;
  points: number;
  lifetime: number;
}

interface AvocadoProps {
  avocado: AvocadoObject;
  onSmash: (id: string, points: number) => void;
  onExpire: (id: string) => void;
}

const colorMap: Record<AvocadoColor, { body: string; pit: string }> = {
  green: { body: "#4CAF50", pit: "#8D6E63" },
  blue: { body: "#42A5F5", pit: "#5D4037" },
  black: { body: "#37474F", pit: "#3E2723" },
  pink: { body: "#F48FB1", pit: "#A1887F" },
};

export function Avocado({ avocado, onSmash, onExpire }: AvocadoProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const translateY = useSharedValue(50);
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(0);

  useEffect(() => {
    // Animate in
    translateY.value = withSpring(-20, { damping: 12, stiffness: 200 });
    scale.value = withSpring(1, { damping: 12, stiffness: 200 });
    opacity.value = withTiming(1, { duration: 200 });

    // Set expiry timer
    timerRef.current = setTimeout(() => {
      // Animate out then expire
      translateY.value = withTiming(50, { duration: 200 });
      scale.value = withTiming(0.5, { duration: 200 });
      opacity.value = withTiming(0, { duration: 200 }, () => {
        runOnJS(onExpire)(avocado.id);
      });
    }, avocado.lifetime * 1000);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [avocado.id, avocado.lifetime, onExpire]);

  const handlePress = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    // Haptic feedback
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Quick smash animation
    scale.value = withTiming(1.3, { duration: 50 }, () => {
      scale.value = withTiming(0, { duration: 100 });
      opacity.value = withTiming(0, { duration: 100 }, () => {
        runOnJS(onSmash)(avocado.id, avocado.points);
      });
    });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  const colors = colorMap[avocado.color];

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Pressable onPress={handlePress} style={styles.pressable}>
        <Svg width={70} height={90} viewBox="0 0 70 90">
          {/* Avocado body */}
          <Ellipse
            cx="35"
            cy="50"
            rx="30"
            ry="38"
            fill={colors.body}
            stroke="#2E7D32"
            strokeWidth="3"
          />
          {/* Inner lighter area */}
          <Ellipse cx="35" cy="52" rx="22" ry="28" fill="#C5E1A5" />
          {/* Pit */}
          <Ellipse cx="35" cy="55" rx="12" ry="16" fill={colors.pit} />
          {/* Shine */}
          <Ellipse cx="28" cy="35" rx="6" ry="8" fill="rgba(255,255,255,0.3)" />
          {/* Points indicator */}
          <SvgText
            x="35"
            y="58"
            textAnchor="middle"
            fontSize="14"
            fontWeight="bold"
            fill="#FFF"
            stroke="#000"
            strokeWidth="1"
          >
            +{avocado.points}
          </SvgText>
        </Svg>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: -45,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 10,
  },
  pressable: {
    padding: 5,
  },
});
