from __future__ import annotations

import uuid

import cv2
import numpy as np


def encode_png(image: np.ndarray) -> bytes:
    ok, buffer = cv2.imencode(".png", image)
    if not ok:
        raise ValueError("Could not encode image")
    return buffer.tobytes()


async def save_image_bytes(image_bytes: bytes, prefix: str) -> str:
    """Storage adapter placeholder. Replace with S3/Firebase upload and return object key."""
    return f"{prefix}/{uuid.uuid4()}.png"
