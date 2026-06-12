import os
from dotenv import load_dotenv

# Memuat .env dari direktori root proyek
load_dotenv()

class Settings:
    GOOGLE_API_KEY: str = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY") or ""
    OLLAMA_MODEL: str = os.environ.get("OLLAMA_MODEL", "qwen2.5")
    GEMINI_MODEL_GEMMA_4_31B_IT: str = os.environ.get("GEMINI_MODEL_GEMMA_4_31B_IT", "gemma-4-31b-it")
    GEMINI_MODEL_GEMMA_4_26B_IT: str = os.environ.get("GEMINI_MODEL_GEMMA_4_26B_IT", "gemma-4-26b-a4b-it")
    DEFAULT_LLM: str = os.environ.get("DEFAULT_LLM", "gemini") # "gemini" atau "ollama"

settings = Settings()
