import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

export function SkeletonRow() {
  const { colors } = useAppTheme();

  return (
    <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.row}>
      {[0, 1, 2].map((item) => (
        <View key={item} style={[styles.card, { backgroundColor: colors.surfaceMuted }]} />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: spacing.md,
    paddingHorizontal: spacing.md
  },
  card: {
    borderRadius: radii.lg,
    height: 160,
    width: 140
  }
});
