from __future__ import annotations

import cv2
import numpy as np


SKIN_TONE_CATEGORIES = [
    ("Fair", np.array([238, 205, 180])),
    ("Light", np.array([224, 172, 135])),
    ("Medium", np.array([198, 134, 93])),
    ("Olive", np.array([141, 114, 80])),
    ("Brown", np.array([116, 75, 56])),
    ("Dark", np.array([72, 47, 38])),
]


def rgb_to_hex(rgb: np.ndarray) -> str:
    red, green, blue = [int(max(0, min(255, value))) for value in rgb]
    return f"#{red:02X}{green:02X}{blue:02X}"


def classify_skin_tone(rgb: np.ndarray) -> tuple[str, float]:
    distances = [(name, float(np.linalg.norm(rgb - reference))) for name, reference in SKIN_TONE_CATEGORIES]
    best_name, best_distance = min(distances, key=lambda item: item[1])
    confidence = max(0.0, min(1.0, 1.0 - best_distance / 220.0))
    return best_name, round(confidence, 3)


def extract_skin_tone_from_face(image_bgr: np.ndarray, face_box: tuple[int, int, int, int]) -> dict:
    """Sample cheek and forehead pixels, reject obvious shadows/highlights, and classify tone."""
    x, y, width, height = face_box
    h, w = image_bgr.shape[:2]

    sample_points = [
        (x + int(width * 0.32), y + int(height * 0.48)),
        (x + int(width * 0.68), y + int(height * 0.48)),
        (x + int(width * 0.50), y + int(height * 0.25)),
    ]

    patches: list[np.ndarray] = []
    valid_points: list[list[int]] = []
    patch_radius = max(4, int(min(width, height) * 0.035))

    for px, py in sample_points:
        px = int(max(0, min(w - 1, px)))
        py = int(max(0, min(h - 1, py)))
        patch = image_bgr[max(0, py - patch_radius) : min(h, py + patch_radius), max(0, px - patch_radius) : min(w, px + patch_radius)]
        if patch.size == 0:
            continue

        patch_rgb = cv2.cvtColor(patch, cv2.COLOR_BGR2RGB).reshape(-1, 3)
        hsv = cv2.cvtColor(patch, cv2.COLOR_BGR2HSV).reshape(-1, 3)

        # Keep pixels with reasonable saturation/value to avoid glare, deep shadows, and hair.
        mask = (hsv[:, 1] > 25) & (hsv[:, 2] > 45) & (hsv[:, 2] < 245)
        filtered = patch_rgb[mask]
        if len(filtered) > 8:
            patches.append(filtered)
            valid_points.append([px, py])

    if not patches:
        return {"hex": "#000000", "category": "Unknown", "confidence": 0.0, "sample_points": []}

    pixels = np.concatenate(patches, axis=0)
    median_rgb = np.median(pixels, axis=0)
    category, confidence = classify_skin_tone(median_rgb)

    return {
        "hex": rgb_to_hex(median_rgb),
        "category": category,
        "confidence": confidence,
        "sample_points": valid_points,
    }
