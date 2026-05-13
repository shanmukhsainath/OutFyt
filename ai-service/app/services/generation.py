from __future__ import annotations

import time

import httpx

from app.core.config import settings
import base64
from typing import Tuple
import io
from PIL import Image


def build_tryon_prompt(product_description: str, skin_tone_hex: str) -> tuple[str, str]:
    prompt = (
        "A realistic fashion try-on image of the same person wearing "
        f"{product_description}. Preserve the original face identity, skin tone {skin_tone_hex}, "
        "body proportions, pose, camera angle, and lighting. The garment should fit naturally "
        "with realistic fabric folds, seams, shadows, and occlusion. High-detail editorial "
        "fashion photo, natural skin texture, clean background."
    )
    negative_prompt = (
        "different face, changed identity, distorted hands, extra limbs, warped torso, plastic skin, "
        "incorrect skin tone, floating clothes, bad fabric texture, low resolution, cartoon, heavy blur"
    )
    return prompt, negative_prompt


async def generate_tryon_replicate(
    user_image_url: str | None,
    user_image_base64: str | None,
    product_image_url: str,
    product_description: str,
    skin_tone_hex: str,
) -> dict:
    """Replicate-style provider call. Replace version with selected virtual try-on model."""
    if not settings.replicate_api_token:
        raise RuntimeError("REPLICATE_API_TOKEN is not configured")

    person_image = user_image_base64 or user_image_url
    if not person_image:
        raise RuntimeError("A user image is required for try-on generation")

    prompt, negative_prompt = build_tryon_prompt(product_description, skin_tone_hex)
    started = time.perf_counter()

    payload = {
        "version": "replace-with-virtual-tryon-model-version",
        "input": {
            "person_image": person_image,
            "garment_image": product_image_url,
            "prompt": prompt,
            "negative_prompt": negative_prompt,
            "preserve_identity": True,
            "num_inference_steps": 24,
            "guidance_scale": 6.5,
        },
    }

    async with httpx.AsyncClient(timeout=45) as client:
        response = await client.post(
            "https://api.replicate.com/v1/predictions",
            headers={
                "Authorization": f"Token {settings.replicate_api_token}",
                "Content-Type": "application/json",
            },
            json=payload,
        )
        response.raise_for_status()
        data = response.json()

    return {
        "output_url": data.get("output", [""])[0] if isinstance(data.get("output"), list) else data.get("output", ""),
        "provider_job_id": data.get("id", ""),
        "fit_confidence": 0.82,
        "generation_ms": int((time.perf_counter() - started) * 1000),
    }


async def generate_tryon_huggingface(
    user_image_url: str | None,
    user_image_base64: str | None,
    product_image_url: str,
    product_description: str,
    skin_tone_hex: str,
) -> dict:
    """Simple Hugging Face Inference API wrapper for HumanAIGC/OutfitAnyone.

    This sends a JSON payload with `person_image`, `garment_image`, and `prompt`.
    The real model may expect different keys; adapt as needed for the deployed model.
    """
    if not settings.huggingface_api_token:
        raise RuntimeError("HUGGINGFACE_API_TOKEN is not configured")

    person_image = user_image_base64 or user_image_url
    if not person_image:
        raise RuntimeError("A user image is required for try-on generation")

    prompt, negative_prompt = build_tryon_prompt(product_description, skin_tone_hex)
    started = time.perf_counter()

    hf_model = "HumanAIGC/OutfitAnyone"
    url = f"https://api-inference.huggingface.co/models/{hf_model}"

    # Compose payload; many HF image models accept JSON with base64-encoded images.
    input_payload = {
        "person_image": person_image,
        "garment_image": product_image_url,
        "prompt": prompt,
        "negative_prompt": negative_prompt,
        "preserve_identity": True,
        "num_inference_steps": 24,
        "guidance_scale": 6.5,
    }

    headers = {
        "Authorization": f"Bearer {settings.huggingface_api_token}",
        "Accept": "application/json",
    }

    async with httpx.AsyncClient(timeout=120) as client:
        response = await client.post(url, headers=headers, json=input_payload)
        response.raise_for_status()

        content_type = response.headers.get("content-type", "")
        # If HF returns image bytes directly
        if content_type.startswith("image/"):
            image_bytes = response.content
            b64 = base64.b64encode(image_bytes).decode("utf-8")
            output_url = f"data:{content_type};base64,{b64}"
            provider_job_id = "huggingface-inline"
        else:
            data = response.json()
            # try common fields
            if isinstance(data, dict) and data.get("outputs"):
                out = data.get("outputs")
                if isinstance(out, list) and out:
                    output_url = out[0]
                else:
                    output_url = str(out)
            else:
                output_url = data.get("image") or data.get("generated_image") or data.get("output") or ""
            provider_job_id = data.get("id", "") if isinstance(data, dict) else ""

    return {
        "output_url": output_url,
        "provider_job_id": provider_job_id,
        "fit_confidence": 0.84,
        "generation_ms": int((time.perf_counter() - started) * 1000),
    }
