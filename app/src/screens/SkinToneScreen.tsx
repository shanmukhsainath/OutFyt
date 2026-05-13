import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { GlassCard, OnboardingScreen, PrimaryAction, ProgressRail, SecondaryAction } from "../components/onboarding/OnboardingKit";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

type Props = NativeStackScreenProps<RootStackParamList, "SkinTone">;

const tones = [
  { label: "Warm", hex: "#C98C69", copy: "Golden and sunlit undertones" },
  { label: "Neutral", hex: "#B88468", copy: "Balanced undertones" },
  { label: "Cool", hex: "#8E5F5B", copy: "Rosy and muted undertones" },
  { label: "Deep", hex: "#5E3A32", copy: "Rich, deep contrast" }
];

export function SkinToneScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const { onboardingDraft, setOnboardingDraft } = useAppStore();
  const [selected, setSelected] = useState(onboardingDraft.skinTone || "Neutral");
  const [manualIndex, setManualIndex] = useState(tones.findIndex((tone) => tone.label === (onboardingDraft.skinTone || "Neutral")));

  const detectedTone = useMemo(() => tones[1], []);
  const tone = tones[manualIndex] ?? detectedTone;

  function continueNext() {
    setOnboardingDraft({
      skinTone: tone.label,
      skinToneHex: tone.hex
    });
    navigation.replace("FashionPreferences");
  }

  return (
    <OnboardingScreen
      kicker="Color intelligence"
      title="Choose Your Skin Tone"
      subtitle="AI detected your tone automatically. You can fine tune the selection so recommendations and avatar shading stay accurate."
      progress={<ProgressRail current={4} total={5} />}
    >
      <GlassCard>
        <View style={styles.detectedRow}>
          <View style={[styles.detectedDot, { backgroundColor: colors.primary }]} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.detectedTitle, { color: colors.text }]}>AI detected your tone automatically</Text>
            <Text style={[styles.detectedBody, { color: colors.textMuted }]}>Based on your uploaded scan and avatar preview.</Text>
          </View>
        </View>

        <View style={[styles.previewCard, { backgroundColor: tone.hex + "22", borderColor: colors.border }]}>
          <View style={[styles.avatarPreview, { backgroundColor: tone.hex }]}>
            <View style={styles.avatarHair} />
            <View style={styles.avatarGlow} />
          </View>
          <Text style={[styles.previewTitle, { color: colors.text }]}>{tone.label} tone preview</Text>
          <Text style={[styles.previewBody, { color: colors.textMuted }]}>{tone.copy}</Text>
        </View>

        <View style={styles.toneGrid}>
          {tones.map((item, index) => {
            const active = manualIndex === index;
            return (
              <Pressable key={item.label} onPress={() => { setSelected(item.label); setManualIndex(index); }} style={[styles.toneCard, { borderColor: active ? colors.primary : colors.border }]}> 
                <View style={[styles.toneSwatch, { backgroundColor: item.hex }]} />
                <Text style={[styles.toneLabel, { color: colors.text }]}>{item.label}</Text>
                <Text style={[styles.toneCopy, { color: colors.textMuted }]}>{item.copy}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.sliderBlock}>
          <Text style={[styles.sliderTitle, { color: colors.text }]}>Manual adjustment</Text>
          <View style={[styles.sliderTrack, { backgroundColor: colors.surfaceMuted }]}>
            <View style={[styles.sliderFill, { width: `${(manualIndex / (tones.length - 1)) * 100}%`, backgroundColor: colors.primary }]} />
            <View style={styles.sliderStops}>
              {tones.map((item, index) => (
                <Pressable key={item.label} onPress={() => { setSelected(item.label); setManualIndex(index); }} style={[styles.sliderStop, { backgroundColor: index <= manualIndex ? colors.primary : colors.border }]} />
              ))}
            </View>
          </View>
          <View style={styles.sliderMeta}>
            <Text style={[styles.sliderMetaText, { color: colors.textMuted }]}>Fine tune the live avatar shade</Text>
            <Text style={[styles.sliderMetaText, { color: colors.textMuted }]}>{selected}</Text>
          </View>
        </View>
      </GlassCard>

      <View style={styles.footerActions}>
        <SecondaryAction title="Back" onPress={() => navigation.replace("Measurements")} />
        <PrimaryAction title="Continue" onPress={continueNext} />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  detectedRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    marginBottom: spacing.md
  },
  detectedDot: {
    borderRadius: 999,
    height: 12,
    width: 12
  },
  detectedTitle: {
    fontSize: 15,
    fontWeight: "900"
  },
  detectedBody: {
    fontSize: 13,
    marginTop: 2
  },
  previewCard: {
    borderRadius: radii.xl,
    borderWidth: 1,
    marginBottom: spacing.md,
    padding: spacing.md
  },
  avatarPreview: {
    alignItems: "center",
    borderRadius: 28,
    height: 180,
    justifyContent: "center",
    overflow: "hidden"
  },
  avatarHair: {
    backgroundColor: "rgba(15,10,14,0.86)",
    borderTopLeftRadius: 90,
    borderTopRightRadius: 90,
    height: 86,
    position: "absolute",
    top: 24,
    width: 88
  },
  avatarGlow: {
    backgroundColor: "rgba(255,255,255,0.22)",
    borderRadius: 999,
    height: 78,
    width: 78
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: "900",
    marginTop: spacing.sm
  },
  previewBody: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4
  },
  toneGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  toneCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    flexBasis: "48%",
    padding: spacing.md
  },
  toneSwatch: {
    borderRadius: 999,
    height: 48,
    marginBottom: spacing.sm,
    width: 48
  },
  toneLabel: {
    fontSize: 14,
    fontWeight: "900"
  },
  toneCopy: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4
  },
  sliderBlock: {
    marginTop: spacing.md
  },
  sliderTitle: {
    fontSize: 14,
    fontWeight: "900",
    marginBottom: spacing.sm
  },
  sliderTrack: {
    borderRadius: 999,
    height: 18,
    justifyContent: "center",
    overflow: "hidden",
    position: "relative"
  },
  sliderFill: {
    height: "100%",
    left: 0,
    position: "absolute",
    top: 0
  },
  sliderStops: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 6
  },
  sliderStop: {
    borderRadius: 999,
    height: 10,
    width: 10
  },
  sliderMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8
  },
  sliderMetaText: {
    fontSize: 12,
    fontWeight: "700"
  },
  footerActions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.lg
  }
});
