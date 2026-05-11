import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useCameraPermissions } from "expo-camera";

import { AppScreen } from "../components/AppScreen";
import { RootStackParamList } from "../navigation/types";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

type Props = NativeStackScreenProps<RootStackParamList, "AvatarPermission">;

export function AvatarPermissionScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (permission?.granted) {
      navigation.replace("AvatarScan");
    }
  }, [navigation, permission?.granted]);

  async function handleRequestPermission() {
    setChecking(true);
    try {
      const result = await requestPermission();
      if (result.granted) {
        navigation.replace("AvatarScan");
      }
    } finally {
      setChecking(false);
    }
  }

  return (
    <AppScreen>
      <View style={styles.hero}>
        <Text style={[styles.kicker, { color: colors.primary }]}>Camera access</Text>
        <Text style={[styles.title, { color: colors.text }]}>Grant access before the scan opens</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>We ask for permission here so the camera never starts until you choose to continue.</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
        <Text style={[styles.step, { color: colors.text }]}>Why we need it</Text>
        <Text style={[styles.body, { color: colors.textMuted }]}>We use the camera only to capture your face and body once, then store the avatar profile for future try-ons.</Text>

        {permission?.canAskAgain === false && !permission.granted ? (
          <Text style={[styles.warning, { color: colors.warning }]}>Camera permission is blocked. Open device settings to continue.</Text>
        ) : null}

        <Pressable onPress={handleRequestPermission} style={[styles.primaryButton, { backgroundColor: colors.primary }]}> 
          {checking ? <ActivityIndicator color="white" /> : <Text style={styles.primaryText}>{permission?.granted ? "Continue to scan" : "Allow camera access"}</Text>}
        </Pressable>

        <Pressable onPress={() => navigation.goBack()}>
          <Text style={[styles.link, { color: colors.textMuted }]}>Go back</Text>
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg
  },
  kicker: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.4,
    textTransform: "uppercase"
  },
  title: {
    fontSize: 34,
    fontWeight: "900",
    lineHeight: 38,
    marginTop: spacing.xs
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.sm,
    maxWidth: 340
  },
  card: {
    borderRadius: radii.xl,
    borderWidth: 1,
    marginHorizontal: spacing.md,
    padding: spacing.lg
  },
  step: {
    fontSize: 18,
    fontWeight: "900"
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: spacing.sm
  },
  warning: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: spacing.md
  },
  primaryButton: {
    alignItems: "center",
    borderRadius: 999,
    height: 52,
    justifyContent: "center",
    marginTop: spacing.lg
  },
  primaryText: {
    color: "white",
    fontSize: 16,
    fontWeight: "900"
  },
  link: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: spacing.md,
    textAlign: "center"
  }
});