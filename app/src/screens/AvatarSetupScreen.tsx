import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";

import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { GlassCard, HeroChip, OnboardingScreen, PrimaryAction, ProgressRail, SecondaryAction, StepPill, useFadeIn } from "../components/onboarding/OnboardingKit";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

type Props = NativeStackScreenProps<RootStackParamList, "AvatarSetup">;

const captureChecklist = [
  "Good lighting",
  "Plain background",
  "Stand straight",
  "Remove sunglasses"
];

const captureStages = ["Front face", "Side profile", "Full body"];

const demoUploadUri = "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1400&auto=format&fit=crop";

export function AvatarSetupScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const fade = useFadeIn();
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0.34);
  const { setOnboardingDraft } = useAppStore();
  const progressTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (progressTimer.current) {
        clearInterval(progressTimer.current);
      }
    };
  }, []);

  async function openCamera() {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        return;
      }
    }
    setCameraOpen(true);
    setPreviewUri(null);
  }

  function uploadPhoto() {
    setCameraOpen(false);
    setPreviewUri(demoUploadUri);
  }

  function beginScan() {
    setScanning(true);
    setScanProgress(0.42);
    setStageIndex(0);
    if (progressTimer.current) {
      clearInterval(progressTimer.current);
    }
    progressTimer.current = setInterval(() => {
      setScanProgress((current) => {
        const next = Math.min(current + 0.18, 1);
        if (next >= 1) {
          if (progressTimer.current) {
            clearInterval(progressTimer.current);
            progressTimer.current = null;
          }
          setOnboardingDraft({ scanConfidence: 0.94 });
          navigation.replace("Measurements");
        }
        return next;
      });
      setStageIndex((current) => Math.min(current + 1, captureStages.length - 1));
    }, 900) as unknown as number;
  }

  const scanLabel = useMemo(() => captureStages[Math.min(stageIndex, captureStages.length - 1)], [stageIndex]);

  return (
    <OnboardingScreen
      kicker="Avatar setup"
      title="Create Your AI Fashion Avatar"
      subtitle="Scan yourself once to virtually try every outfit. The capture guides your face, body, tone, and proportions into one premium profile."
      progress={<ProgressRail current={2} total={5} />}
      hero={
        <Animated.View style={[fade, styles.heroWrap]}>
          <View style={[styles.scanStage, { borderColor: colors.border, backgroundColor: colors.surface }]}>
            {cameraOpen ? (
              <CameraView style={StyleSheet.absoluteFill} facing="front" mode="picture" />
            ) : previewUri ? (
              <Image source={{ uri: previewUri }} style={StyleSheet.absoluteFill} />
            ) : (
              <View style={[StyleSheet.absoluteFill, styles.previewGradient]} />
            )}

            <View style={styles.scanOverlay}>
              <View style={[styles.faceFrame, { borderColor: colors.primary }]} />
              <View style={[styles.scanLine, { backgroundColor: colors.primary }]} />
              <View style={styles.meshDots}>
                {Array.from({ length: 8 }).map((_, index) => (
                  <View key={index} style={[styles.meshDot, { backgroundColor: colors.primary }]} />
                ))}
              </View>
              <View style={styles.scanCaptionWrap}>
                <HeroChip label={scanLabel} />
                <Text style={[styles.scanCaption, { color: colors.text }]}>Real-time face mesh and body alignment</Text>
                <View style={[styles.progressTrack, { backgroundColor: colors.surfaceMuted }]}>
                  <View style={[styles.progressFill, { width: `${scanProgress * 100}%`, backgroundColor: colors.primary }]} />
                </View>
              </View>
            </View>
          </View>
        </Animated.View>
      }
    >
      <GlassCard>
        <View style={styles.instructionsRow}>
          {captureChecklist.map((item) => (
            <StepPill key={item} label={item} active />
          ))}
        </View>

        <View style={styles.buttonStack}>
          <PrimaryAction title={cameraOpen ? "Capture Scan" : "Open Camera"} onPress={cameraOpen ? beginScan : openCamera} />
          <SecondaryAction title="Upload Photo" onPress={uploadPhoto} />
        </View>

        <View style={styles.stageRow}>
          {captureStages.map((stage, index) => (
            <View key={stage} style={[styles.stageChip, { borderColor: index <= stageIndex ? colors.primary : colors.border }]}>
              <Ionicons name={index === 0 ? "scan-outline" : index === 1 ? "eye-outline" : "body-outline"} size={16} color={index <= stageIndex ? colors.primary : colors.textMuted} />
              <Text style={[styles.stageText, { color: index <= stageIndex ? colors.text : colors.textMuted }]}>{stage}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.noteCard, { borderColor: colors.border, backgroundColor: colors.surfaceMuted }]}>
          <Text style={[styles.noteTitle, { color: colors.text }]}>Scan instructions</Text>
          <Text style={[styles.noteText, { color: colors.textMuted }]}>Keep your face centered, remove sunglasses, and stand against a plain background for the most accurate body-map output.</Text>
        </View>
      </GlassCard>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  heroWrap: {
    overflow: "hidden"
  },
  scanStage: {
    borderRadius: 32,
    borderWidth: 1,
    height: 420,
    overflow: "hidden"
  },
  previewGradient: {
    backgroundColor: "#0D0B14"
  },
  scanOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between",
    padding: spacing.md
  },
  faceFrame: {
    alignSelf: "center",
    borderRadius: 28,
    borderWidth: 1.5,
    height: 250,
    marginTop: 24,
    width: 188
  },
  scanLine: {
    borderRadius: 999,
    height: 2,
    opacity: 0.9,
    width: "100%"
  },
  meshDots: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 18
  },
  meshDot: {
    borderRadius: 999,
    height: 6,
    opacity: 0.88,
    width: 6
  },
  scanCaptionWrap: {
    gap: 10
  },
  scanCaption: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: -0.2
  },
  progressTrack: {
    borderRadius: 999,
    height: 8,
    overflow: "hidden"
  },
  progressFill: {
    borderRadius: 999,
    height: "100%"
  },
  instructionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: spacing.md
  },
  buttonStack: {
    gap: spacing.sm,
    marginBottom: spacing.md
  },
  stageRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: spacing.md
  },
  stageChip: {
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 1,
    flex: 1,
    gap: 8,
    paddingVertical: 14
  },
  stageText: {
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center"
  },
  noteCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md
  },
  noteTitle: {
    fontSize: 14,
    fontWeight: "900"
  },
  noteText: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6
  }
});
