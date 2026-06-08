from fastapi import APIRouter, HTTPException, Header
from typing import Optional
from app.schemas.translator import TranslateRequest, TranslateResponse, AnalyzeRequest, AnalyzeResponse, VisualizeResponse
from app.services.llm_service import llm_service
from app.services.spacy_service import spacy_service

router = APIRouter()

@router.post("/translate", response_model=TranslateResponse)
async def translate_text(
    request: TranslateRequest,
    google_api_key: Optional[str] = Header(None, description="Google API Key untuk autentikasi Gemini")
):
    try:
        # Terjemahkan teks menggunakan LLM yang dipilih dan API key dari header
        translated_text = llm_service.translate(
            text=request.text, 
            model_name=request.model,
            api_key=google_api_key
        )
        
        return TranslateResponse(
            original_text=request.text,
            translated_text=translated_text
        )
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Terjadi kesalahan internal saat translasi: {str(e)}")

@router.post("/analyzer", response_model=AnalyzeResponse)
async def analyze_text(request: AnalyzeRequest):
    try:
        # Analisis tata bahasa teks Bahasa Inggris menggunakan spaCy
        analysis = spacy_service.analyze_text(request.text)
        
        return AnalyzeResponse(
            text=request.text,
            analysis=analysis
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Terjadi kesalahan internal saat menganalisis: {str(e)}")

@router.post("/visualize", response_model=VisualizeResponse)
async def visualize_text(request: AnalyzeRequest):
    try:
        # Menghasilkan SVG dependency tree menggunakan spaCy
        svg_content = spacy_service.get_svg_tree(request.text)
        
        return VisualizeResponse(
            svg=svg_content
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Terjadi kesalahan internal saat visualisasi: {str(e)}")


