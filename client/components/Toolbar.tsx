import React from "react";
import { View, StyleSheet, Pressable, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { GameColors, Spacing, BorderRadius } from "@/constants/theme";

type Material = "wall" | "sand" | "water";
type BrushSize = 1 | 2 | 4 | 8;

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

interface MaterialButtonProps {
  material: Material;
  isSelected: boolean;
  onPress: () => void;
}

function MaterialButton({ material, isSelected, onPress }: MaterialButtonProps) {
  const scale = useSharedValue(isSelected ? 1.1 : 1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  React.useEffect(() => {
    scale.value = withSpring(isSelected ? 1.1 : 1, { damping: 15, stiffness: 300 });
  }, [isSelected, scale]);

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

interface ClearButtonProps {
  onPress: () => void;
}

function ClearButton({ onPress }: ClearButtonProps) {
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
      style={[styles.clearButton, animatedStyle]}
      testID="button-clear"
    >
      <Feather name="trash-2" size={20} color={GameColors.destructive} />
    </AnimatedPressable>
  );
}

export default function Toolbar({
  insetBottom,
  selectedMaterial,
  brushSize,
  onMaterialChange,
  onBrushSizeChange,
  onClear,
}: ToolbarProps) {
  return (
    <View style={[styles.container, { paddingBottom: insetBottom + Spacing.lg }]}>
      <View style={styles.toolbar}>
        <View style={styles.section}>
          {MATERIALS.map((material) => (
            <MaterialButton
              key={material}
              material={material}
              isSelected={selectedMaterial === material}
              onPress={() => onMaterialChange(material)}
            />
          ))}
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          {BRUSH_SIZES.map((size) => (
            <BrushButton
              key={size}
              size={size}
              isSelected={brushSize === size}
              onPress={() => onBrushSizeChange(size)}
            />
          ))}
        </View>

        <View style={styles.divider} />

        <ClearButton onPress={onClear} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: GameColors.toolbarBackground,
    borderRadius: BorderRadius["3xl"],
    paddingHorizontal: Spacing.lg,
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
    marginHorizontal: Spacing.md,
  },
  materialButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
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
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
});
