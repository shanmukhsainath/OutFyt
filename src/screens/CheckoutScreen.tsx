import { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { products, shops } from "../data/mockData";
import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

type Props = NativeStackScreenProps<RootStackParamList, "Checkout">;

export function CheckoutScreen({ route, navigation }: Props) {
  const { colors } = useAppTheme();
  const product = products.find((item) => item.id === route.params.productId) ?? products[0];
  const shop = shops.find((item) => item.id === product.shopId) ?? shops[0];
  const { selectedSize } = useAppStore();
  const deliveryFee = product.deliveryMinutes <= 60 ? 49 : 29;
  const total = product.price + deliveryFee;

  return (
    <AppScreen contentStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Order summary</Text>
        <Text style={[styles.title, { color: colors.text }]}>{product.name}</Text>
        <Text style={[styles.meta, { color: colors.textMuted }]}>Size {selectedSize} · {shop.name}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Quick delivery</Text>
        <Text style={[styles.title, { color: colors.text }]}>Arrives in {product.deliveryMinutes} mins</Text>
        <Text style={[styles.meta, { color: colors.textMuted }]}>
          Matched to {shop.locality} inventory using distance, stock, and courier availability.
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <PriceRow label="Item" value={`Rs ${product.price}`} />
        <PriceRow label="Delivery" value={`Rs ${deliveryFee}`} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <PriceRow label="Total" value={`Rs ${total}`} strong />
      </View>

      <Pressable
        onPress={() => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          navigation.replace("OrderTracking", { orderId: "ord_60min_2049" });
        }}
        style={[styles.payButton, { backgroundColor: colors.primary }]}
      >
        <Text style={styles.payText}>Pay with Razorpay / Stripe</Text>
      </Pressable>
    </AppScreen>
  );
}

function PriceRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.priceRow}>
      <Text style={[styles.priceLabel, { color: strong ? colors.text : colors.textMuted }]}>{label}</Text>
      <Text style={[styles.priceValue, { color: colors.text, fontWeight: strong ? "900" : "700" }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    padding: spacing.md,
    paddingBottom: 120
  },
  card: {
    borderRadius: radii.lg,
    padding: spacing.lg
  },
  label: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    lineHeight: 26,
    marginTop: 8
  },
  meta: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8
  },
  priceLabel: {
    fontSize: 15
  },
  priceValue: {
    fontSize: 15
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.sm
  },
  payButton: {
    alignItems: "center",
    borderRadius: radii.lg,
    paddingVertical: spacing.md
  },
  payText: {
    color: "white",
    fontSize: 16,
    fontWeight: "900"
  }
});
