from pydantic import BaseModel, Field
from typing import List, Optional

class ModelInfo(BaseModel):
    name: str = Field(..., description="Nama identifier model")
    display_name: str = Field(..., description="Nama tampilan model")
    description: str = Field(..., description="Deskripsi model")

class ModelsResponse(BaseModel):
    models: List[ModelInfo] = Field(..., description="Daftar model yang tersedia")

class TranslateRequest(BaseModel):
    text: str = Field(..., description="Teks Bahasa Indonesia yang ingin diterjemahkan")
    model: Optional[str] = Field(None, description="Nama model LLM (contoh: 'gemini-2.5-flash-lite', 'qwen2.5')")

class TokenAnalysis(BaseModel):
    index: int = Field(..., description="Indeks urutan kata (0-indexed)")
    text: str = Field(..., description="Kata / token asli")
    lemma: str = Field(..., description="Kata dasar (lemma)")
    pos: str = Field(..., description="Part of Speech (POS) tag asli")
    pos_description: str = Field(..., description="Deskripsi jenis kata dalam Bahasa Indonesia")
    dependency: str = Field(..., description="Dependency parsing tag asli")
    dependency_description: str = Field(..., description="Deskripsi hubungan peran tata bahasa dalam Bahasa Indonesia")
    head_index: int = Field(..., description="Indeks kata induk/parent (head) dalam kalimat")

class VisualizeResponse(BaseModel):
    svg: str = Field(..., description="String SVG dari visualisasi dependency tree spaCy")


class TranslateResponse(BaseModel):
    original_text: str = Field(..., description="Teks asli Bahasa Indonesia")
    translated_text: str = Field(..., description="Teks hasil terjemahan Bahasa Inggris")

class AnalyzeRequest(BaseModel):
    text: str = Field(..., description="Teks Bahasa Inggris yang ingin dianalisis tata bahasanya")

class AnalyzeResponse(BaseModel):
    text: str = Field(..., description="Teks yang dianalisis")
    analysis: List[TokenAnalysis] = Field(..., description="Hasil analisis tata bahasa (NLP)")

