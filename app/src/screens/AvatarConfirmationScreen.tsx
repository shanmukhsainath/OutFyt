import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { GlassCard, OnboardingScreen, PrimaryAction, SecondaryAction } from "../components/onboarding/OnboardingKit";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

type Props = NativeStackScreenProps<RootStackParamList, "AvatarConfirm">;

function toHeightCm(height: string, unit: "cm" | "ft") {
  const value = Number(height);
  if (!Number.isFinite(value)) {
    return 172;
  }
  if (unit === "cm") {
    return value;
  }
  return Math.round(value * 30.48);
}

export function AvatarConfirmationScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const { auth, onboardingDraft, setAvatar } = useAppStore();
  const avatarTone = onboardingDraft.skinToneHex || "#B88468";

  function continueToApp() {
    if (!auth) {
      navigation.replace("SignUp");
      return;
    }

    setAvatar({
      userId: auth.userId,
      name: onboardingDraft.fullName || auth.name,
      faceImageUrl: null,
      bodyData: {
        height: onboardingDraft.height,
        heightUnit: onboardingDraft.heightUnit,
        weight: onboardingDraft.weight,
        age: onboardingDraft.age,
        gender: onboardingDraft.gender,
        bodyStructure: onboardingDraft.bodyStructure,
        shirtSize: onboardingDraft.shirtSize,
        pantSize: onboardingDraft.pantSize,
        shoeSize: onboardingDraft.shoeSize,
        fitPreference: onboardingDraft.fitPreference,
        fashionInterests: onboardingDraft.fashionInterests
      },
      skinToneHex: onboardingDraft.skinToneHex,
      skinToneLabel: onboardingDraft.skinTone,
      heightCm: toHeightCm(onboardingDraft.height, onboardingDraft.heightUnit),
      preference: onboardingDraft.fitPreference,
      avatarStatus: "ready"
    });

    navigation.replace("MainTabs", { screen: "Home" });
  }

  return (
    <OnboardingScreen
      kicker="Ready to launch"
      title="Your AI avatar is ready"
      subtitle="You’re ready to try outfits with AI. Retake any part of the setup if you want to refine the result before entering the app."
    >
      <GlassCard>
        <View style={styles.previewWrap}>
          <View style={[styles.avatarFrame, { borderColor: colors.border, backgroundColor: avatarTone + "14" }]}>
            <View style={[styles.avatarHead, { backgroundColor: avatarTone }]} />
            <View style={[styles.avatarBody, { backgroundColor: colors.primary }]} />
            <View style={styles.orbitOne} />
            <View style={styles.orbitTwo} />
          </View>

          <View style={styles.confidenceRow}>
            <View style={[styles.confidenceChip, { borderColor: colors.primary, backgroundColor: "rgba(124,58,237,0.16)" }]}>
              <Ionicons name="analytics-outline" size={16} color={colors.primary} />
              <Text style={[styles.confidenceText, { color: colors.text }]}>Body scan confidence {Math.round((onboardingDraft.scanConfidence || 0.92) * 100)}%</Text>
            </View>
            <Text style={[styles.helperText, { color: colors.textMuted }]}>Rotatable 3D preview and alternate outfit looks</Text>
          </View>
        </View>

        <View style={styles.outfitRow}>
          <View style={[styles.outfitChip, { borderColor: colors.border, backgroundColor: colors.surfaceMuted }]}>
            <Text style={[styles.outfitTitle, { color: colors.text }]}>Look 01</Text>
            <Text style={[styles.outfitBody, { color: colors.textMuted }]}>Street minimal</Text>
          </View>
          <View style={[styles.outfitChip, { borderColor: colors.border, backgroundColor: colors.surfaceMuted }]}>
            <Text style={[styles.outfitTitle, { color: colors.text }]}>Look 02</Text>
            <Text style={[styles.outfitBody, { color: colors.textMuted }]}>Luxury monochrome</Text>
          </View>
        </View>

        <View style={[styles.messageCard, { borderColor: colors.border, backgroundColor: colors.surfaceMuted }]}>
          <Text style={[styles.messageTitle, { color: colors.text }]}>You’re ready to try outfits with AI.</Text>
          <Text style={[styles.messageBody, { color: colors.textMuted }]}>Continue into the app and start browsing the feed, products, and try-on experiences with your saved avatar profile.</Text>
        </View>
      </GlassCard>

      <View style={styles.footerActions}>
        <SecondaryAction title="Retake Scan" onPress={() => navigation.replace("AvatarSetup")} />
        <PrimaryAction title="Continue to App" onPress={continueToApp} />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  previewWrap: {
    marginBottom: spacing.md
  },
  avatarFrame: {
    alignItems: "center",
    borderRadius: 32,
    borderWidth: 1,
    height: 320,
    justifyContent: "center",
    overflow: "hidden"
  },
  avatarHead: {
    borderRadius: 60,
    height: 112,
    position: "absolute",
    top: 46,
    width: 112
  },
  avatarBody: {
    borderTopLeftRadius: 90,
    borderTopRightRadius: 90,
    height: 168,
    position: "absolute",
    top: 140,
    width: 156
  },
  orbitOne: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 999,
    height: 16,
    position: "absolute",
    right: 28,
    top: 42,
    width: 16
  },
  orbitTwo: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 999,
    height: 36,
    left: 24,
    position: "absolute",
    bottom: 34,
    width: 36
  },
  confidenceRow: {
    marginTop: spacing.md
  },
  confidenceChip: {
    alignSelf: "flex-start",
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: "900"
  },
  helperText: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 8
  },
  outfitRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: spacing.md
  },
  outfitChip: {
    borderRadius: radii.lg,
    borderWidth: 1,
    flex: 1,
    padding: spacing.md
  },
  outfitTitle: {
    fontSize: 14,
    fontWeight: "900"
  },
  outfitBody: {
    fontSize: 12,
    marginTop: 4
  },
  messageCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md
  },
  messageTitle: {
    fontSize: 16,
    fontWeight: "900"
  },
  messageBody: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6
  },
  footerActions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.lg
  }
});
