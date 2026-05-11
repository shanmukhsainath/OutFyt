# OutFyt AI Try-On Studio

Production-ready architecture for body capture, skin tone analysis, segmentation, virtual try-on generation, storage, and async delivery back to the mobile/web app.

## 1. System Architecture Diagram

```text
React Native / Web App
  |
  | 1. Upload full-body capture and selected product
  v
NestJS Backend API
  |
  |-- Auth guard: Firebase token verification
  |-- Signed upload URL generation
  |-- Avatar and try-on job records
  |-- Socket.io job progress channel
  |
  +--> S3 / Firebase Storage
  |      - raw user capture
  |      - avatar cutout
  |      - segmentation masks
  |      - generated try-on output
  |
  +--> PostgreSQL
  |      - user_avatar
  |      - skin_tone_profile
  |      - tryon_job
  |      - generated_outfit
  |
  +--> Redis Queue
         - tryon:scan
         - tryon:generate
         - tryon:moderate
         |
         v
FastAPI AI Service
  |
  |-- OpenCV / MediaPipe
  |     - face detection
  |     - body landmarks
  |     - skin pixel sampling
  |     - background removal masks
  |
  |-- Segmentation Provider
  |     - MediaPipe Selfie Segmentation
  |     - Google ML Kit / Vision API where available
  |
  |-- Generation Provider
        - Vertex AI Imagen
        - Stable Diffusion ControlNet / IP-Adapter
        - Replicate virtual try-on model
```

Recommended production split:

- Mobile/web app handles capture UX, upload progress, loading UI, and result rendering.
- NestJS owns auth, user data, jobs, payments, shops, and order logic.
- FastAPI owns CPU/GPU AI workloads and cloud AI provider integrations.
- Redis queue isolates slow generation from request/response latency.

## 2. API Endpoints

### NestJS Backend

```text
POST /ai/avatar/upload-url
  Auth: Firebase
  Body: { contentType: "image/jpeg" }
  Returns: { uploadUrl, storageKey, expiresAt }

POST /ai/avatar/analyze
  Auth: Firebase
  Body: { imageKey }
  Action: creates scan job and emits progress on Socket.io
  Returns: { jobId, status: "queued", channel: "tryon:scan:{jobId}" }

GET /ai/avatar/jobs/:jobId
  Returns: scan status, body landmarks, face box, skin tone, segmentation asset keys

GET /ai/avatar/me
  Returns: current avatar, skin tone profile, measurements, latest scan metadata

POST /ai/try-on/jobs
  Body: { avatarId, productId, size, mode: "preview" | "studio" }
  Returns: { jobId, status: "queued", channel: "tryon:generate:{jobId}" }

GET /ai/try-on/jobs/:jobId
  Returns: generation status, output image URL, fit confidence, warnings

GET /ai/try-on/history
  Returns: generated outfits for the user

DELETE /ai/avatar/me
  Action: deletes avatar references and schedules storage deletion
```

### FastAPI AI Service

```text
POST /v1/analyze/body
  Input: { image_url | image_base64 }
  Output:
    {
      "face": { "box": [x, y, w, h], "confidence": 0.98 },
      "body_landmarks": [...],
      "skin_tone": { "hex": "#A8755B", "category": "Brown", "confidence": 0.83 },
      "quality": { "pose_ok": true, "lighting_ok": true, "retry_reason": null }
    }

POST /v1/segment/person
  Input: { image_url | image_base64 }
  Output:
    {
      "background_removed_key": "...",
      "masks": {
        "face": "...",
        "hair": "...",
        "upper_body": "...",
        "lower_body": "..."
      }
    }

POST /v1/generate/try-on
  Input:
    {
      "user_image_url": "...",
      "product_image_url": "...",
      "product_description": "cobalt oversized cotton shirt",
      "skin_tone_hex": "#A8755B",
      "body_landmarks": [...],
      "provider": "replicate" | "vertex" | "stable_diffusion"
    }
  Output:
    {
      "output_url": "...",
      "provider_job_id": "...",
      "fit_confidence": 0.86,
      "generation_ms": 6200
    }
```

## 3. Prompt Engineering

Base prompt:

```text
A realistic fashion try-on image of the same person wearing {product_description}.
Preserve the original face identity, skin tone, body proportions, pose, camera angle, and lighting.
The garment should fit naturally with realistic fabric folds, seams, shadows, and occlusion.
High-detail editorial fashion photo, natural skin texture, clean background.
```

Negative prompt:

```text
different face, changed identity, distorted hands, extra limbs, warped torso, plastic skin,
incorrect skin tone, floating clothes, bad fabric texture, low resolution, cartoon, heavy blur
```

Provider notes:

- Use ControlNet/OpenPose or equivalent pose conditioning from body landmarks.
- Use IP-Adapter or identity reference conditioning for face preservation.
- Use product mask or garment image conditioning for product fidelity.
- Use deterministic seeds for retry/debug reproducibility.

## 4. Folder Structure

```text
ai-service/
  README.md
  requirements.txt
  app/
    main.py
    schemas.py
    core/
      config.py
    services/
      vision.py
      skin_tone.py
      segmentation.py
      generation.py
      storage.py
```

Future NestJS modules:

```text
backend/src/ai/
  ai.controller.ts
  ai.service.ts
  ai.queue.ts
  ai.gateway.ts
  dto/
    create-avatar-scan.dto.ts
    create-tryon-job.dto.ts
```

## 5. Performance Plan

Target: 5 to 8 seconds for preview generation.

- Upload directly from client to storage through signed URLs.
- Store multiple image sizes: original, 1024px processing, 512px preview.
- Run body analysis immediately after upload.
- Cache avatar segmentation and body landmarks per user.
- Reuse user avatar assets across all product try-ons.
- Queue generation jobs with Redis and process on GPU workers.
- Send progress through Socket.io: queued, analyzing, segmenting, generating, complete.
- Return a fast preview first, then optionally upscale in the background.
- Use provider fallback: primary GPU model, secondary Replicate/Vertex provider.

## 6. Security and Quality

- Never send raw images through the NestJS server body. Use signed uploads.
- Encrypt or private-scope avatar and face assets.
- Require Firebase auth for all avatar and try-on endpoints.
- Run image moderation before feed sharing.
- Rate limit scan and generation endpoints per user.
- Store model provider request IDs for audit/debugging.
- Delete orphaned uploads after failed jobs.
- Add user consent copy for body/face processing.
- Do not expose generated image URLs publicly unless the user posts them.

## 7. Database Tables

```sql
create table user_avatars (
  id uuid primary key,
  user_id uuid not null,
  raw_image_key text not null,
  cutout_image_key text,
  landmarks_json jsonb,
  status text not null,
  created_at timestamptz not null default now()
);

create table skin_tone_profiles (
  id uuid primary key,
  user_id uuid not null,
  avatar_id uuid references user_avatars(id),
  hex text not null,
  category text not null,
  confidence numeric not null,
  sample_points_json jsonb,
  created_at timestamptz not null default now()
);

create table tryon_jobs (
  id uuid primary key,
  user_id uuid not null,
  avatar_id uuid not null references user_avatars(id),
  product_id uuid not null,
  provider text not null,
  status text not null,
  error text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table generated_outfits (
  id uuid primary key,
  tryon_job_id uuid not null references tryon_jobs(id),
  output_image_key text not null,
  fit_confidence numeric,
  generation_ms integer,
  prompt_hash text,
  created_at timestamptz not null default now()
);
```

## 8. Scalability Suggestions

- Separate AI workers from API servers.
- Use GPU autoscaling by queue depth and max wait time.
- Cache product masks and garment embeddings.
- Precompute embeddings for popular products.
- Use a CDN for generated outfit previews.
- Maintain model provider abstraction to swap Vertex, Replicate, or self-hosted diffusion.
- Store landmarks and masks versioned by model name and version.
- Track quality metrics: retry rate, user save rate, product conversion, generation time.
- Add human-visible warning labels when fit confidence is low.
- Use city-level storage/CDN routing as OutFyt expands.
