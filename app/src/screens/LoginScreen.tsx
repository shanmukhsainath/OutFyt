import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { fetchAvatarProfile, loginUser } from "../services/aiApi";
import { useAppStore } from "../store/useAppStore";
import { spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";
import { RootStackParamList } from "../navigation/types";
import { FloatingField, GlassCard, OnboardingScreen, PrimaryAction, SecondaryAction } from "../components/onboarding/OnboardingKit";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const { signIn, setAvatar } = useAppStore();
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin() {
    if (!emailOrPhone.trim() || !password.trim()) {
      setError("Enter your email or phone and password.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await loginUser({ emailOrPhone, password });
      signIn({
        userId: response.userId,
        name: response.name,
        emailOrPhone: response.emailOrPhone,
        token: response.token
      });

      const profile = await fetchAvatarProfile(response.userId).catch(() => null);
      if (profile) {
        setAvatar(profile);
      }

      navigation.replace(response.avatarStatus === "ready" ? "MainTabs" : "AvatarSetup");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not log in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <OnboardingScreen
      kicker="Welcome back"
      title="Log in to your style profile"
      subtitle="Return to your avatar, try-on history, and saved looks."
      progress={<View style={styles.progressStub} />}
    >
      <GlassCard>
        <FloatingField label="Email" placeholder="style@outfyt.com" value={emailOrPhone} onChangeText={setEmailOrPhone} autoCapitalize="none" keyboardType="email-address" />
        <FloatingField label="Password" placeholder="Enter your password" secureTextEntry value={password} onChangeText={setPassword} />

        <Pressable onPress={() => Alert.alert("Forgot password", "Connect Firebase password reset here.")}>
          <Text style={[styles.forgot, { color: colors.textMuted }]}>Forgot Password?</Text>
        </Pressable>

        {error ? <Text style={[styles.error, { color: colors.warning }]}>{error}</Text> : null}

        <PrimaryAction title={loading ? "Logging in..." : "Login"} onPress={handleLogin} disabled={loading} />

        <View style={styles.socialStack}>
          <SecondaryAction title="Continue with Google" onPress={() => Alert.alert("Google sign-in", "Wire this to Firebase Authentication.")} />
          <SecondaryAction title="Continue with Apple" onPress={() => Alert.alert("Apple sign-in", "Wire this to Sign in with Apple.")} />
        </View>

        <View style={styles.linkRow}>
          <Text style={[styles.linkText, { color: colors.textMuted }]}>Don’t have an account?</Text>
          <Pressable onPress={() => navigation.replace("SignUp")}>
            <Text style={[styles.linkAction, { color: colors.primary }]}>Sign Up</Text>
          </Pressable>
        </View>
      </GlassCard>

      <View style={styles.badgeRow}>
        <View style={[styles.badge, { borderColor: colors.border, backgroundColor: colors.surface }]}>
          <Ionicons name="sparkles" size={16} color={colors.primary} />
          <Text style={[styles.badgeText, { color: colors.text }]}>Fashion-tech aesthetic</Text>
        </View>
        <View style={[styles.badge, { borderColor: colors.border, backgroundColor: colors.surface }]}>
          <Ionicons name="lock-closed-outline" size={16} color={colors.primary} />
          <Text style={[styles.badgeText, { color: colors.text }]}>Secure authentication</Text>
        </View>
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  progressStub: {
    height: 6
  },
  forgot: {
    fontSize: 13,
    fontWeight: "800",
    marginBottom: spacing.sm,
    textAlign: "right"
  },
  error: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: spacing.sm
  },
  socialStack: {
    gap: spacing.sm,
    marginTop: spacing.md
  },
  linkRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    marginTop: spacing.lg
  },
  linkText: {
    fontSize: 13,
    fontWeight: "700"
  },
  linkAction: {
    fontSize: 13,
    fontWeight: "900"
  },
  badgeRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.lg
  },
  badge: {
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
  badgeText: {
    fontSize: 12,
    fontWeight: "800"
  }
});