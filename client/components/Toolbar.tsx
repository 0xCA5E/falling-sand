import React, { useEffect, useImperativeHandle, forwardRef } from "react";
import { View, StyleSheet, Pressable, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";

import { GameColors, Spacing, BorderRadius } from "@/constants/theme";

type Material = "wall" | "sand" | "water";
type BrushSize = 1 | 2 | 4 | 8;

export interface ToolbarRef {
  collapse: () => void;
  expand: () => void;
}

interface ToolbarProps {
  insetBottom: number;
  selectedMaterial: Material;
  brushSize: BrushSize;
  onMaterialChange: (material: Material) => void;
  onBrushSizeChange: (size: BrushSize) => void;
  onClear: () => void;
}

const MATERIAL_COLORS: Record<Material, string> = {
  wall: GameColors.wall,
  sand: GameColors.sand,
  water: GameColors.water,
};

const BRUSH_SIZES: BrushSize[] = [1, 2, 4, 8];
const MATERIALS: Material[] = ["wall", "sand", "water"];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ToolButtonProps {
  children: React.ReactNode;
  onPress: () => void;
  isSelected?: boolean;
  testID?: string;
  style?: any;
}

function ToolButton({ children, onPress, isSelected = false, testID, style }: ToolButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.9, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[style, animatedStyle]}
      testID={testID}
    >
      {children}
    </AnimatedPressable>
  );
}

interface MaterialButtonProps {
  material: Material;
  isSelected: boolean;
  onPress: () => void;
}

function MaterialButton({ material, isSelected, onPress }: MaterialButtonProps) {
  const scale = useSharedValue(isSelected ? 1.1 : 1);

  useEffect(() => {
    scale.value = withSpring(isSelected ? 1.1 : 1, { damping: 15, stiffness: 300 });
  }, [isSelected, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.9, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(isSelected ? 1.1 : 1, { damping: 15, stiffness: 300 });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.materialButton,
        {
          backgroundColor: MATERIAL_COLORS[material],
          borderColor: isSelected ? GameColors.selectedBorder : "transparent",
        },
        animatedStyle,
      ]}
      testID={`button-material-${material}`}
    />
  );
}

interface BrushButtonProps {
  size: BrushSize;
  isSelected: boolean;
  onPress: () => void;
}

function BrushButton({ size, isSelected, onPress }: BrushButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.9, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const innerSize = size === 1 ? 4 : size === 2 ? 8 : size === 4 ? 12 : 16;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.brushButton,
        {
          borderColor: isSelected ? GameColors.selectedBorder : "transparent",
        },
        animatedStyle,
      ]}
      testID={`button-brush-${size}`}
    >
      <View
        style={[
          styles.brushIndicator,
          {
            width: innerSize,
            height: innerSize,
          },
        ]}
      />
    </AnimatedPressable>
  );
}

interface ToolSectionProps {
  children: React.ReactNode;
}

function ToolSection({ children }: ToolSectionProps) {
  return <View style={styles.section}>{children}</View>;
}

function Divider() {
  return <View style={styles.divider} />;
}

const Toolbar = forwardRef<ToolbarRef, ToolbarProps>(function Toolbar(
  {
    insetBottom,
    selectedMaterial,
    brushSize,
    onMaterialChange,
    onBrushSizeChange,
    onClear,
  },
  ref
) {
  const [isPinned, setIsPinned] = React.useState(false);
  const expandProgress = useSharedValue(1);
  const isCollapsed = useSharedValue(false);

  useImperativeHandle(ref, () => ({
    collapse: () => {
      if (!isPinned && !isCollapsed.value) {
        isCollapsed.value = true;
        expandProgress.value = withTiming(0, { duration: 200 });
      }
    },
    expand: () => {
      if (isCollapsed.value) {
        isCollapsed.value = false;
        expandProgress.value = withSpring(1, { damping: 15, stiffness: 200 });
      }
    },
  }));

  const handlePin = () => {
    setIsPinned(!isPinned);
    if (!isPinned) {
      isCollapsed.value = false;
      expandProgress.value = withSpring(1, { damping: 15, stiffness: 200 });
    }
  };

  const handleExpand = () => {
    if (isCollapsed.value) {
      isCollapsed.value = false;
      expandProgress.value = withSpring(1, { damping: 15, stiffness: 200 });
    }
  };

  const containerAnimatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      expandProgress.value,
      [0, 1],
      [80, 0],
      Extrapolation.CLAMP
    );
    const opacity = interpolate(
      expandProgress.value,
      [0, 0.5, 1],
      [0, 0.5, 1],
      Extrapolation.CLAMP
    );
    return {
      transform: [{ translateY }],
      opacity,
    };
  });

  const collapsedButtonAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      expandProgress.value,
      [0, 0.3],
      [1, 0],
      Extrapolation.CLAMP
    );
    const scale = interpolate(
      expandProgress.value,
      [0, 0.3],
      [1, 0.8],
      Extrapolation.CLAMP
    );
    return {
      opacity,
      transform: [{ scale }],
      pointerEvents: expandProgress.value < 0.3 ? "auto" : "none",
    };
  });

  return (
    <View style={[styles.container, { paddingBottom: insetBottom + Spacing.lg }]}>
      <Animated.View style={[styles.collapsedButton, collapsedButtonAnimatedStyle]}>
        <ToolButton onPress={handleExpand} testID="button-expand-toolbar">
          <View style={styles.expandButton}>
            <Feather name="chevron-up" size={24} color={GameColors.primary} />
          </View>
        </ToolButton>
      </Animated.View>

      <Animated.View style={[styles.toolbar, containerAnimatedStyle]}>
        <ToolButton
          onPress={handlePin}
          style={[styles.pinButton, isPinned && styles.pinButtonActive]}
          testID="button-pin-toolbar"
        >
          <Feather
            name="lock"
            size={16}
            color={isPinned ? GameColors.primary : GameColors.secondary}
          />
        </ToolButton>

        <Divider />

        <ToolSection>
          {MATERIALS.map((material) => (
            <MaterialButton
              key={material}
              material={material}
              isSelected={selectedMaterial === material}
              onPress={() => onMaterialChange(material)}
            />
          ))}
        </ToolSection>

        <Divider />

        <ToolSection>
          {BRUSH_SIZES.map((size) => (
            <BrushButton
              key={size}
              size={size}
              isSelected={brushSize === size}
              onPress={() => onBrushSizeChange(size)}
            />
          ))}
        </ToolSection>

        <Divider />

        <ToolButton onPress={onClear} style={styles.clearButton} testID="button-clear">
          <Feather name="trash-2" size={20} color={GameColors.destructive} />
        </ToolButton>
      </Animated.View>
    </View>
  );
});

export default Toolbar;

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  collapsedButton: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  expandButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: GameColors.toolbarBackground,
    justifyContent: "center",
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.15)",
      },
    }),
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: GameColors.toolbarBackground,
    borderRadius: BorderRadius["3xl"],
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.15)",
      },
    }),
  },
  section: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  divider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    marginHorizontal: Spacing.sm,
  },
  pinButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  pinButtonActive: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  materialButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3,
  },
  brushButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  brushIndicator: {
    borderRadius: 999,
    backgroundColor: GameColors.primary,
  },
  clearButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
});
