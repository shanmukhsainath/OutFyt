import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { useAppStore } from "../store/useAppStore";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

export function BodyScanScreen() {
  const { colors } = useAppTheme();
  const { avatar, markAvatarReady, onboardingDraft } = useAppStore();
  const heightLabel = avatar?.heightCm ?? onboardingDraft.height ?? "172";
  const bodyLabel = onboardingDraft.bodyStructure || "average";
  const skinLabel = avatar?.skinToneLabel ?? onboardingDraft.skinTone ?? "neutral";

  return (
    <AppScreen contentStyle={styles.content}>
      <LinearGradient colors={["#111827", "#7C3AED"]} style={styles.cameraMock}>
        <View style={styles.scanFrame}>
          <Text style={styles.scanText}>Full body scan frame</Text>
        </View>
      </LinearGradient>

      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.title, { color: colors.text }]}>Reusable AI avatar</Text>
        <Text style={[styles.body, { color: colors.textMuted }]}>
          Manual profile first: {heightLabel} cm, {bodyLabel} body type, {skinLabel} undertone.
          Camera scan upgrades fit accuracy using pose landmarks and garment masks.
        </Text>
        <Pressable
          onPress={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            markAvatarReady();
          }}
          style={[styles.button, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.buttonText}>Complete scan</Text>
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: 120
  },
  cameraMock: {
    alignItems: "center",
    borderRadius: radii.xl,
    height: 460,
    justifyContent: "center",
    overflow: "hidden"
  },
  scanFrame: {
    alignItems: "center",
    borderColor: "rgba(255,255,255,0.74)",
    borderRadius: 120,
    borderWidth: 2,
    height: 340,
    justifyContent: "center",
    width: 190
  },
  scanText: {
    color: "white",
    fontWeight: "900",
    maxWidth: 120,
    textAlign: "center"
  },
  card: {
    borderRadius: radii.xl,
    marginTop: spacing.md,
    padding: spacing.lg
  },
  title: {
    fontSize: 24,
    fontWeight: "900"
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.sm
  },
  button: {
    alignItems: "center",
    borderRadius: radii.lg,
    marginTop: spacing.lg,
    paddingVertical: spacing.md
  },
  buttonText: {
    color: "white",
    fontWeight: "900"
  }
});
