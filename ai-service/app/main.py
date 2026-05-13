from __future__ import annotations

import hashlib
import uuid
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.schemas import (
    AuthLoginRequest,
    AuthResponse,
    AuthSignupRequest,
    AvatarProfileResponse,
    AvatarProfileUpdateRequest,
    AvatarScanRequest,
    AvatarScanResponse,
    BodyAnalysisResponse,
    ImageInput,
    SegmentationResponse,
    TryOnJobRequest,
    TryOnJobResponse,
    TryOnRequest,
    TryOnResultsResponse,
    TryOnResponse,
)
from app.services.generation import (
    generate_tryon_replicate,
    generate_tryon_huggingface,
)
from app.core.config import settings
from app.services.segmentation import coarse_body_part_masks, remove_background_selfie_segmentation
from app.services.storage import encode_png, save_image_bytes
from app.services.vision import analyze_body_image, detect_face_opencv, load_image_from_base64

app = FastAPI(title="OutFyt AI Try-On Studio", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

users_by_id: dict[str, dict] = {}
users_by_email: dict[str, str] = {}
avatar_profiles: dict[str, dict] = {}
tryon_results: dict[str, list[dict]] = {}


def _password_hash(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _token_for(user_id: str) -> str:
    return hashlib.sha256(f"{user_id}:{uuid.uuid4()}".encode("utf-8")).hexdigest()


def _build_avatar_response(user_id: str) -> AvatarProfileResponse:
    user = users_by_id[user_id]
    profile = avatar_profiles.get(user_id, {})
    return AvatarProfileResponse(
        user_id=user_id,
        name=user["name"],
        face_image_url=profile.get("face_image_url"),
        body_data=profile.get("body_data"),
        skin_tone_hex=profile.get("skin_tone_hex"),
        skin_tone_label=profile.get("skin_tone_label"),
        height_cm=profile.get("height_cm"),
        preference=profile.get("preference"),
        avatar_status=user.get("avatar_status", "not_started"),
    )


async def _generate_tryon_job(
    user_id: str,
    product_id: str,
    product_image_url: str,
    product_description: str,
) -> TryOnJobResponse:
    profile = avatar_profiles.get(user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Avatar profile not found")

    try:
        # Prefer Hugging Face OutfitAnyone model if configured, otherwise fall back to Replicate scaffold
        if settings.huggingface_api_token:
            result = await generate_tryon_huggingface(
                user_image_url=None,
                user_image_base64=profile.get("scan_image_base64"),
                product_image_url=product_image_url,
                product_description=product_description,
                skin_tone_hex=profile.get("skin_tone_hex", "#D8A77B"),
            )
        else:
            result = await generate_tryon_replicate(
                user_image_url=None,
                user_image_base64=profile.get("scan_image_base64"),
                product_image_url=product_image_url,
                product_description=product_description,
                skin_tone_hex=profile.get("skin_tone_hex", "#D8A77B"),
            )
        output_url = result["output_url"]
        fit_confidence = float(result.get("fit_confidence", 0.8))
        generation_ms = int(result.get("generation_ms", 0))
        provider_job_id = str(result.get("provider_job_id", f"job-{uuid.uuid4()}"))
    except RuntimeError:
        output_url = product_image_url
        fit_confidence = 0.78
        generation_ms = 0
        provider_job_id = f"demo-{uuid.uuid4()}"

    job = TryOnJobResponse(
        job_id=f"{user_id}-{product_id}-{uuid.uuid4()}",
        user_id=user_id,
        status="completed",
        output_url=output_url,
        fit_confidence=fit_confidence,
        generation_ms=generation_ms,
    )

    tryon_results.setdefault(user_id, []).insert(
        0,
        {
            **job.model_dump(),
            "provider_job_id": provider_job_id,
            "product_id": product_id,
            "product_image_url": product_image_url,
            "product_description": product_description,
            "created_at": _now_iso(),
        },
    )
    return job


@app.get("/health")
async def health() -> dict:
    return {"status": "ok"}


@app.post("/auth/signup", response_model=AuthResponse)
async def auth_signup(payload: AuthSignupRequest) -> AuthResponse:
    lookup_key = payload.email_or_phone.strip().lower()
    if lookup_key in users_by_email:
        raise HTTPException(status_code=409, detail="User already exists")

    user_id = str(uuid.uuid4())
    token = _token_for(user_id)
    users_by_id[user_id] = {
        "user_id": user_id,
        "name": payload.name,
        "email_or_phone": payload.email_or_phone,
        "password_hash": _password_hash(payload.password),
        "avatar_status": "not_started",
        "token": token,
    }
    users_by_email[lookup_key] = user_id

    return AuthResponse(
        user_id=user_id,
        name=payload.name,
        email_or_phone=payload.email_or_phone,
        avatar_status="not_started",
        token=token,
    )


@app.post("/auth/login", response_model=AuthResponse)
async def auth_login(payload: AuthLoginRequest) -> AuthResponse:
    lookup_key = payload.email_or_phone.strip().lower()
    user_id = users_by_email.get(lookup_key)
    if not user_id:
        raise HTTPException(status_code=404, detail="User not found")

    user = users_by_id[user_id]
    if user["password_hash"] != _password_hash(payload.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    avatar_status = user.get("avatar_status", "not_started")
    return AuthResponse(
        user_id=user_id,
        name=user["name"],
        email_or_phone=user["email_or_phone"],
        avatar_status=avatar_status,
        token=user["token"],
    )


@app.post("/avatar/scan", response_model=AvatarScanResponse)
async def avatar_scan(payload: AvatarScanRequest) -> AvatarScanResponse:
    loaded = load_image_from_base64(payload.image_base64)
    analysis = analyze_body_image(loaded.bgr)

    face_url = await save_image_bytes(encode_png(loaded.bgr), f"avatars/{payload.user_id}/faces")
    body_key = await save_image_bytes(encode_png(loaded.bgr), f"avatars/{payload.user_id}/body")

    skin_tone = analysis.get("skin_tone") or {}
    body_data = analysis

    profile = {
        "face_image_url": face_url,
        "body_image_url": body_key,
        "body_data": body_data,
        "skin_tone_hex": skin_tone.get("hex", "#D8A77B"),
        "skin_tone_label": skin_tone.get("category", "neutral"),
        "quality": analysis.get("quality", {}),
        "scan_image_base64": payload.image_base64,
        "scan_id": str(uuid.uuid4()),
        "updated_at": _now_iso(),
    }
    avatar_profiles[payload.user_id] = {
        **avatar_profiles.get(payload.user_id, {}),
        **profile,
    }

    user = users_by_id.get(payload.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user["avatar_status"] = "scanned"

    return AvatarScanResponse(
        user_id=payload.user_id,
        scan_id=profile["scan_id"],
        face_image_url=face_url,
        body_data=body_data,
        skin_tone_hex=profile["skin_tone_hex"],
        skin_tone_label=profile["skin_tone_label"],
        quality=analysis.get("quality", {}),
    )


@app.get("/avatar/{user_id}", response_model=AvatarProfileResponse)
async def get_avatar_profile(user_id: str) -> AvatarProfileResponse:
    if user_id not in users_by_id:
        raise HTTPException(status_code=404, detail="User not found")
    return _build_avatar_response(user_id)


@app.post("/avatar/{user_id}", response_model=AvatarProfileResponse)
async def update_avatar_profile(user_id: str, payload: AvatarProfileUpdateRequest) -> AvatarProfileResponse:
    if user_id != payload.user_id:
        raise HTTPException(status_code=400, detail="user_id mismatch")
    if user_id not in users_by_id:
        raise HTTPException(status_code=404, detail="User not found")

    profile = avatar_profiles.get(user_id, {})
    avatar_profiles[user_id] = {
        **profile,
        "height_cm": payload.height_cm,
        "preference": payload.preference,
        "updated_at": _now_iso(),
    }
    users_by_id[user_id]["avatar_status"] = "ready"
    return _build_avatar_response(user_id)


@app.post("/ai/tryon", response_model=TryOnJobResponse)
async def ai_tryon(payload: TryOnJobRequest) -> TryOnJobResponse:
    return await _generate_tryon_job(
        user_id=payload.user_id,
        product_id=payload.product_id,
        product_image_url=str(payload.product_image_url),
        product_description=payload.product_description,
    )


@app.get("/ai/results/{user_id}", response_model=TryOnResultsResponse)
async def ai_results(user_id: str) -> TryOnResultsResponse:
    if user_id not in users_by_id:
        raise HTTPException(status_code=404, detail="User not found")
    return TryOnResultsResponse(user_id=user_id, results=[TryOnJobResponse(**result) for result in tryon_results.get(user_id, [])])


@app.post("/v1/analyze/body", response_model=BodyAnalysisResponse)
async def analyze_body(payload: ImageInput) -> dict:
    if not payload.image_base64:
        raise HTTPException(status_code=400, detail="image_base64 is required in this scaffold")

    loaded = load_image_from_base64(payload.image_base64)
    return analyze_body_image(loaded.bgr)


@app.post("/v1/segment/person", response_model=SegmentationResponse)
async def segment_person(payload: ImageInput) -> dict:
    if not payload.image_base64:
        raise HTTPException(status_code=400, detail="image_base64 is required in this scaffold")

    loaded = load_image_from_base64(payload.image_base64)
    face_box = detect_face_opencv(loaded.bgr)
    cutout = remove_background_selfie_segmentation(loaded.bgr)
    masks = coarse_body_part_masks(loaded.bgr, face_box)

    cutout_key = await save_image_bytes(encode_png(cutout), "avatars/cutouts")
    mask_keys = {}
    for name, mask in masks.items():
        mask_keys[name] = await save_image_bytes(encode_png(mask), f"avatars/masks/{name}")

    return {"background_removed_key": cutout_key, "masks": mask_keys}


@app.post("/v1/generate/try-on", response_model=TryOnResponse)
async def generate_tryon(payload: TryOnRequest) -> dict:
    if payload.provider not in ("replicate", "huggingface"):
        raise HTTPException(status_code=400, detail="Only replicate and huggingface providers are implemented in this scaffold")

    try:
        if payload.provider == "huggingface":
            return await generate_tryon_huggingface(
                user_image_url=str(payload.user_image_url) if payload.user_image_url else None,
                user_image_base64=payload.user_image_base64,
                product_image_url=str(payload.product_image_url),
                product_description=payload.product_description,
                skin_tone_hex=payload.skin_tone_hex,
            )
        else:
            return await generate_tryon_replicate(
                user_image_url=str(payload.user_image_url) if payload.user_image_url else None,
                user_image_base64=payload.user_image_base64,
                product_image_url=str(payload.product_image_url),
                product_description=payload.product_description,
                skin_tone_hex=payload.skin_tone_hex,
            )
    except RuntimeError as exc:
        return {
            "output_url": str(payload.product_image_url),
            "provider_job_id": f"demo-{uuid.uuid4()}",
            "fit_confidence": 0.78,
            "generation_ms": 0,
        }
