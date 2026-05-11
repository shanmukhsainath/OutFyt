from pydantic import BaseModel, Field, HttpUrl


class ImageInput(BaseModel):
    image_url: HttpUrl | None = None
    image_base64: str | None = None


class AuthSignupRequest(BaseModel):
    name: str
    email_or_phone: str
    password: str


class AuthLoginRequest(BaseModel):
    email_or_phone: str
    password: str


class AuthResponse(BaseModel):
    user_id: str
    name: str
    email_or_phone: str
    avatar_status: str
    token: str


class FaceBox(BaseModel):
    box: list[int] = Field(description="[x, y, width, height]")
    confidence: float


class SkinToneResult(BaseModel):
    hex: str
    category: str
    confidence: float
    sample_points: list[list[int]]


class BodyAnalysisResponse(BaseModel):
    face: FaceBox | None
    body_landmarks: list[dict]
    skin_tone: SkinToneResult | None
    quality: dict


class SegmentationResponse(BaseModel):
    background_removed_key: str
    masks: dict[str, str]


class TryOnRequest(BaseModel):
    user_image_url: HttpUrl | None = None
    user_image_base64: str | None = None
    product_image_url: HttpUrl
    product_description: str
    skin_tone_hex: str
    body_landmarks: list[dict] = Field(default_factory=list)
    provider: str = "replicate"


class TryOnResponse(BaseModel):
    output_url: str
    provider_job_id: str
    fit_confidence: float
    generation_ms: int


class AvatarScanRequest(BaseModel):
    user_id: str
    image_base64: str


class AvatarProfileUpdateRequest(BaseModel):
    user_id: str
    height_cm: int
    preference: str = "neutral"


class AvatarProfileResponse(BaseModel):
    user_id: str
    name: str
    face_image_url: str | None = None
    body_data: dict | None = None
    skin_tone_hex: str | None = None
    skin_tone_label: str | None = None
    height_cm: int | None = None
    preference: str | None = None
    avatar_status: str


class AvatarScanResponse(BaseModel):
    user_id: str
    scan_id: str
    face_image_url: str
    body_data: dict
    skin_tone_hex: str
    skin_tone_label: str
    quality: dict


class TryOnJobRequest(BaseModel):
    user_id: str
    product_id: str
    product_image_url: HttpUrl
    product_description: str


class TryOnJobResponse(BaseModel):
    job_id: str
    user_id: str
    status: str
    output_url: str
    fit_confidence: float
    generation_ms: int


class TryOnResultsResponse(BaseModel):
    user_id: str
    results: list[TryOnJobResponse]
