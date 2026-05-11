import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

const threads = [
  { id: "1", name: "Maya", last: "White sneakers make this cleaner.", unread: 2 },
  { id: "2", name: "Style AI", last: "Try charcoal cargos with the cobalt shirt.", unread: 0 },
  { id: "3", name: "Aarav", last: "Slay. Order before it sells out.", unread: 1 }
];

export function MessagesScreen() {
  const { colors } = useAppTheme();

  return (
    <AppScreen contentStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Messages</Text>
      {threads.map((thread) => (
        <View key={thread.id} style={[styles.thread, { backgroundColor: colors.surface }]}>
          <View style={[styles.initial, { backgroundColor: colors.surfaceMuted }]}>
            <Text style={[styles.initialText, { color: colors.primary }]}>{thread.name[0]}</Text>
          </View>
          <View style={styles.threadCopy}>
            <Text style={[styles.threadName, { color: colors.text }]}>{thread.name}</Text>
            <Text style={[styles.last, { color: colors.textMuted }]}>{thread.last}</Text>
          </View>
          {thread.unread ? (
            <View style={[styles.unread, { backgroundColor: colors.accent }]}>
              <Text style={styles.unreadText}>{thread.unread}</Text>
            </View>
          ) : null}
        </View>
      ))}
      <Pressable style={[styles.aiButton, { backgroundColor: colors.primary }]}>
        <Ionicons name="sparkles" color="white" size={18} />
        <Text style={styles.aiText}>AI Suggest Outfit</Text>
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
  thread: {
    alignItems: "center",
    borderRadius: radii.lg,
    flexDirection: "row",
    marginBottom: spacing.sm,
    padding: spacing.md
  },
  initial: {
    alignItems: "center",
    borderRadius: 24,
    height: 48,
    justifyContent: "center",
    width: 48
  },
  initialText: {
    fontSize: 18,
    fontWeight: "900"
  },
  threadCopy: {
    flex: 1,
    marginLeft: spacing.md
  },
  threadName: {
    fontSize: 16,
    fontWeight: "900"
  },
  last: {
    fontSize: 13,
    marginTop: 3
  },
  unread: {
    alignItems: "center",
    borderRadius: 12,
    height: 24,
    justifyContent: "center",
    width: 24
  },
  unreadText: {
    color: "white",
    fontSize: 12,
    fontWeight: "900"
  },
  aiButton: {
    alignItems: "center",
    borderRadius: radii.lg,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    marginTop: spacing.md,
    paddingVertical: spacing.md
  },
  aiText: {
    color: "white",
    fontWeight: "900"
  }
});
