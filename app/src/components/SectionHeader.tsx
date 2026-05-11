import { StyleSheet, Text, View } from "react-native";

import { spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

type SectionHeaderProps = {
  title: string;
  action?: string;
};

export function SectionHeader({ title, action }: SectionHeaderProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.row}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {action ? <Text style={[styles.action, { color: colors.primary }]}>{action}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md
  },
  title: {
    fontSize: 20,
    fontWeight: "800"
  },
  action: {
    fontSize: 14,
    fontWeight: "700"
  }
});
