import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { useAppStore } from "../store/useAppStore";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";
import { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "AvatarIntro">;

export function AvatarIntroScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const { auth } = useAppStore();

  return (
    <AppScreen>
      <View style={styles.hero}>
        <Text style={[styles.kicker, { color: colors.primary }]}>Create your AI avatar</Text>
        <Text style={[styles.title, { color: colors.text }]}>Let&apos;s create your AI avatar for perfect outfit try-ons</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>We’ll guide you through permission, scan, body details, and profile save before you shop.</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
        <Text style={[styles.step, { color: colors.text }]}>1. Permission-first camera access</Text>
        <Text style={[styles.step, { color: colors.text }]}>2. Face and body scan with AI analysis</Text>
        <Text style={[styles.step, { color: colors.text }]}>3. Add height and style preference</Text>
        <Text style={[styles.step, { color: colors.text }]}>4. Save avatar and unlock try-on</Text>

        <Pressable
          onPress={() => navigation.navigate(auth ? "AvatarPermission" : "Login")}
          style={[styles.primaryButton, { backgroundColor: colors.primary }]}
        > 
          <Text style={styles.primaryText}>{auth ? "Start avatar setup" : "Sign in to continue"}</Text>
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg
  },
  kicker: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.4,
    textTransform: "uppercase"
  },
  title: {
    fontSize: 34,
    fontWeight: "900",
    lineHeight: 38,
    marginTop: spacing.xs
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.sm,
    maxWidth: 340
  },
  card: {
    borderRadius: radii.xl,
    borderWidth: 1,
    marginHorizontal: spacing.md,
    padding: spacing.lg
  },
  step: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: spacing.sm
  },
  primaryButton: {
    alignItems: "center",
    borderRadius: 999,
    height: 52,
    justifyContent: "center",
    marginTop: spacing.md
  },
  primaryText: {
    color: "white",
    fontSize: 16,
    fontWeight: "900"
  }
});