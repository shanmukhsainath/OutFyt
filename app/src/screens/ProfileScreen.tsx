import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { useAppStore } from "../store/useAppStore";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

export function ProfileScreen() {
  const { colors } = useAppTheme();
  const { auth, avatar, cart, tryOnResults, signOut } = useAppStore();

  if (!auth) {
    return (
      <AppScreen contentStyle={styles.content}>
        <Text style={[styles.name, { color: colors.text }]}>No profile yet</Text>
        <Text style={[styles.meta, { color: colors.textMuted }]}>Sign up or log in to create your AI avatar and save try-ons.</Text>
      </AppScreen>
    );
  }

  return (
    <AppScreen contentStyle={styles.content}>
      <View style={[styles.avatar, { backgroundColor: colors.surfaceMuted }]}>
        <Text style={[styles.avatarText, { color: colors.primary }]}>{auth.name.slice(0, 1).toUpperCase()}</Text>
      </View>
      <Text style={[styles.name, { color: colors.text }]}>{auth.name}</Text>
      <Text style={[styles.meta, { color: colors.textMuted }]}>
        {avatar?.skinToneLabel ?? "unknown"} undertone · {avatar?.heightCm ?? "-"} cm · avatar {avatar?.avatarStatus ?? "not_started"}
      </Text>
      <View style={styles.grid}>
        {[
          ["Try-ons", `${tryOnResults.length}`],
          ["Saved looks", `${tryOnResults.length}`],
          ["Orders", `${cart.length}`],
          ["Height", `${avatar?.heightCm ?? "-"} cm`]
        ].map(([label, value]) => (
          <View key={label} style={[styles.stat, { backgroundColor: colors.surface }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
          </View>
        ))}
      </View>
      <Pressable style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Style preferences</Text>
        <Text style={[styles.cardBody, { color: colors.textMuted }]}> 
          {avatar?.preference ? `${avatar.preference} palette selected for your avatar.` : "No style preference selected yet."}
        </Text>
      </Pressable>

      <Pressable onPress={signOut} style={[styles.card, { backgroundColor: colors.surface }]}> 
        <Text style={[styles.cardTitle, { color: colors.text }]}>Sign out</Text>
        <Text style={[styles.cardBody, { color: colors.textMuted }]}>Return to signup and login.</Text>
      </Pressable>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: "center",
    padding: spacing.md,
    paddingBottom: 120
  },
  avatar: {
    alignItems: "center",
    borderRadius: 52,
    height: 104,
    justifyContent: "center",
    marginTop: spacing.md,
    width: 104
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "900"
  },
  name: {
    fontSize: 28,
    fontWeight: "900",
    marginTop: spacing.md
  },
  meta: {
    fontSize: 14,
    marginTop: 6,
    textAlign: "center"
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.lg
  },
  stat: {
    borderRadius: radii.lg,
    padding: spacing.md,
    width: "48%"
  },
  statValue: {
    fontSize: 24,
    fontWeight: "900"
  },
  statLabel: {
    fontSize: 13,
    marginTop: 4
  },
  card: {
    borderRadius: radii.xl,
    marginTop: spacing.md,
    padding: spacing.lg,
    width: "100%"
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "900"
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: spacing.sm
  }
});
