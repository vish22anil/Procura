from typing import List, Union
from pydantic import AnyHttpUrl, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Procura API"
    VERSION: str = "0.1.0"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # Server binding
    APP_HOST: str = "0.0.0.0"
    APP_PORT: int = 8000

    # Authentication
    SECRET_KEY: str = ""
    TOKEN_HOURS: int = 12

    # The live website, always allowed to call this server
    WEBSITE_URL: str = "https://procura-cyan.vercel.app"

    # Other websites allowed to call it
    CORS_ORIGINS: Union[List[str], str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str) and not v.startswith("["):
            return [i.strip() for i in v.split(",") if i.strip()]
        elif isinstance(v, list):
            return [str(i) for i in v]
        return []

    # If set, this code is needed to create the first officer account
    SETUP_CODE: str = ""
    # Folder with the built frontend, when one server hosts both
    FRONTEND_DIR: str = ""

    # Database Configuration (Optional during foundation phase)
    DATABASE_URL: str = "sqlite:///./procura.db"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()
