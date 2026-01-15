import React from "react";
import { View, StyleSheet, Pressable, Text, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { GameColors, Spacing, Fonts } from "@/constants/theme";

interface TopBarProps {
  insetTop: number;
  isPaused: boolean;
  fps: number;
  showFps: boolean;
  onPauseToggle: () => void;
  onFpsToggle: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function TopBar({
  insetTop,
  isPaused,
  fps,
  showFps,
  onPauseToggle,
  onFpsToggle,
}: TopBarProps) {
  const pauseScale = useSharedValue(1);

  const pauseAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pauseScale.value }],
  }));

  const handlePausePressIn = () => {
    pauseScale.value = withSpring(0.9, { damping: 15, stiffness: 300 });
  };

  const handlePausePressOut = () => {
    pauseScale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  return (
    <View style={[styles.container, { paddingTop: insetTop + Spacing.sm }]}>
      <Pressable
        onPress={onFpsToggle}
        onLongPress={onFpsToggle}
        style={styles.fpsContainer}
        testID="button-fps-toggle"
      >
        {showFps ? (
          <Text style={styles.fpsText}>{fps} FPS</Text>
        ) : null}
      </Pressable>

      <AnimatedPressable
        onPress={onPauseToggle}
        onPressIn={handlePausePressIn}
        onPressOut={handlePausePressOut}
        style={[styles.pauseButton, pauseAnimatedStyle]}
        testID="button-pause"
      >
        <Feather
          name={isPaused ? "play-circle" : "pause-circle"}
          size={32}
          color={GameColors.primary}
        />
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
  },
  fpsContainer: {
    minWidth: 60,
    height: 28,
    justifyContent: "center",
  },
  fpsText: {
    color: GameColors.secondary,
    fontSize: 11,
    fontFamily: Platform.select({
      ios: Fonts?.mono,
      default: "monospace",
    }),
    letterSpacing: 0.5,
  },
  pauseButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
});
