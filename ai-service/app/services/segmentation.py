from __future__ import annotations

import cv2
import mediapipe as mp
import numpy as np


def remove_background_selfie_segmentation(image_bgr: np.ndarray) -> np.ndarray:
    """Return RGBA image with background alpha removed using MediaPipe Selfie Segmentation."""
    rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
    segmenter = mp.solutions.selfie_segmentation.SelfieSegmentation(model_selection=1)
    result = segmenter.process(rgb)
    segmenter.close()

    mask = result.segmentation_mask
    alpha = (mask > 0.45).astype(np.uint8) * 255
    rgba = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGBA)
    rgba[:, :, 3] = alpha
    return rgba


def coarse_body_part_masks(image_bgr: np.ndarray, face_box: tuple[int, int, int, int] | None) -> dict[str, np.ndarray]:
    """Coarse mask placeholders. Replace with ML Kit/BodyPix/SAM parsing for production precision."""
    height, width = image_bgr.shape[:2]
    masks = {
        "face": np.zeros((height, width), dtype=np.uint8),
        "hair": np.zeros((height, width), dtype=np.uint8),
        "upper_body": np.zeros((height, width), dtype=np.uint8),
        "lower_body": np.zeros((height, width), dtype=np.uint8),
    }

    if face_box:
        x, y, box_w, box_h = face_box
        masks["face"][y : y + box_h, x : x + box_w] = 255
        hair_top = max(0, y - int(box_h * 0.35))
        masks["hair"][hair_top:y, x : x + box_w] = 255

    masks["upper_body"][int(height * 0.28) : int(height * 0.62), int(width * 0.18) : int(width * 0.82)] = 255
    masks["lower_body"][int(height * 0.58) : int(height * 0.95), int(width * 0.22) : int(width * 0.78)] = 255
    return masks
