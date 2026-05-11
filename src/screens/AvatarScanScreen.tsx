import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useRef, useState } from "react";
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

import { AppScreen } from "../components/AppScreen";
import { submitAvatarScan } from "../services/aiApi";
import { useAppStore } from "../store/useAppStore";
import { radii, spacing } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";
import { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "AvatarScan">;

export function AvatarScanScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const cameraRef = useRef<CameraView | null>(null);
  const [permission] = useCameraPermissions();
  const { auth, setAvatar } = useAppStore();
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function captureAndAnalyze() {
    if (!auth) {
      navigation.replace("SignUp");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const photo = await cameraRef.current?.takePictureAsync({ base64: true, quality: 0.7, skipProcessing: true });
      if (!photo?.base64) {
        throw new Error("Could not capture the scan. Try again.");
      }

      setPreviewUri(photo.uri);
      const result = await submitAvatarScan({ userId: auth.userId, imageBase64: photo.base64 });
      setAvatar({
        userId: auth.userId,
        name: auth.name,
        faceImageUrl: result.faceImageUrl,
        bodyData: result.bodyData,
        skinToneHex: result.skinToneHex,
        skinToneLabel: result.skinToneLabel,
        avatarStatus: "scanned"
      });
      navigation.replace("AvatarProfile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scan failed.");
    } finally {
      setLoading(false);
    }
  }

  if (!permission?.granted) {
    return (
      <AppScreen>
        <View style={styles.hero}>
          <Text style={[styles.title, { color: colors.text }]}>Camera access is required</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>Go back to the permission screen and allow access to start your avatar scan.</Text>
          <Pressable onPress={() => navigation.replace("AvatarPermission")} style={[styles.primaryButton, { backgroundColor: colors.primary }]}> 
            <Text style={styles.primaryText}>Open permission screen</Text>
          </Pressable>
        </View>
      </AppScreen>
    );
  }

  return (
    <AppScreen scroll={false} contentStyle={styles.root}>
      <View style={styles.cameraWrap}>
        <CameraView ref={cameraRef} style={styles.camera} facing="front" mode="picture" />
        <View style={styles.overlay}>
          <View style={[styles.frame, { borderColor: colors.primary }]} />
          <Text style={[styles.helper, { color: colors.text }]}>Align your face and upper body inside the frame</Text>
        </View>
      </View>

      {previewUri ? <Image source={{ uri: previewUri }} style={styles.preview} /> : null}

      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}> 
        <Text style={[styles.title, { color: colors.text }]}>Face + body scan</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>This takes a single capture and sends it to the AI service to build your avatar profile.</Text>

        {error ? <Text style={[styles.error, { color: colors.warning }]}>{error}</Text> : null}

        <Pressable onPress={captureAndAnalyze} style={[styles.primaryButton, { backgroundColor: colors.primary }]}> 
          {loading ? <ActivityIndicator color="white" /> : <Text style={styles.primaryText}>Capture scan</Text>}
        </Pressable>

        <Pressable onPress={() => navigation.goBack()}>
          <Text style={[styles.link, { color: colors.textMuted }]}>Back to permissions</Text>
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingBottom: 0
  },
  hero: {
    padding: spacing.md
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    lineHeight: 32
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: spacing.sm
  },
  cameraWrap: {
    flex: 1,
    minHeight: 420,
    position: "relative"
  },
  camera: {
    flex: 1
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg
  },
  frame: {
    borderRadius: 28,
    borderWidth: 2,
    height: 340,
    width: "78%"
  },
  helper: {
    fontSize: 13,
    fontWeight: "800",
    marginTop: spacing.md,
    textAlign: "center"
  },
  preview: {
    height: 120,
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    borderRadius: radii.lg
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: spacing.md
  },
  error: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: spacing.sm
  },
  primaryButton: {
    alignItems: "center",
    borderRadius: 999,
    height: 52,
    justifyContent: "center",
    marginTop: spacing.md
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