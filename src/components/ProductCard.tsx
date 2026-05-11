import { ImageBackground, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { Product } from "../types/domain";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

type ProductCardProps = {
  product: Product;
  onPress: () => void;
};

export function ProductCard({ product, onPress }: ProductCardProps) {
  const { colors } = useAppTheme();

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, { opacity: pressed ? 0.88 : 1 }]}>
      <ImageBackground source={{ uri: product.imageUrl }} imageStyle={styles.image} style={styles.imageWrap}>
        <LinearGradient colors={["transparent", "rgba(0,0,0,0.72)"]} style={styles.gradient}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{product.deliveryMinutes} min</Text>
          </View>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.meta}>
            Rs {product.price} · {product.stock} in stock
          </Text>
        </LinearGradient>
      </ImageBackground>
      <View style={[styles.tryStrip, { backgroundColor: colors.surface }]}>
        <Text style={[styles.tryText, { color: colors.primary }]}>Try with AI</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    marginRight: spacing.md,
    overflow: "hidden",
    width: 214
  },
  imageWrap: {
    height: 278,
    justifyContent: "flex-end"
  },
  image: {
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg
  },
  gradient: {
    flex: 1,
    justifyContent: "flex-end",
    padding: spacing.md
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    position: "absolute",
    right: 12,
    top: 12
  },
  badgeText: {
    color: "#141217",
    fontSize: 12,
    fontWeight: "800"
  },
  name: {
    color: "white",
    fontSize: 18,
    fontWeight: "900"
  },
  meta: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 13,
    marginTop: 4
  },
  tryStrip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  tryText: {
    fontSize: 13,
    fontWeight: "900",
    textTransform: "uppercase"
  }
});
