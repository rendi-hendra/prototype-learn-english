from fastapi import APIRouter, HTTPException, Header
from fastapi.responses import StreamingResponse
from typing import Optional
import logging
from app.schemas.translator import TranslateRequest, TranslateResponse, AnalyzeRequest, AnalyzeResponse, VisualizeResponse, ModelsResponse
from app.services.llm_service import llm_service
from app.services.spacy_service import spacy_service

logger = logging.getLogger(__name__)

router = APIRouter()

@router.get("/models", response_model=ModelsResponse)
async def get_models(google_api_key: Optional[str] = Header(None, description="Google API Key")):
    try:
        logger.info("Fetching available models")
        models = llm_service.list_models(api_key=google_api_key)
        return ModelsResponse(models=models)
    except ValueError as ve:
        logger.warning(f"Validation error in get_models: {ve}")
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Error in get_models: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Terjadi kesalahan saat mengambil daftar model: {str(e)}")

@router.post("/translate/stream")
async def translate_text_stream(
    request: TranslateRequest,
    google_api_key: Optional[str] = Header(None, description="Google API Key untuk autentikasi Gemini")
):
    logger.info(f"Streaming translation requested for model: {request.model}")
    async def event_generator():
        try:
            async for chunk in llm_service.translate_stream(
                text=request.text,
                model_name=request.model,
                api_key=google_api_key
            ):
                yield chunk
        except Exception as e:
            logger.error(f"Error during streaming translation: {e}", exc_info=True)
            yield f"Error: {str(e)}"

    return StreamingResponse(event_generator(), media_type="text/plain")

@router.post("/translate", response_model=TranslateResponse)
async def translate_text(
    request: TranslateRequest,
    google_api_key: Optional[str] = Header(None, description="Google API Key untuk autentikasi Gemini")
):
    try:
        logger.info(f"Translation requested for model: {request.model}")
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
        logger.warning(f"Validation error in translate: {ve}")
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Error in translate: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Terjadi kesalahan internal saat translasi: {str(e)}")

@router.post("/analyzer", response_model=AnalyzeResponse)
async def analyze_text(request: AnalyzeRequest):
    try:
        logger.info("Analysis requested")
        # Analisis tata bahasa teks Bahasa Inggris menggunakan spaCy
        analysis = spacy_service.analyze_text(request.text)
        
        return AnalyzeResponse(
            text=request.text,
            analysis=analysis
        )
    except Exception as e:
        logger.error(f"Error in analyzer: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Terjadi kesalahan internal saat menganalisis: {str(e)}")

@router.post("/visualize", response_model=VisualizeResponse)
async def visualize_text(request: AnalyzeRequest):
    try:
        logger.info("Visualization requested")
        # Menghasilkan SVG dependency tree menggunakan spaCy
        svg_content = spacy_service.get_svg_tree(request.text)
        
        return VisualizeResponse(
            svg=svg_content
        )
    except Exception as e:
        logger.error(f"Error in visualize: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Terjadi kesalahan internal saat visualisasi: {str(e)}")


