import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { feedPosts } from "../data/mockData";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

export function FeedScreen() {
  const { colors } = useAppTheme();

  return (
    <AppScreen contentStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Style feed</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>
        Ranked by skin tone match, style similarity, trend velocity, and vote score.
      </Text>
      {feedPosts.map((post) => (
        <View key={post.id} style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.authorRow}>
            <Image source={{ uri: post.avatarUrl }} style={styles.avatar} />
            <View>
              <Text style={[styles.username, { color: colors.text }]}>{post.username}</Text>
              <Text style={[styles.tags, { color: colors.textMuted }]}>
                {post.occasion} · {post.style}
              </Text>
            </View>
          </View>
          <Image source={{ uri: post.imageUrl }} style={styles.postImage} />
          <Text style={[styles.caption, { color: colors.text }]}>{post.caption}</Text>
          <View style={styles.voteRow}>
            <Vote label="Slay" value={post.votes.slay} />
            <Vote label="Mid" value={post.votes.mid} />
            <Vote label="Nah" value={post.votes.nah} />
          </View>
        </View>
      ))}
    </AppScreen>
  );
}

function Vote({ label, value }: { label: string; value: number }) {
  const { colors } = useAppTheme();

  return (
    <Pressable style={[styles.voteButton, { backgroundColor: colors.surfaceMuted }]}>
      <Text style={[styles.voteText, { color: colors.text }]}>{label}</Text>
      <Text style={[styles.voteCount, { color: colors.textMuted }]}>{value}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: 120
  },
  title: {
    fontSize: 30,
    fontWeight: "900"
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: spacing.md,
    marginTop: 6
  },
  card: {
    borderRadius: radii.xl,
    marginBottom: spacing.md,
    overflow: "hidden"
  },
  authorRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    padding: spacing.md
  },
  avatar: {
    borderRadius: 22,
    height: 44,
    width: 44
  },
  username: {
    fontSize: 15,
    fontWeight: "900"
  },
  tags: {
    fontSize: 13,
    marginTop: 2
  },
  postImage: {
    aspectRatio: 0.9,
    width: "100%"
  },
  caption: {
    fontSize: 15,
    lineHeight: 21,
    padding: spacing.md
  },
  voteRow: {
    flexDirection: "row",
    gap: spacing.sm,
    padding: spacing.md,
    paddingTop: 0
  },
  voteButton: {
    alignItems: "center",
    borderRadius: radii.md,
    flex: 1,
    paddingVertical: spacing.sm
  },
  voteText: {
    fontWeight: "900"
  },
  voteCount: {
    fontSize: 12,
    marginTop: 2
  }
});
