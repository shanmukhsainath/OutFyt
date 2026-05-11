from __future__ import annotations

import base64
from dataclasses import dataclass

import cv2
import mediapipe as mp
import numpy as np

from app.services.skin_tone import extract_skin_tone_from_face


@dataclass
class LoadedImage:
    bgr: np.ndarray


def load_image_from_base64(image_base64: str) -> LoadedImage:
    raw = base64.b64decode(image_base64)
    buffer = np.frombuffer(raw, dtype=np.uint8)
    image = cv2.imdecode(buffer, cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError("Invalid image data")
    return LoadedImage(bgr=image)


def detect_face_opencv(image_bgr: np.ndarray) -> tuple[int, int, int, int] | None:
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    detector = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    faces = detector.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(80, 80))
    if len(faces) == 0:
        return None
    return max((tuple(map(int, face)) for face in faces), key=lambda box: box[2] * box[3])


def detect_body_landmarks(image_bgr: np.ndarray) -> list[dict]:
    rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
    pose = mp.solutions.pose.Pose(static_image_mode=True, model_complexity=1, enable_segmentation=False)
    result = pose.process(rgb)
    pose.close()

    if not result.pose_landmarks:
        return []

    landmarks = []
    for index, landmark in enumerate(result.pose_landmarks.landmark):
        landmarks.append(
            {
                "index": index,
                "x": round(float(landmark.x), 6),
                "y": round(float(landmark.y), 6),
                "z": round(float(landmark.z), 6),
                "visibility": round(float(landmark.visibility), 6),
            }
        )
    return landmarks


def analyze_body_image(image_bgr: np.ndarray) -> dict:
    face_box = detect_face_opencv(image_bgr)
    landmarks = detect_body_landmarks(image_bgr)

    skin_tone = None
    if face_box:
        skin_tone = extract_skin_tone_from_face(image_bgr, face_box)

    pose_ok = len([landmark for landmark in landmarks if landmark["visibility"] > 0.55]) >= 12
    lighting_ok = float(np.mean(cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY))) > 45

    return {
        "face": {"box": list(face_box), "confidence": 0.86} if face_box else None,
        "body_landmarks": landmarks,
        "skin_tone": skin_tone,
        "quality": {
            "pose_ok": pose_ok,
            "lighting_ok": lighting_ok,
            "retry_reason": None if pose_ok and lighting_ok and face_box else "Use full body, front-facing, good light.",
        },
    }
