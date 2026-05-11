import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { BlurView } from "expo-blur";
import { Platform, StyleSheet } from "react-native";

import { AvatarIntroScreen } from "../screens/AvatarIntroScreen";
import { AvatarPermissionScreen } from "../screens/AvatarPermissionScreen";
import { AvatarProfileScreen } from "../screens/AvatarProfileScreen";
import { AvatarScanScreen } from "../screens/AvatarScanScreen";
import { BodyScanScreen } from "../screens/BodyScanScreen";
import { CheckoutScreen } from "../screens/CheckoutScreen";
import { FeedScreen } from "../screens/FeedScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { MessagesScreen } from "../screens/MessagesScreen";
import { OrderTrackingScreen } from "../screens/OrderTrackingScreen";
import { PostScreen } from "../screens/PostScreen";
import { ProductDetailScreen } from "../screens/ProductDetailScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { SignUpScreen } from "../screens/SignUpScreen";
import { useAppStore } from "../store/useAppStore";
import { useAppTheme } from "../theme/useAppTheme";
import { MainTabParamList, RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const tabIcons: Record<keyof MainTabParamList, keyof typeof Ionicons.glyphMap> = {
  Home: "home",
  Feed: "sparkles",
  Post: "add-circle",
  Messages: "chatbubble-ellipses",
  Profile: "person-circle"
};

function MainTabs() {
  const { colors, isDark } = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: [styles.tabBar, { borderColor: colors.border }],
        tabBarBackground: () =>
          Platform.OS === "ios" ? (
            <BlurView intensity={82} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
          ) : null,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={tabIcons[route.name]} color={color} size={size} />
        )
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Feed" component={FeedScreen} />
      <Tab.Screen name="Post" component={PostScreen} />
      <Tab.Screen name="Messages" component={MessagesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function SignedOutStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
  );
}

function AvatarSetupStack() {
  const { colors } = useAppTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "800" }
      }}
    >
      <Stack.Screen name="AvatarIntro" component={AvatarIntroScreen} options={{ headerShown: false }} />
      <Stack.Screen name="AvatarPermission" component={AvatarPermissionScreen} options={{ title: "Camera Access" }} />
      <Stack.Screen name="AvatarScan" component={AvatarScanScreen} options={{ title: "Scan Avatar" }} />
      <Stack.Screen name="AvatarProfile" component={AvatarProfileScreen} options={{ title: "Save Profile" }} />
      <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

function MainAppStack() {
  const { colors } = useAppTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "800" }
      }}
    >
      <Stack.Screen name="AvatarIntro" component={AvatarIntroScreen} options={{ headerShown: false }} />
      <Stack.Screen name="AvatarPermission" component={AvatarPermissionScreen} options={{ title: "Camera Access" }} />
      <Stack.Screen name="AvatarScan" component={AvatarScanScreen} options={{ title: "Scan Avatar" }} />
      <Stack.Screen name="AvatarProfile" component={AvatarProfileScreen} options={{ title: "Save Profile" }} />
      <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: "AI Try-On" }} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: "Checkout" }} />
      <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} options={{ title: "Track Order" }} />
      <Stack.Screen name="BodyScan" component={BodyScanScreen} options={{ title: "Body Scan" }} />
    </Stack.Navigator>
  );
}

export function RootNavigator() {
  const mode = useAppStore((state) => state.mode);

  if (mode === "signed_out") {
    return <SignedOutStack />;
  }

  if (mode === "avatar_setup") {
    return <AvatarSetupStack />;
  }

  return <MainAppStack />;
}

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    height: 78,
    paddingBottom: 18,
    paddingTop: 8,
    position: "absolute"
  }
});
