import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { GlassCard, OnboardingScreen, PrimaryAction, ProgressRail, ChoiceChip, FloatingField } from "../components/onboarding/OnboardingKit";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

type Props = NativeStackScreenProps<RootStackParamList, "Measurements">;

const bodyTypes = ["Slim", "Athletic", "Average", "Muscular", "Heavy"];
const genders = ["Female", "Male", "Non-binary", "Prefer not to say"];

export function MeasurementsScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const { onboardingDraft, setOnboardingDraft } = useAppStore();
  const [heightUnit, setHeightUnit] = useState<"cm" | "ft">(onboardingDraft.heightUnit);
  const [height, setHeight] = useState(onboardingDraft.height || "172");
  const [weight, setWeight] = useState(onboardingDraft.weight || "64");
  const [age, setAge] = useState(onboardingDraft.age || "26");
  const [gender, setGender] = useState(onboardingDraft.gender || "Prefer not to say");
  const [bodyStructure, setBodyStructure] = useState(onboardingDraft.bodyStructure || "Average");

  function continueNext() {
    setOnboardingDraft({
      height,
      heightUnit,
      weight,
      age,
      gender,
      bodyStructure
    });
    navigation.replace("SkinTone");
  }

  return (
    <OnboardingScreen
      kicker="Body profile"
      title="Tell Us About Yourself"
      subtitle="These details sharpen sizing, shape prediction, and fit recommendations inside the try-on engine."
      progress={<ProgressRail current={3} total={5} />}
    >
      <GlassCard>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Height</Text>
          <View style={styles.unitRow}>
            <ChoiceChip title="cm" active={heightUnit === "cm"} onPress={() => setHeightUnit("cm")} />
            <ChoiceChip title="ft" active={heightUnit === "ft"} onPress={() => setHeightUnit("ft")} />
          </View>
        </View>
        <FloatingField label={heightUnit === "cm" ? "Height in cm" : "Height in ft"} placeholder={heightUnit === "cm" ? "172" : "5.7"} keyboardType="decimal-pad" value={height} onChangeText={setHeight} />
        <FloatingField label="Weight" placeholder="64" keyboardType="decimal-pad" value={weight} onChangeText={setWeight} />
        <FloatingField label="Age" placeholder="26" keyboardType="number-pad" value={age} onChangeText={setAge} />

        <View style={styles.sectionGap}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Gender</Text>
          <View style={styles.chipGrid}>
            {genders.map((item) => (
              <ChoiceChip key={item} title={item} active={gender === item} onPress={() => setGender(item)} />
            ))}
          </View>
        </View>

        <View style={styles.sectionGap}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Body structure</Text>
          <View style={styles.bodyGrid}>
            {bodyTypes.map((item) => {
              const active = bodyStructure === item;
              return (
                <Pressable key={item} onPress={() => setBodyStructure(item)} style={[styles.bodyCard, { borderColor: active ? colors.primary : colors.border, backgroundColor: active ? "rgba(124,58,237,0.16)" : colors.surfaceMuted }]}> 
                  <View style={[styles.bodySilhouette, { backgroundColor: active ? colors.primary : colors.textMuted }]}>
                    <Ionicons name="body-outline" size={24} color="white" />
                  </View>
                  <Text style={[styles.bodyText, { color: active ? colors.text : colors.textMuted }]}>{item}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </GlassCard>

      <GlassCard>
        <View style={styles.aiNote}>
          <Ionicons name="sparkles" size={18} color={colors.primary} />
          <Text style={[styles.aiText, { color: colors.text }]}>AI uses these measurements to estimate drape, fit, and garment breakpoints.</Text>
        </View>
      </GlassCard>

      <PrimaryAction title="Continue" onPress={continueNext} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.sm
  },
  unitRow: {
    flexDirection: "row",
    gap: 8
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: -0.1,
    marginBottom: spacing.sm
  },
  sectionGap: {
    marginTop: spacing.sm
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  bodyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  bodyCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    flexBasis: "48%",
    minHeight: 128,
    padding: spacing.md
  },
  bodySilhouette: {
    alignItems: "center",
    borderRadius: 999,
    height: 56,
    justifyContent: "center",
    width: 56
  },
  bodyText: {
    fontSize: 13,
    fontWeight: "900",
    marginTop: spacing.sm
  },
  aiNote: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10
  },
  aiText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 18
  }
});
