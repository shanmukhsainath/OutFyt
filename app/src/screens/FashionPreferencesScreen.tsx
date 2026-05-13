import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { ChoiceChip, GlassCard, OnboardingScreen, PrimaryAction, ProgressRail } from "../components/onboarding/OnboardingKit";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

type Props = NativeStackScreenProps<RootStackParamList, "FashionPreferences">;

const shirtSizes = ["XS", "S", "M", "L", "XL"];
const pantSizes = ["28", "30", "32", "34", "36"];
const shoeSizes = ["6", "7", "8", "9", "10", "11"];
const fits = ["Oversized", "Regular", "Slim Fit", "Streetwear", "Relaxed"];
const interests = ["Streetwear", "Casual", "Luxury", "Traditional", "Korean Fashion", "Gymwear", "Minimal", "Vintage", "Techwear"];

export function FashionPreferencesScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const { onboardingDraft, setOnboardingDraft } = useAppStore();
  const [shirtSize, setShirtSize] = useState(onboardingDraft.shirtSize || "M");
  const [pantSize, setPantSize] = useState(onboardingDraft.pantSize || "30");
  const [shoeSize, setShoeSize] = useState(onboardingDraft.shoeSize || "8");
  const [fitPreference, setFitPreference] = useState(onboardingDraft.fitPreference || "Regular");
  const [selectedInterests, setSelectedInterests] = useState<string[]>(onboardingDraft.fashionInterests || []);

  function toggleInterest(item: string) {
    setSelectedInterests((current) =>
      current.includes(item) ? current.filter((value) => value !== item) : [...current, item]
    );
  }

  function continueNext() {
    setOnboardingDraft({
      shirtSize,
      pantSize,
      shoeSize,
      fitPreference,
      fashionInterests: selectedInterests
    });
    navigation.replace("AvatarConfirm");
  }

  return (
    <OnboardingScreen
      kicker="Style intelligence"
      title="Size & fashion preferences"
      subtitle="Tell us what fits you and what you like. OutFyt will predict sizes and personalize outfit recommendations."
      progress={<ProgressRail current={5} total={5} />}
    >
      <GlassCard>
        <View style={styles.rowBlock}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Shirt size</Text>
          <View style={styles.optionRow}>
            {shirtSizes.map((item) => (
              <ChoiceChip key={item} title={item} active={shirtSize === item} onPress={() => setShirtSize(item)} />
            ))}
          </View>
        </View>

        <View style={styles.rowBlock}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Pant size</Text>
          <View style={styles.optionRow}>
            {pantSizes.map((item) => (
              <ChoiceChip key={item} title={item} active={pantSize === item} onPress={() => setPantSize(item)} />
            ))}
          </View>
        </View>

        <View style={styles.rowBlock}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Shoe size</Text>
          <View style={styles.optionRow}>
            {shoeSizes.map((item) => (
              <ChoiceChip key={item} title={item} active={shoeSize === item} onPress={() => setShoeSize(item)} />
            ))}
          </View>
        </View>

        <View style={styles.rowBlock}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Preferred fit</Text>
          <View style={styles.optionRow}>
            {fits.map((item) => (
              <ChoiceChip key={item} title={item} active={fitPreference === item} onPress={() => setFitPreference(item)} />
            ))}
          </View>
        </View>
      </GlassCard>

      <GlassCard>
        <View style={styles.bannerRow}>
          <Ionicons name="sparkles" size={18} color={colors.primary} />
          <Text style={[styles.bannerText, { color: colors.text }]}>Smart AI recommendations and auto-size prediction are now active.</Text>
        </View>
        <View style={styles.recommendationCard}>
          <Text style={[styles.recommendationTitle, { color: colors.text }]}>Recommended by AI</Text>
          <Text style={[styles.recommendationBody, { color: colors.textMuted }]}>OutFyt will prioritize {fitPreference.toLowerCase()} silhouettes, your regular sizes, and fit notes learned from your avatar scan.</Text>
        </View>
      </GlassCard>

      <GlassCard>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Fashion interests</Text>
        <View style={styles.interestGrid}>
          {interests.map((item) => {
            const active = selectedInterests.includes(item);
            return (
              <Pressable key={item} onPress={() => toggleInterest(item)} style={[styles.interestCard, { borderColor: active ? colors.primary : colors.border, backgroundColor: active ? "rgba(124,58,237,0.16)" : colors.surfaceMuted }]}> 
                <View style={[styles.interestIcon, { backgroundColor: active ? colors.primary : colors.surface }]}>
                  <Ionicons name={item === "Luxury" ? "diamond-outline" : item === "Techwear" ? "hardware-chip-outline" : "shirt-outline"} size={18} color={active ? "white" : colors.textMuted} />
                </View>
                <Text style={[styles.interestLabel, { color: colors.text }]}>{item}</Text>
              </Pressable>
            );
          })}
        </View>
      </GlassCard>

      <PrimaryAction title="Continue" onPress={continueNext} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  rowBlock: {
    marginBottom: spacing.md
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "900",
    marginBottom: spacing.sm
  },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  bannerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    marginBottom: spacing.md
  },
  bannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 19
  },
  recommendationCard: {
    borderRadius: radii.lg,
    backgroundColor: "rgba(255,255,255,0.03)",
    padding: spacing.md
  },
  recommendationTitle: {
    fontSize: 15,
    fontWeight: "900"
  },
  recommendationBody: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6
  },
  interestGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  interestCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    flexBasis: "31%",
    minHeight: 120,
    padding: spacing.sm
  },
  interestIcon: {
    alignItems: "center",
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    width: 36
  },
  interestLabel: {
    fontSize: 12,
    fontWeight: "900",
    lineHeight: 16,
    marginTop: spacing.sm
  }
});
