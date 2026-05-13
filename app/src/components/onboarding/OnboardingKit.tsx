import { ReactNode, useEffect, useMemo, useRef } from "react";
import { Animated, Pressable, StyleProp, StyleSheet, Text, TextInput, View, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";

import { radii, spacing } from "../../theme/tokens";
import { useAppTheme } from "../../theme/useAppTheme";

export function useFadeIn(delay = 0) {
  const value = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(value, {
      toValue: 1,
      delay,
      duration: 700,
      useNativeDriver: true
    }).start();
  }, [delay, value]);

  return useMemo(
    () => ({
      opacity: value,
      transform: [
        {
          translateY: value.interpolate({
            inputRange: [0, 1],
            outputRange: [18, 0]
          })
        }
      ]
    }),
    [value]
  );
}

export function OnboardingScreen({
  children,
  kicker,
  title,
  subtitle,
  footer,
  progress,
  hero
}: {
  children: ReactNode;
  kicker?: string;
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  progress?: ReactNode;
  hero?: ReactNode;
}) {
  const { colors, isDark } = useAppTheme();

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient colors={isDark ? ["#07070A", "#14111D", "#090A10"] : ["#09080C", "#11111A", "#09080C"]} style={StyleSheet.absoluteFill} />
      <View style={styles.orbLeft} />
      <View style={styles.orbRight} />

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {progress ? <View style={styles.progressWrap}>{progress}</View> : null}

        {hero ? <View style={styles.heroWrap}>{hero}</View> : null}

        <Animated.View style={[styles.header, useFadeIn(80)]}>
          {kicker ? <Text style={[styles.kicker, { color: colors.primary }]}>{kicker}</Text> : null}
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          {subtitle ? <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text> : null}
        </Animated.View>

        <Animated.View style={[styles.body, useFadeIn(140)]}>{children}</Animated.View>

        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

export function GlassCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <BlurView intensity={26} tint="dark" style={[styles.card, style]}>
      <View style={styles.cardOverlay}>{children}</View>
    </BlurView>
  );
}

export function FloatingField({ label, ...props }: { label: string } & React.ComponentProps<typeof TextInput>) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.fieldWrap}>
      <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textMuted}
        {...props}
        style={[styles.field, { color: colors.text, borderColor: colors.border }, props.style]}
      />
    </View>
  );
}

export function PrimaryAction({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.primary,
        { backgroundColor: colors.primary, opacity: disabled ? 0.55 : pressed ? 0.9 : 1 }
      ]}
    >
      <Text style={styles.primaryText}>{title}</Text>
    </Pressable>
  );
}

export function SecondaryAction({ title, onPress }: { title: string; onPress: () => void }) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.secondary,
        { borderColor: colors.border, backgroundColor: pressed ? colors.surfaceMuted : "transparent" }
      ]}
    >
      <Text style={[styles.secondaryText, { color: colors.text }]}>{title}</Text>
    </Pressable>
  );
}

export function ChoiceChip({ title, active, onPress }: { title: string; active?: boolean; onPress: () => void }) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          borderColor: active ? colors.primary : colors.border,
          backgroundColor: active ? "rgba(124,58,237,0.2)" : pressed ? colors.surfaceMuted : "rgba(255,255,255,0.02)"
        }
      ]}
    >
      <Text style={[styles.chipText, { color: active ? colors.text : colors.textMuted }]}>{title}</Text>
    </Pressable>
  );
}

export function StepPill({ label, active }: { label: string; active?: boolean }) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.stepPill, { borderColor: active ? colors.primary : colors.border, backgroundColor: active ? "rgba(124,58,237,0.16)" : "rgba(255,255,255,0.02)" }]}>
      <Text style={[styles.stepPillText, { color: active ? colors.text : colors.textMuted }]}>{label}</Text>
    </View>
  );
}

export function ProgressRail({ current, total }: { current: number; total: number }) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.railWrap}>
      <View style={[styles.rail, { backgroundColor: colors.surfaceMuted }]}>
        <View style={[styles.railFill, { width: `${Math.min(current / total, 1) * 100}%`, backgroundColor: colors.primary }]} />
      </View>
      <Text style={[styles.railText, { color: colors.textMuted }]}>
        {current}/{total}
      </Text>
    </View>
  );
}

export function HeroChip({ label }: { label: string }) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.heroChip, { borderColor: colors.border, backgroundColor: "rgba(255,255,255,0.04)" }]}>
      <Text style={[styles.heroChipText, { color: colors.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
    paddingTop: spacing.sm
  },
  progressWrap: {
    marginBottom: spacing.md
  },
  heroWrap: {
    marginBottom: spacing.lg
  },
  header: {
    marginBottom: spacing.lg
  },
  kicker: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 2.2,
    textTransform: "uppercase"
  },
  title: {
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: -0.7,
    lineHeight: 40,
    marginTop: spacing.xs
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.sm,
    maxWidth: 380
  },
  body: {
    gap: spacing.md
  },
  footer: {
    marginTop: spacing.lg
  },
  card: {
    borderRadius: radii.xl,
    overflow: "hidden"
  },
  cardOverlay: {
    borderColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderRadius: radii.xl,
    padding: spacing.lg
  },
  fieldWrap: {
    marginBottom: spacing.sm
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 8,
    textTransform: "uppercase"
  },
  field: {
    borderRadius: radii.lg,
    borderWidth: 1,
    fontSize: 16,
    minHeight: 54,
    paddingHorizontal: spacing.md,
    paddingVertical: 14
  },
  primary: {
    alignItems: "center",
    borderRadius: 999,
    height: 54,
    justifyContent: "center",
    marginTop: spacing.xs
  },
  primaryText: {
    color: "white",
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 0.3
  },
  secondary: {
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    height: 52,
    justifyContent: "center",
    paddingHorizontal: spacing.md
  },
  secondaryText: {
    fontSize: 14,
    fontWeight: "800"
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 42,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: 10
  },
  chipText: {
    fontSize: 13,
    fontWeight: "800"
  },
  stepPill: {
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  stepPillText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.4
  },
  railWrap: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between"
  },
  rail: {
    borderRadius: 999,
    flex: 1,
    height: 8,
    overflow: "hidden"
  },
  railFill: {
    borderRadius: 999,
    height: "100%"
  },
  railText: {
    fontSize: 12,
    fontWeight: "800"
  },
  orbLeft: {
    backgroundColor: "rgba(124,58,237,0.22)",
    borderRadius: 999,
    height: 220,
    left: -90,
    position: "absolute",
    top: 140,
    width: 220
  },
  orbRight: {
    backgroundColor: "rgba(251,113,133,0.16)",
    borderRadius: 999,
    height: 180,
    position: "absolute",
    right: -70,
    top: 300,
    width: 180
  },
  heroChip: {
    alignSelf: "flex-start",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  heroChipText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.5
  }
});
