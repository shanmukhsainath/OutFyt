from __future__ import annotations

import time

import httpx

from app.core.config import settings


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
