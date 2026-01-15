import React, { useRef, useState, useCallback, useEffect } from "react";
import { View, StyleSheet, Platform, ActivityIndicator, Text, Pressable } from "react-native";
import { WebView, WebViewMessageEvent } from "react-native-webview";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import TopBar from "@/components/TopBar";
import Toolbar from "@/components/Toolbar";
import { GameColors } from "@/constants/theme";
import { getApiUrl } from "@/lib/query-client";

type Material = "wall" | "sand" | "water";
type BrushSize = 1 | 2 | 4 | 8;

interface WebMessage {
  type: string;
  fps?: number;
}

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const webViewRef = useRef<WebView>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<Material>("sand");
  const [brushSize, setBrushSize] = useState<BrushSize>(4);
  const [fps, setFps] = useState(0);
  const [showFps, setShowFps] = useState(false);

  const sendMessage = useCallback((message: object) => {
    if (webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify(message));
    }
  }, []);

  const handleMaterialChange = useCallback((material: Material) => {
    setSelectedMaterial(material);
    sendMessage({ type: "setMaterial", id: material === "wall" ? 1 : material === "sand" ? 2 : 3 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [sendMessage]);

  const handleBrushSizeChange = useCallback((size: BrushSize) => {
    setBrushSize(size);
    sendMessage({ type: "setBrush", size });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [sendMessage]);

  const handlePauseToggle = useCallback(() => {
    const newPaused = !isPaused;
    setIsPaused(newPaused);
    sendMessage({ type: "pause", value: newPaused });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [isPaused, sendMessage]);

  const handleClear = useCallback(() => {
    sendMessage({ type: "clear" });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, [sendMessage]);

  const handleFpsToggle = useCallback(() => {
    setShowFps(prev => !prev);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const handleMessage = useCallback((event: WebViewMessageEvent) => {
    try {
      const data: WebMessage = JSON.parse(event.nativeEvent.data);
      if (data.type === "debug" && typeof data.fps === "number") {
        setFps(Math.round(data.fps));
      }
    } catch (e) {
      console.warn("Failed to parse WebView message:", e);
    }
  }, []);

  const handleLoadEnd = useCallback(() => {
    setIsLoading(false);
    setHasError(false);
    sendMessage({ type: "setMaterial", id: 2 });
    sendMessage({ type: "setBrush", size: brushSize });
  }, [sendMessage, brushSize]);

  const handleError = useCallback(() => {
    setIsLoading(false);
    setHasError(true);
  }, []);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setHasError(false);
    webViewRef.current?.reload();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  const simUrl = `${getApiUrl()}sim`;

  return (
    <View style={[styles.container, { backgroundColor: GameColors.canvas }]}>
      {hasError ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Failed to load simulation</Text>
          <Pressable 
            style={styles.retryButton} 
            onPress={handleRetry}
            testID="button-retry"
          >
            <Text style={styles.retryText}>Tap to retry</Text>
          </Pressable>
        </View>
      ) : (
        <WebView
          ref={webViewRef}
          source={{ uri: simUrl }}
          style={styles.webview}
          onLoadEnd={handleLoadEnd}
          onError={handleError}
          onMessage={handleMessage}
          scrollEnabled={false}
          bounces={false}
          overScrollMode="never"
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
          originWhitelist={["*"]}
          testID="webview-simulation"
        />
      )}

      {isLoading && !hasError ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={GameColors.primary} />
        </View>
      ) : null}

      <TopBar
        insetTop={insets.top}
        isPaused={isPaused}
        fps={fps}
        showFps={showFps}
        onPauseToggle={handlePauseToggle}
        onFpsToggle={handleFpsToggle}
      />

      <Toolbar
        insetBottom={insets.bottom}
        selectedMaterial={selectedMaterial}
        brushSize={brushSize}
        onMaterialChange={handleMaterialChange}
        onBrushSizeChange={handleBrushSizeChange}
        onClear={handleClear}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
    backgroundColor: GameColors.canvas,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: GameColors.canvas,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  errorText: {
    color: GameColors.secondary,
    fontSize: 16,
    marginBottom: 20,
    textAlign: "center",
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: GameColors.toolbarBackground,
    borderRadius: 24,
  },
  retryText: {
    color: GameColors.primary,
    fontSize: 16,
    fontWeight: "600",
  },
});
