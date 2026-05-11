import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { signupUser } from "../services/aiApi";
import { useAppStore } from "../store/useAppStore";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";
import { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "SignUp">;

export function SignUpScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const { signupForm, setSignupForm, signIn } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignUp() {
    if (!signupForm.name || !signupForm.emailOrPhone || !signupForm.password) {
      setError("Fill in your name, contact, and password to continue.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await signupUser(signupForm);
      signIn({
        userId: response.userId,
        name: response.name,
        emailOrPhone: response.emailOrPhone,
        token: response.token
      });
      navigation.replace("AvatarIntro");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppScreen>
      <View style={styles.hero}>
        <Text style={[styles.kicker, { color: colors.primary }]}>OutFyt Studio</Text>
        <Text style={[styles.title, { color: colors.text }]}>Create your account</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>Start with signup, then build your AI avatar before you shop.</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
        <TextInput
          placeholder="Full name"
          placeholderTextColor={colors.textMuted}
          value={signupForm.name}
          onChangeText={(value) => setSignupForm({ name: value })}
          style={[styles.input, { color: colors.text, borderColor: colors.border }]}
        />
        <TextInput
          placeholder="Email or phone"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
          value={signupForm.emailOrPhone}
          onChangeText={(value) => setSignupForm({ emailOrPhone: value })}
          style={[styles.input, { color: colors.text, borderColor: colors.border }]}
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          value={signupForm.password}
          onChangeText={(value) => setSignupForm({ password: value })}
          style={[styles.input, { color: colors.text, borderColor: colors.border }]}
        />

        {error ? <Text style={[styles.error, { color: colors.warning }]}>{error}</Text> : null}

        <Pressable onPress={handleSignUp} style={[styles.primaryButton, { backgroundColor: colors.primary }]}>
          {loading ? <ActivityIndicator color="white" /> : <Text style={styles.primaryText}>Sign up</Text>}
        </Pressable>

        <Pressable onPress={() => navigation.navigate("Login")}>
          <Text style={[styles.link, { color: colors.textMuted }]}>Already have an account? Log in</Text>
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
  input: {
    borderRadius: radii.lg,
    borderWidth: 1,
    fontSize: 16,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 14
  },
  error: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: spacing.sm
  },
  primaryButton: {
    alignItems: "center",
    borderRadius: 999,
    height: 52,
    justifyContent: "center",
    marginTop: spacing.xs
  },
  primaryText: {
    color: "white",
    fontSize: 16,
    fontWeight: "900"
  },
  link: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: spacing.md,
    textAlign: "center"
  }
});