import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { saveAvatarProfile } from "../services/aiApi";
import { useAppStore } from "../store/useAppStore";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";
import { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "AvatarProfile">;

const preferenceOptions = ["neutral", "warm", "cool"];

export function AvatarProfileScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const { auth, avatar, selectedPreference, setSelectedPreference, setAvatar } = useAppStore();
  const [heightCm, setHeightCm] = useState(String(avatar?.heightCm ?? 172));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSaveProfile() {
    if (!auth) {
      navigation.replace("SignUp");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const result = await saveAvatarProfile({
        userId: auth.userId,
        heightCm: Number(heightCm),
        preference: selectedPreference
      });
      setAvatar(result);
      navigation.replace("MainTabs", { screen: "Home" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save avatar profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppScreen>
      <View style={styles.hero}>
        <Text style={[styles.title, { color: colors.text }]}>Complete your avatar profile</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>Add height and a style preference so product try-ons can adapt to your body shape.</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
        <Text style={[styles.label, { color: colors.text }]}>Height in cm</Text>
        <TextInput
          keyboardType="number-pad"
          value={heightCm}
          onChangeText={setHeightCm}
          style={[styles.input, { color: colors.text, borderColor: colors.border }]}
        />

        <Text style={[styles.label, { color: colors.text }]}>Color preference</Text>
        <View style={styles.optionRow}>
          {preferenceOptions.map((option) => {
            const active = selectedPreference === option;
            return (
              <Pressable
                key={option}
                onPress={() => setSelectedPreference(option)}
                style={[
                  styles.option,
                  { backgroundColor: active ? colors.primary : colors.surfaceMuted, borderColor: colors.border }
                ]}
              >
                <Text style={[styles.optionText, { color: active ? "white" : colors.text }]}>{option}</Text>
              </Pressable>
            );
          })}
        </View>

        {error ? <Text style={[styles.error, { color: colors.warning }]}>{error}</Text> : null}

        <Pressable onPress={handleSaveProfile} style={[styles.primaryButton, { backgroundColor: colors.primary }]}> 
          {loading ? <ActivityIndicator color="white" /> : <Text style={styles.primaryText}>Save profile</Text>}
        </Pressable>

        <Text style={[styles.summary, { color: colors.textMuted }]}>If you have not scanned yet, go back and capture your face + body first.</Text>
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
  title: {
    fontSize: 32,
    fontWeight: "900",
    lineHeight: 36
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.sm
  },
  card: {
    borderRadius: radii.xl,
    borderWidth: 1,
    marginHorizontal: spacing.md,
    padding: spacing.lg
  },
  label: {
    fontSize: 14,
    fontWeight: "800",
    marginBottom: spacing.sm,
    marginTop: spacing.sm
  },
  input: {
    borderRadius: radii.lg,
    borderWidth: 1,
    fontSize: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: 14
  },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  option: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 10
  },
  optionText: {
    fontSize: 13,
    fontWeight: "900",
    textTransform: "capitalize"
  },
  error: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: spacing.md
  },
  primaryButton: {
    alignItems: "center",
    borderRadius: 999,
    height: 52,
    justifyContent: "center",
    marginTop: spacing.lg
  },
  primaryText: {
    color: "white",
    fontSize: 16,
    fontWeight: "900"
  },
  summary: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: spacing.md,
    textAlign: "center"
  }
});