import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.translator import router as translator_router

# Setup Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Learn English API",
    description="API untuk menerjemahkan teks Indonesia ke Inggris dan melakukan parsing tata bahasa menggunakan NLP.",
    version="1.0.0"
)

# Mengatur CORS middleware agar API dapat diakses dari Web Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Menyertakan router dengan versi prefix
app.include_router(translator_router, prefix="/api/v1", tags=["Translator"])

@app.get("/")
def read_root():
    logger.info("Root endpoint accessed")
    return {
        "message": "Welcome to Learn English API",
        "docs": "/docs"
    }
