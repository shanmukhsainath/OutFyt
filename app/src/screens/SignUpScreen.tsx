import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { signupUser } from "../services/aiApi";
import { useAppStore } from "../store/useAppStore";
import { spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";
import { RootStackParamList } from "../navigation/types";
import { FloatingField, GlassCard, OnboardingScreen, PrimaryAction, SecondaryAction } from "../components/onboarding/OnboardingKit";

type Props = NativeStackScreenProps<RootStackParamList, "SignUp">;

export function SignUpScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const { signIn, setOnboardingDraft } = useAppStore();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignUp() {
    if (!fullName.trim() || !email.trim() || !phone.trim() || !password.trim() || !confirmPassword.trim()) {
      setError("Fill in all fields to continue.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await signupUser({ name: fullName, emailOrPhone: email, password });
      signIn({
        userId: response.userId,
        name: response.name,
        emailOrPhone: response.emailOrPhone,
        token: response.token
      });
      setOnboardingDraft({ fullName, email, phone, password });
      navigation.replace("AvatarSetup");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <OnboardingScreen
      kicker="Create account"
      title="Join OutFyt"
      subtitle="Create your account, then move directly into AI avatar setup so the app feels fast and premium."
    >
      <GlassCard>
        <FloatingField label="Full Name" placeholder="Alex Morgan" value={fullName} onChangeText={setFullName} />
        <FloatingField label="Email" placeholder="alex@outfyt.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <FloatingField label="Phone Number" placeholder="+1 (555) 000-0000" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <FloatingField label="Password" placeholder="Create a password" secureTextEntry value={password} onChangeText={setPassword} />
        <FloatingField label="Confirm Password" placeholder="Repeat your password" secureTextEntry value={confirmPassword} onChangeText={setConfirmPassword} />

        {error ? <Text style={[styles.error, { color: colors.warning }]}>{error}</Text> : null}

        <PrimaryAction title={loading ? "Creating account..." : "Create Account"} onPress={handleSignUp} disabled={loading} />

        <View style={styles.socialStack}>
          <SecondaryAction title="Continue with Google" onPress={() => Alert.alert("Google sign-up", "Wire this to Firebase Authentication.")} />
          <SecondaryAction title="Continue with Apple" onPress={() => Alert.alert("Apple sign-up", "Wire this to Sign in with Apple.")} />
        </View>

        <View style={styles.linkRow}>
          <Text style={[styles.linkText, { color: colors.textMuted }]}>Already have an account?</Text>
          <Pressable onPress={() => navigation.replace("Login")}>
            <Text style={[styles.linkAction, { color: colors.primary }]}>Login</Text>
          </Pressable>
        </View>
      </GlassCard>

      <View style={styles.badgeRow}>
        <View style={[styles.badge, { borderColor: colors.border, backgroundColor: colors.surface }]}>
          <Ionicons name="camera-outline" size={16} color={colors.primary} />
          <Text style={[styles.badgeText, { color: colors.text }]}>Auto redirect to setup</Text>
        </View>
        <View style={[styles.badge, { borderColor: colors.border, backgroundColor: colors.surface }]}>
          <Ionicons name="cloud-upload-outline" size={16} color={colors.primary} />
          <Text style={[styles.badgeText, { color: colors.text }]}>Firebase-ready auth</Text>
        </View>
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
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