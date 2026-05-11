import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

export function PostScreen() {
  const { colors } = useAppTheme();

  return (
    <AppScreen contentStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Create post</Text>
      <View style={[styles.upload, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
        <Text style={[styles.uploadText, { color: colors.text }]}>Upload outfit or AI try-on</Text>
      </View>
      <View style={styles.segmentRow}>
        <Pressable style={[styles.segment, { backgroundColor: colors.primary }]}>
          <Text style={styles.segmentActive}>AI try-on</Text>
        </Pressable>
        <Pressable style={[styles.segment, { backgroundColor: colors.surface }]}>
          <Text style={[styles.segmentText, { color: colors.text }]}>Real outfit</Text>
        </Pressable>
      </View>
      <TextInput
        placeholder="Caption"
        placeholderTextColor={colors.textMuted}
        multiline
        style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]}
      />
      <View style={styles.tagRow}>
        {["College", "Brunch", "Street", "Minimal"].map((tag) => (
          <View key={tag} style={[styles.tag, { backgroundColor: colors.surface }]}>
            <Text style={[styles.tagText, { color: colors.text }]}>{tag}</Text>
          </View>
        ))}
      </View>
      <Pressable
        onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}
        style={[styles.button, { backgroundColor: colors.primary }]}
      >
        <Text style={styles.buttonText}>Preview and post</Text>
      </Pressable>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: 120
  },
  title: {
    fontSize: 30,
    fontWeight: "900",
    marginBottom: spacing.md
  },
  upload: {
    alignItems: "center",
    borderRadius: radii.xl,
    borderStyle: "dashed",
    borderWidth: 1,
    height: 280,
    justifyContent: "center"
  },
  uploadText: {
    fontSize: 18,
    fontWeight: "900"
  },
  segmentRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.md
  },
  segment: {
    alignItems: "center",
    borderRadius: 999,
    flex: 1,
    paddingVertical: spacing.sm
  },
  segmentActive: {
    color: "white",
    fontWeight: "900"
  },
  segmentText: {
    fontWeight: "900"
  },
  input: {
    borderRadius: radii.lg,
    fontSize: 16,
    minHeight: 120,
    marginTop: spacing.md,
    padding: spacing.md,
    textAlignVertical: "top"
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.md
  },
  tag: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  tagText: {
    fontWeight: "800"
  },
  button: {
    alignItems: "center",
    borderRadius: radii.lg,
    marginTop: spacing.lg,
    paddingVertical: spacing.md
  },
  buttonText: {
    color: "white",
    fontWeight: "900"
  }
});
