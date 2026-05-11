import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { AppScreen } from "../components/AppScreen";
import { RootStackParamList } from "../navigation/types";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

type Props = NativeStackScreenProps<RootStackParamList, "OrderTracking">;

const steps = ["Shop accepted", "Packed", "Partner assigned", "On the way", "Delivered"];

export function OrderTrackingScreen({ route }: Props) {
  const { colors } = useAppTheme();

  return (
    <AppScreen contentStyle={styles.content}>
      <View style={[styles.mapMock, { backgroundColor: colors.surfaceMuted }]}>
        <Text style={[styles.mapText, { color: colors.text }]}>Live delivery map</Text>
        <Text style={[styles.mapSub, { color: colors.textMuted }]}>Order {route.params.orderId}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.title, { color: colors.text }]}>Arriving in 42 minutes</Text>
        <Text style={[styles.meta, { color: colors.textMuted }]}>Urban Thread Co. is packing your fit now.</Text>
        <View style={styles.timeline}>
          {steps.map((step, index) => (
            <Animated.View key={step} entering={FadeInDown.delay(index * 80)} style={styles.stepRow}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: index <= 1 ? colors.primary : colors.surfaceMuted }
                ]}
              />
              <Text style={[styles.stepText, { color: colors.text }]}>{step}</Text>
            </Animated.View>
          ))}
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: 120
  },
  mapMock: {
    alignItems: "center",
    borderRadius: radii.xl,
    height: 300,
    justifyContent: "center"
  },
  mapText: {
    fontSize: 26,
    fontWeight: "900"
  },
  mapSub: {
    fontSize: 14,
    marginTop: 8
  },
  card: {
    borderRadius: radii.xl,
    marginTop: spacing.md,
    padding: spacing.lg
  },
  title: {
    fontSize: 24,
    fontWeight: "900"
  },
  meta: {
    fontSize: 14,
    marginTop: 6
  },
  timeline: {
    gap: spacing.md,
    marginTop: spacing.lg
  },
  stepRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md
  },
  dot: {
    borderRadius: 8,
    height: 16,
    width: 16
  },
  stepText: {
    fontSize: 16,
    fontWeight: "800"
  }
});
