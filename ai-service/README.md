# OutFyt AI Service

FastAPI service for body/face analysis, skin tone extraction, segmentation, and virtual try-on generation.

This scaffold is designed for production integration:

- OpenCV and MediaPipe for local vision analysis.
- Provider abstraction for Replicate, Vertex AI, or self-hosted Stable Diffusion.
- Storage abstraction for S3/Firebase-style object stores.
- Async job orchestration through the NestJS backend and Redis workers.

Run locally after installing dependencies:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

The snippets are intentionally provider-safe: they show where to place real credentials through environment variables, not hardcoded keys.
