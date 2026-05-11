import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { fetchAvatarProfile, loginUser } from "../services/aiApi";
import { useAppStore } from "../store/useAppStore";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";
import { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const { signupForm, setSignupForm, signIn, setAvatar } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin() {
    if (!signupForm.emailOrPhone || !signupForm.password) {
      setError("Enter your contact and password.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await loginUser({
        emailOrPhone: signupForm.emailOrPhone,
        password: signupForm.password
      });
      signIn({
        userId: response.userId,
        name: response.name,
        emailOrPhone: response.emailOrPhone,
        token: response.token
      });

      if (response.avatarStatus === "ready") {
        const profile = await fetchAvatarProfile(response.userId);
        setAvatar(profile);
        navigation.replace("MainTabs");
      } else {
        navigation.replace("AvatarIntro");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not log in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppScreen>
      <View style={styles.hero}>
        <Text style={[styles.kicker, { color: colors.primary }]}>Welcome back</Text>
        <Text style={[styles.title, { color: colors.text }]}>Log in to your style profile</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>Return to your avatar, try-on history, and saved looks.</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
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

        <Pressable onPress={handleLogin} style={[styles.primaryButton, { backgroundColor: colors.primary }]}>
          {loading ? <ActivityIndicator color="white" /> : <Text style={styles.primaryText}>Log in</Text>}
        </Pressable>

        <Pressable onPress={() => navigation.navigate("SignUp")}>
          <Text style={[styles.link, { color: colors.textMuted }]}>New here? Create an account</Text>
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