from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.translator import router as translator_router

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
    return {
        "message": "Welcome to Learn English API",
        "docs": "/docs"
    }
