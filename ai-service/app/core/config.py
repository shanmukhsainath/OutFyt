from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    replicate_api_token: str | None = None
    huggingface_api_token: str | None = None
    vertex_project_id: str | None = None
    storage_bucket: str | None = None

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
