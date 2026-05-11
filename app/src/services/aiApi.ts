import { Platform } from "react-native";

import { AuthSession, AvatarProfile, TryOnResult } from "../types/domain";

const BASE_URL =
  Platform.OS === "android"
    ? "http://10.0.2.2:8001"
    : Platform.OS === "web"
      ? "http://localhost:8001"
      : "http://127.0.0.1:8001";

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail ?? `Request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`);
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail ?? `Request failed with ${response.status}`);
  }
  return response.json() as Promise<T>;
}

function mapAuthResponse(payload: {
  user_id: string;
  name: string;
  email_or_phone: string;
  avatar_status: string;
  token: string;
}): AuthSession & { avatarStatus: string } {
  return {
    userId: payload.user_id,
    name: payload.name,
    emailOrPhone: payload.email_or_phone,
    token: payload.token,
    avatarStatus: payload.avatar_status
  };
}

function mapAvatarProfile(payload: {
  user_id: string;
  name: string;
  face_image_url?: string | null;
  body_data?: Record<string, unknown> | null;
  skin_tone_hex?: string | null;
  skin_tone_label?: string | null;
  height_cm?: number | null;
  preference?: string | null;
  avatar_status: string;
}): AvatarProfile {
  return {
    userId: payload.user_id,
    name: payload.name,
    faceImageUrl: payload.face_image_url ?? null,
    bodyData: payload.body_data ?? null,
    skinToneHex: payload.skin_tone_hex ?? null,
    skinToneLabel: payload.skin_tone_label ?? null,
    heightCm: payload.height_cm ?? null,
    preference: payload.preference ?? null,
    avatarStatus: payload.avatar_status as AvatarProfile["avatarStatus"]
  };
}

function mapTryOnResult(payload: {
  job_id: string;
  user_id: string;
  status: string;
  output_url: string;
  fit_confidence: number;
  generation_ms: number;
}): TryOnResult {
  return {
    jobId: payload.job_id,
    userId: payload.user_id,
    status: payload.status as TryOnResult["status"],
    outputUrl: payload.output_url,
    fitConfidence: payload.fit_confidence,
    generationMs: payload.generation_ms
  };
}

export async function signupUser(payload: { name: string; emailOrPhone: string; password: string }) {
  const response = await postJson<{
    user_id: string;
    name: string;
    email_or_phone: string;
    avatar_status: string;
    token: string;
  }>("/auth/signup", {
    name: payload.name,
    email_or_phone: payload.emailOrPhone,
    password: payload.password
  });
  return mapAuthResponse(response);
}

export async function loginUser(payload: { emailOrPhone: string; password: string }) {
  const response = await postJson<{
    user_id: string;
    name: string;
    email_or_phone: string;
    avatar_status: string;
    token: string;
  }>("/auth/login", {
    email_or_phone: payload.emailOrPhone,
    password: payload.password
  });
  return mapAuthResponse(response);
}

export async function submitAvatarScan(payload: { userId: string; imageBase64: string }) {
  const response = await postJson<{
    user_id: string;
    scan_id: string;
    face_image_url: string;
    body_data: Record<string, unknown>;
    skin_tone_hex: string;
    skin_tone_label: string;
    quality: Record<string, unknown>;
  }>("/avatar/scan", {
    user_id: payload.userId,
    image_base64: payload.imageBase64
  });
  return {
    userId: response.user_id,
    scanId: response.scan_id,
    faceImageUrl: response.face_image_url,
    bodyData: response.body_data,
    skinToneHex: response.skin_tone_hex,
    skinToneLabel: response.skin_tone_label,
    quality: response.quality
  };
}

export async function fetchAvatarProfile(userId: string) {
  const response = await getJson<{
    user_id: string;
    name: string;
    face_image_url?: string | null;
    body_data?: Record<string, unknown> | null;
    skin_tone_hex?: string | null;
    skin_tone_label?: string | null;
    height_cm?: number | null;
    preference?: string | null;
    avatar_status: string;
  }>(`/avatar/${userId}`);
  return mapAvatarProfile(response);
}

export async function saveAvatarProfile(payload: { userId: string; heightCm: number; preference: string }) {
  const response = await postJson<{
    user_id: string;
    name: string;
    face_image_url?: string | null;
    body_data?: Record<string, unknown> | null;
    skin_tone_hex?: string | null;
    skin_tone_label?: string | null;
    height_cm?: number | null;
    preference?: string | null;
    avatar_status: string;
  }>(`/avatar/${payload.userId}`, {
    user_id: payload.userId,
    height_cm: payload.heightCm,
    preference: payload.preference
  });
  return mapAvatarProfile(response);
}

export async function requestTryOn(payload: {
  userId: string;
  productId: string;
  productImageUrl: string;
  productDescription: string;
}) {
  const response = await postJson<{
    job_id: string;
    user_id: string;
    status: string;
    output_url: string;
    fit_confidence: number;
    generation_ms: number;
  }>("/ai/tryon", {
    user_id: payload.userId,
    product_id: payload.productId,
    product_image_url: payload.productImageUrl,
    product_description: payload.productDescription
  });
  return mapTryOnResult(response);
}

export async function fetchTryOnResults(userId: string) {
  const response = await getJson<{
    user_id: string;
    results: Array<{
      job_id: string;
      user_id: string;
      status: string;
      output_url: string;
      fit_confidence: number;
      generation_ms: number;
    }>;
  }>(`/ai/results/${userId}`);
  return {
    userId: response.user_id,
    results: response.results.map(mapTryOnResult)
  };
}
