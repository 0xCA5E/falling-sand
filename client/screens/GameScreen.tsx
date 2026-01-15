import React, { useRef, useState, useCallback, useEffect } from "react";
import { View, StyleSheet, Platform, ActivityIndicator, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import TopBar from "@/components/TopBar";
import Toolbar, { ToolbarRef } from "@/components/Toolbar";
import { GameColors } from "@/constants/theme";
import { getApiUrl } from "@/lib/query-client";

type Material = "wall" | "sand" | "water";
type BrushSize = 1 | 2 | 4 | 8;

interface WebMessage {
  type: string;
  fps?: number;
  drawing?: boolean;
}

let WebView: any = null;
if (Platform.OS !== "web") {
  WebView = require("react-native-webview").WebView;
}

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const webViewRef = useRef<any>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const toolbarRef = useRef<ToolbarRef>(null);
  const expandTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<Material>("sand");
  const [brushSize, setBrushSize] = useState<BrushSize>(4);
  const [fps, setFps] = useState(0);
  const [showFps, setShowFps] = useState(false);

  const simUrl = `${getApiUrl()}sim`;

  const sendMessage = useCallback((message: object) => {
    if (Platform.OS === "web") {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(JSON.stringify(message), "*");
      }
    } else {
      if (webViewRef.current) {
        webViewRef.current.postMessage(JSON.stringify(message));
      }
    }
  }, []);

  const handleMaterialChange = useCallback((material: Material) => {
    setSelectedMaterial(material);
    sendMessage({ type: "setMaterial", id: material === "wall" ? 1 : material === "sand" ? 2 : 3 });
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [sendMessage]);

  const handleBrushSizeChange = useCallback((size: BrushSize) => {
    setBrushSize(size);
    sendMessage({ type: "setBrush", size });
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [sendMessage]);

  const handlePauseToggle = useCallback(() => {
    const newPaused = !isPaused;
    setIsPaused(newPaused);
    sendMessage({ type: "pause", value: newPaused });
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, [isPaused, sendMessage]);

  const handleClear = useCallback(() => {
    sendMessage({ type: "clear" });
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
  }, [sendMessage]);

  const handleFpsToggle = useCallback(() => {
    setShowFps(prev => !prev);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, []);

  const handleDrawingChange = useCallback((isDrawing: boolean) => {
    if (expandTimeoutRef.current) {
      clearTimeout(expandTimeoutRef.current);
      expandTimeoutRef.current = null;
    }
    
    if (isDrawing) {
      toolbarRef.current?.collapse();
    } else {
      expandTimeoutRef.current = setTimeout(() => {
        toolbarRef.current?.expand();
      }, 800);
    }
  }, []);

  const handleWebMessage = useCallback((event: any) => {
    try {
      const data: WebMessage = JSON.parse(event.nativeEvent.data);
      if (data.type === "debug" && typeof data.fps === "number") {
        setFps(Math.round(data.fps));
      }
      if (data.type === "drawing" && typeof data.drawing === "boolean") {
        handleDrawingChange(data.drawing);
      }
    } catch (e) {
      console.warn("Failed to parse WebView message:", e);
    }
  }, [handleDrawingChange]);

  useEffect(() => {
    if (Platform.OS === "web") {
      const handleMessage = (event: MessageEvent) => {
        try {
          const data: WebMessage = typeof event.data === "string" 
            ? JSON.parse(event.data) 
            : event.data;
          if (data.type === "debug" && typeof data.fps === "number") {
            setFps(Math.round(data.fps));
          }
          if (data.type === "drawing" && typeof data.drawing === "boolean") {
            handleDrawingChange(data.drawing);
          }
        } catch (e) {
          // Ignore parsing errors from other sources
        }
      };
      window.addEventListener("message", handleMessage);
      return () => {
        window.removeEventListener("message", handleMessage);
        if (expandTimeoutRef.current) {
          clearTimeout(expandTimeoutRef.current);
        }
      };
    }
  }, [handleDrawingChange]);

  const handleLoadEnd = useCallback(() => {
    setIsLoading(false);
    setHasError(false);
    setTimeout(() => {
      sendMessage({ type: "setMaterial", id: 2 });
      sendMessage({ type: "setBrush", size: brushSize });
    }, 100);
  }, [sendMessage, brushSize]);

  const handleError = useCallback(() => {
    setIsLoading(false);
    setHasError(true);
  }, []);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setHasError(false);
    if (Platform.OS === "web") {
      if (iframeRef.current) {
        iframeRef.current.src = simUrl;
      }
    } else {
      webViewRef.current?.reload();
    }
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, [simUrl]);

  const handleIframeLoad = useCallback(() => {
    handleLoadEnd();
  }, [handleLoadEnd]);

  const renderSimulation = () => {
    if (hasError) {
      return (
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
      );
    }

    if (Platform.OS === "web") {
      return (
        <iframe
          ref={iframeRef as any}
          src={simUrl}
          style={{
            flex: 1,
            width: "100%",
            height: "100%",
            border: "none",
            backgroundColor: GameColors.canvas,
          }}
          onLoad={handleIframeLoad}
          onError={handleError}
        />
      );
    }

    return (
      <WebView
        ref={webViewRef}
        source={{ uri: simUrl }}
        style={styles.webview}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
        onMessage={handleWebMessage}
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
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: GameColors.canvas }]}>
      {renderSimulation()}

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
        ref={toolbarRef}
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
