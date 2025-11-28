from pydantic import BaseSettings


class Settings(BaseSettings):
    PROJECT_NAME: str = "primetrade-api"
    SECRET_KEY: str = "change-me-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7
    DATABASE_URL: str = "postgresql+psycopg2://primetrade:primetrade@127.0.0.1:5434/primetrade"

    class Config:
        env_file = ".env"


settings = Settings()
