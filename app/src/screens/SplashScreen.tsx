import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { RootStackParamList } from "../navigation/types";
import { GlassCard, HeroChip, OnboardingScreen, PrimaryAction, useFadeIn } from "../components/onboarding/OnboardingKit";
import { spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

type Props = NativeStackScreenProps<RootStackParamList, "Splash">;

export function SplashScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const fade = useFadeIn();

  return (
    <OnboardingScreen
      kicker="OutFyt"
      title="Try fashion before you buy"
      subtitle="A premium AI fashion platform for virtual try-ons, avatar setup, and styling that feels built for a modern luxury app."
      hero={
        <Animated.View style={[styles.hero, fade]}>
          <View style={styles.heroGlow} />
          <GlassCard style={styles.heroCard}>
            <View style={styles.heroRow}>
              <View style={[styles.brandMark, { borderColor: colors.border }]}> 
                <Text style={styles.brandLetter}>O</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.brandTitle, { color: colors.text }]}>OutFyt</Text>
                <Text style={[styles.brandSubtitle, { color: colors.textMuted }]}>AI fashion studio</Text>
              </View>
              <HeroChip label="Premium beta" />
            </View>
            <View style={styles.metricsRow}>
              <View style={styles.metric}>
                <Text style={[styles.metricValue, { color: colors.text }]}>3D</Text>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Avatar scan</Text>
              </View>
              <View style={styles.metric}>
                <Text style={[styles.metricValue, { color: colors.text }]}>AI</Text>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Fit engine</Text>
              </View>
              <View style={styles.metric}>
                <Text style={[styles.metricValue, { color: colors.text }]}>24/7</Text>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Try-on flow</Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>
      }
    >
      <GlassCard>
        <View style={styles.copyBlock}>
          <Text style={[styles.copyTitle, { color: colors.text }]}>A luxury onboarding built for fashion-tech.</Text>
          <Text style={[styles.copyBody, { color: colors.textMuted }]}>Glassy surfaces, glowing gradients, and a fast setup flow designed to feel like Apple meets Zara meets Instagram.</Text>
        </View>
        <PrimaryAction title="Get Started" onPress={() => navigation.replace("Login")} />
      </GlassCard>

      <View style={styles.footerRow}>
        <View style={[styles.footerPill, { borderColor: colors.border, backgroundColor: colors.surface }]}>
          <Ionicons name="flash-outline" size={16} color={colors.primary} />
          <Text style={[styles.footerPillText, { color: colors.text }]}>Fast onboarding</Text>
        </View>
        <View style={[styles.footerPill, { borderColor: colors.border, backgroundColor: colors.surface }]}>
          <Ionicons name="shield-checkmark-outline" size={16} color={colors.primary} />
          <Text style={[styles.footerPillText, { color: colors.text }]}>Secure by design</Text>
        </View>
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginBottom: spacing.sm
  },
  heroGlow: {
    backgroundColor: "rgba(124,58,237,0.22)",
    borderRadius: 36,
    height: 180,
    left: 24,
    position: "absolute",
    top: 14,
    width: "78%"
  },
  heroCard: {
    marginTop: 40
  },
  heroRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm
  },
  brandMark: {
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 1,
    height: 52,
    justifyContent: "center",
    width: 52
  },
  brandLetter: {
    color: "white",
    fontSize: 22,
    fontWeight: "900"
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: -0.4
  },
  brandSubtitle: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: 2
  },
  metricsRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.lg
  },
  metric: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderRadius: 18,
    padding: spacing.md
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "900"
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 4
  },
  copyBlock: {
    marginBottom: spacing.md
  },
  copyTitle: {
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: -0.2,
    lineHeight: 24
  },
  copyBody: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.xs
  },
  footerRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.md
  },
  footerPill: {
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    minHeight: 48,
    paddingHorizontal: spacing.sm
  },
  footerPillText: {
    fontSize: 12,
    fontWeight: "800"
  }
});
