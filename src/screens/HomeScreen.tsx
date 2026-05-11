import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { AppScreen } from "../components/AppScreen";
import { ProductCard } from "../components/ProductCard";
import { SectionHeader } from "../components/SectionHeader";
import { products, shops } from "../data/mockData";
import { RootStackParamList } from "../navigation/types";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

type HomeNavigation = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<HomeNavigation>();

  return (
    <AppScreen>
      <View style={styles.header}>
        <View>
          <Text style={[styles.kicker, { color: colors.textMuted }]}>60-min fashion near you</Text>
          <Text style={[styles.title, { color: colors.text }]}>Try it. Trust it. Get it fast.</Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate("BodyScan")}
          style={[styles.avatarButton, { backgroundColor: colors.surface }]}
        >
          <Text style={styles.avatarText}>AI</Text>
        </Pressable>
      </View>

      <Animated.View entering={FadeInDown.delay(80)} style={styles.heroWrap}>
        <LinearGradient colors={["#7C3AED", "#00A6A6"]} style={styles.hero}>
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>Your reusable avatar is ready</Text>
            <Text style={styles.heroSubtitle}>Scan once, try every drop from local shops.</Text>
          </View>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              navigation.navigate("ProductDetail", { productId: products[0].id });
            }}
            style={styles.heroCta}
          >
            <Text style={styles.heroCtaText}>TRY WITH AI</Text>
          </Pressable>
        </LinearGradient>
      </Animated.View>

      <SectionHeader title="AI picks for you" action="View all" />
      <FlatList
        data={products}
        horizontal
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.carousel}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => navigation.navigate("ProductDetail", { productId: item.id })}
          />
        )}
      />

      <SectionHeader title="Nearby shops" action="Map" />
      <View style={styles.shopList}>
        {shops.map((shop) => (
          <View key={shop.id} style={[styles.shopCard, { backgroundColor: colors.surface }]}>
            <View>
              <Text style={[styles.shopName, { color: colors.text }]}>{shop.name}</Text>
              <Text style={[styles.shopMeta, { color: colors.textMuted }]}>
                {shop.locality} · {shop.distanceKm} km away
              </Text>
            </View>
            <View style={[styles.etaPill, { backgroundColor: colors.surfaceMuted }]}>
              <Text style={[styles.etaText, { color: colors.secondary }]}>{shop.etaMinutes} min</Text>
            </View>
          </View>
        ))}
      </View>

      <SectionHeader title="Trending outfits" />
      <View style={styles.trendingGrid}>
        {products.slice(0, 2).map((product) => (
          <Image key={product.id} source={{ uri: product.imageUrl }} style={styles.trendingImage} />
        ))}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: spacing.md
  },
  kicker: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 4
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    lineHeight: 32,
    maxWidth: 280
  },
  avatarButton: {
    alignItems: "center",
    borderRadius: 24,
    height: 48,
    justifyContent: "center",
    width: 48
  },
  avatarText: {
    color: "#7C3AED",
    fontWeight: "900"
  },
  heroWrap: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  hero: {
    borderRadius: radii.xl,
    minHeight: 156,
    overflow: "hidden",
    padding: spacing.lg
  },
  heroCopy: {
    maxWidth: 230
  },
  heroTitle: {
    color: "white",
    fontSize: 24,
    fontWeight: "900",
    lineHeight: 28
  },
  heroSubtitle: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 14,
    marginTop: 8
  },
  heroCta: {
    alignSelf: "flex-start",
    backgroundColor: "white",
    borderRadius: 999,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  heroCtaText: {
    color: "#141217",
    fontSize: 12,
    fontWeight: "900"
  },
  carousel: {
    paddingLeft: spacing.md,
    paddingRight: spacing.xs
  },
  shopList: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md
  },
  shopCard: {
    alignItems: "center",
    borderRadius: radii.lg,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: spacing.md
  },
  shopName: {
    fontSize: 16,
    fontWeight: "800"
  },
  shopMeta: {
    fontSize: 13,
    marginTop: 4
  },
  etaPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  etaText: {
    fontSize: 12,
    fontWeight: "900"
  },
  trendingGrid: {
    flexDirection: "row",
    gap: spacing.md,
    paddingHorizontal: spacing.md
  },
  trendingImage: {
    aspectRatio: 0.82,
    borderRadius: radii.lg,
    flex: 1
  }
});
