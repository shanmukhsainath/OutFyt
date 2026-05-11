import { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { ActivityIndicator, ImageBackground, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

import { AppScreen } from "../components/AppScreen";
import { blueShirtRecommendation, products, shops } from "../data/mockData";
import { RootStackParamList } from "../navigation/types";
import { requestTryOn } from "../services/aiApi";
import { useAppStore } from "../store/useAppStore";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

type Props = NativeStackScreenProps<RootStackParamList, "ProductDetail">;

export function ProductDetailScreen({ route, navigation }: Props) {
  const { colors } = useAppTheme();
  const product = products.find((item) => item.id === route.params.productId) ?? products[0];
  const shop = shops.find((item) => item.id === product.shopId) ?? shops[0];
  const {
    auth,
    avatar,
    tryOnEnabled,
    setTryOnEnabled,
    selectedSize,
    setSelectedSize,
    addToCart,
    addTryOnResult,
    setTryOnDraft
  } = useAppStore();
  const [loadingTryOn, setLoadingTryOn] = useState(false);
  const [tryOnError, setTryOnError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  async function handleTryAiStudio() {
    if (!auth || !avatar || avatar.avatarStatus !== "ready") {
      navigation.navigate("AvatarIntro");
      return;
    }

    try {
      setLoadingTryOn(true);
      setTryOnError(null);
      setTryOnDraft({
        productId: product.id,
        productImageUrl: product.imageUrl,
        productDescription: `${product.brand} ${product.name}`
      });
      const result = await requestTryOn({
        userId: auth.userId,
        productId: product.id,
        productImageUrl: product.imageUrl,
        productDescription: `${product.brand} ${product.name}`
      });
      addTryOnResult(result);
      setTryOnEnabled(true);
      setResultUrl(result.outputUrl);
    } catch (err) {
      setTryOnError(err instanceof Error ? err.message : "Could not generate AI try-on.");
    } finally {
      setLoadingTryOn(false);
    }
  }

  return (
    <AppScreen>
      <View style={styles.previewContainer}>
        <ImageBackground source={{ uri: product.imageUrl }} style={styles.preview} imageStyle={styles.previewImage}>
          {tryOnEnabled ? (
            <Animated.View entering={FadeIn} style={styles.aiOverlay}>
              <View style={styles.avatarSilhouette}>
                <Text style={styles.avatarLabel}>Your AI Avatar</Text>
              </View>
              <Text style={styles.fitBadge}>Fit mapped to your body shape</Text>
            </Animated.View>
          ) : null}
        </ImageBackground>
      </View>

      <View style={styles.content}>
        <View style={styles.rowBetween}>
          <View style={styles.flex}>
            <Text style={[styles.brand, { color: colors.textMuted }]}>{product.brand}</Text>
            <Text style={[styles.name, { color: colors.text }]}>{product.name}</Text>
          </View>
          <Text style={[styles.price, { color: colors.text }]}>Rs {product.price}</Text>
        </View>

        <View style={[styles.deliveryCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.deliveryTitle, { color: colors.text }]}>Fulfilled by {shop.name}</Text>
          <Text style={[styles.deliveryMeta, { color: colors.textMuted }]}>
            {shop.distanceKm} km away · delivery in {product.deliveryMinutes} mins · {product.stock} left
          </Text>
        </View>

        <View style={[styles.tryCard, { backgroundColor: colors.surface }]}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.tryTitle, { color: colors.text }]}>TRY WITH AI</Text>
              <Text style={[styles.trySub, { color: colors.textMuted }]}>Toggle between shop model and your avatar.</Text>
            </View>
            <Switch
              value={tryOnEnabled}
              onValueChange={(value) => {
                Haptics.selectionAsync();
                setTryOnEnabled(value);
              }}
              trackColor={{ false: colors.surfaceMuted, true: colors.primary }}
            />
          </View>
          <Pressable onPress={handleTryAiStudio} style={[styles.tryButton, { backgroundColor: colors.secondary }]}> 
            {loadingTryOn ? <ActivityIndicator color="white" /> : <Text style={styles.tryButtonText}>Try AI Studio</Text>}
          </Pressable>
          {tryOnError ? <Text style={[styles.tryError, { color: colors.warning }]}>{tryOnError}</Text> : null}
        </View>

        {resultUrl ? (
          <Animated.View entering={FadeInDown} style={[styles.resultCard, { backgroundColor: colors.surface }]}> 
            <Text style={[styles.resultTitle, { color: colors.text }]}>Generated try-on</Text>
            <Text style={[styles.resultBody, { color: colors.textMuted }]}>Your AI try-on is ready and stored in your profile history.</Text>
            <ImageBackground source={{ uri: resultUrl }} style={styles.resultPreview} imageStyle={styles.resultPreviewImage}>
              <View style={styles.resultBadgeWrap}>
                <Text style={styles.resultBadge}>Avatar fit updated</Text>
              </View>
            </ImageBackground>
          </Animated.View>
        ) : null}

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Choose size</Text>
        <View style={styles.sizeRow}>
          {product.sizes.map((size) => {
            const active = selectedSize === size;
            return (
              <Pressable
                key={size}
                onPress={() => setSelectedSize(size)}
                style={[
                  styles.sizeButton,
                  { backgroundColor: active ? colors.primary : colors.surface, borderColor: colors.border }
                ]}
              >
                <Text style={[styles.sizeText, { color: active ? "white" : colors.text }]}>{size}</Text>
              </Pressable>
            );
          })}
        </View>

        <Animated.View entering={FadeInDown.delay(120)} style={[styles.recoCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.recoHeadline, { color: colors.text }]}>{blueShirtRecommendation.headline}</Text>
          <Text style={[styles.recoExplanation, { color: colors.textMuted }]}>
            {blueShirtRecommendation.explanation}
          </Text>
          <Text style={[styles.recoLabel, { color: colors.text }]}>Style it with</Text>
          <View style={styles.chipWrap}>
            {blueShirtRecommendation.matchWith.map((item) => (
              <View key={item} style={[styles.chip, { backgroundColor: colors.surfaceMuted }]}>
                <Text style={[styles.chipText, { color: colors.text }]}>{item}</Text>
              </View>
            ))}
          </View>
          <Text style={[styles.recoLabel, { color: colors.text }]}>Enhances the look</Text>
          <Text style={[styles.colorLine, { color: colors.success }]}>
            {blueShirtRecommendation.colorsToWear.join(" · ")}
          </Text>
          <Text style={[styles.recoLabel, { color: colors.text }]}>Avoid with this shirt</Text>
          <Text style={[styles.colorLine, { color: colors.warning }]}>
            {blueShirtRecommendation.colorsToAvoid.join(" · ")}
          </Text>
        </Animated.View>

        <View style={styles.actionRow}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              addToCart({ productId: product.id, size: selectedSize, quantity: 1 });
            }}
            style={[styles.secondaryButton, { backgroundColor: colors.surface }]}
          >
            <Text style={[styles.secondaryText, { color: colors.text }]}>Add to cart</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate("Checkout", { productId: product.id })}
            style={[styles.primaryButton, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.primaryText}>Buy now</Text>
          </Pressable>
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  previewContainer: {
    paddingHorizontal: spacing.md
  },
  preview: {
    height: 430,
    justifyContent: "flex-end"
  },
  previewImage: {
    borderRadius: radii.xl
  },
  aiOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    backgroundColor: "rgba(12,10,18,0.34)",
    borderRadius: radii.xl,
    justifyContent: "center"
  },
  avatarSilhouette: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    borderColor: "rgba(255,255,255,0.52)",
    borderRadius: 120,
    borderWidth: 1,
    height: 260,
    justifyContent: "center",
    width: 150
  },
  avatarLabel: {
    color: "white",
    fontWeight: "900",
    textAlign: "center"
  },
  fitBadge: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 999,
    color: "#141217",
    fontSize: 12,
    fontWeight: "900",
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  content: {
    padding: spacing.md
  },
  rowBetween: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  flex: {
    flex: 1
  },
  brand: {
    fontSize: 13,
    fontWeight: "800",
    textTransform: "uppercase"
  },
  name: {
    fontSize: 28,
    fontWeight: "900",
    lineHeight: 32,
    marginTop: 4
  },
  price: {
    fontSize: 20,
    fontWeight: "900",
    marginLeft: spacing.md
  },
  deliveryCard: {
    borderRadius: radii.lg,
    marginTop: spacing.md,
    padding: spacing.md
  },
  deliveryTitle: {
    fontSize: 16,
    fontWeight: "900"
  },
  deliveryMeta: {
    fontSize: 13,
    marginTop: 5
  },
  tryCard: {
    borderRadius: radii.lg,
    marginTop: spacing.md,
    padding: spacing.md
  },
  tryTitle: {
    fontSize: 16,
    fontWeight: "900"
  },
  trySub: {
    fontSize: 13,
    marginTop: 4,
    maxWidth: 220
  },
  tryButton: {
    alignItems: "center",
    borderRadius: radii.lg,
    height: 48,
    justifyContent: "center",
    marginTop: spacing.md
  },
  tryButtonText: {
    color: "white",
    fontWeight: "900"
  },
  tryError: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: spacing.sm
  },
  resultCard: {
    borderRadius: radii.xl,
    marginTop: spacing.lg,
    padding: spacing.lg
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: "900"
  },
  resultBody: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: spacing.xs
  },
  resultPreview: {
    height: 240,
    justifyContent: "flex-end",
    marginTop: spacing.md
  },
  resultPreviewImage: {
    borderRadius: radii.lg
  },
  resultBadgeWrap: {
    padding: spacing.md
  },
  resultBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 999,
    color: "#141217",
    fontSize: 12,
    fontWeight: "900",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    marginTop: spacing.lg
  },
  sizeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.sm
  },
  sizeButton: {
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    minWidth: 54,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  sizeText: {
    fontWeight: "900"
  },
  recoCard: {
    borderRadius: radii.xl,
    marginTop: spacing.lg,
    padding: spacing.lg
  },
  recoHeadline: {
    fontSize: 20,
    fontWeight: "900",
    lineHeight: 24
  },
  recoExplanation: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: spacing.sm
  },
  recoLabel: {
    fontSize: 14,
    fontWeight: "900",
    marginTop: spacing.md
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.sm
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  chipText: {
    fontSize: 13,
    fontWeight: "800"
  },
  colorLine: {
    fontSize: 14,
    fontWeight: "800",
    marginTop: 6
  },
  actionRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.lg
  },
  secondaryButton: {
    alignItems: "center",
    borderRadius: radii.lg,
    flex: 1,
    paddingVertical: spacing.md
  },
  secondaryText: {
    fontWeight: "900"
  },
  primaryButton: {
    alignItems: "center",
    borderRadius: radii.lg,
    flex: 1,
    paddingVertical: spacing.md
  },
  primaryText: {
    color: "white",
    fontWeight: "900"
  }
});
