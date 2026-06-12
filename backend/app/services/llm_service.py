import json
import httpx
from typing import Optional
import logging
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_ollama import ChatOllama
from langchain_core.messages import SystemMessage, HumanMessage

logger = logging.getLogger(__name__)
from app.core.config import settings

class LLMService:
    def _get_content_string(self, content) -> str:
        if isinstance(content, list):
            content_text = ""
            for part in content:
                if isinstance(part, str):
                    content_text += part
                elif isinstance(part, dict) and "text" in part:
                    content_text += part["text"]
                elif hasattr(part, "text"):
                    content_text += part.text
            return content_text.strip()
        return str(content).strip()

    def list_models(self, api_key: Optional[str] = None) -> list:
        # Mengembalikan daftar model spesifik yang telah ditentukan
        return [
            {
                "name": "gemini-2.5-flash",
                "display_name": "Gemini 2.5 Flash",
                "description": "Model Gemini 2.5 Flash untuk keseimbangan kecepatan dan akurasi"
            },
            {
                "name": "gemma-4-26b-a4b-it",
                "display_name": "Gemma 4-26B A4B IT",
                "description": "Model open-weights Gemma generasi 4 (26B)"
            },
            {
                "name": "gemma-4-31b-it",
                "display_name": "Gemma 4-31B IT",
                "description": "Model open-weights Gemma generasi 4 (31B)"
            }
        ]

    def translate(self, text: str, model_name: Optional[str] = None, api_key: Optional[str] = None) -> str:
        if not model_name:
            model_name = "gemma-4-31b-it"
            
        messages = [
            SystemMessage(content="Tugas Anda adalah menerjemahkan kalimat yang diberikan pengguna ke dalam Bahasa Inggris. Jika tidak ada instruksi tambahan, hanya kembalikan teks terjemahannya saja tanpa basa-basi. Jika pengguna memberikan instruksi tambahan (seperti meminta penjelasan, grammar, dsb), patuhi instruksi tersebut dan berikan terjemahan beserta yang diminta."),
            HumanMessage(content=text),
        ]
        
        # Tentukan provider berdasarkan nama model
        model_lower = model_name.lower()
        is_google = "gemini" in model_lower or "gemma" in model_lower
        
        if is_google:
            # Menggunakan API Key dari header, jika tidak ada fallback ke .env
            active_key = api_key or settings.GOOGLE_API_KEY
            if not active_key:
                raise ValueError("API Key Gemini tidak ditemukan. Kirimkan melalui header 'google-api-key' atau atur di file .env.")
            
            try:
                # Menggunakan endpoint REST API secara langsung agar model fleksibel
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={active_key}"
                headers = {"Content-Type": "application/json"}
                
                models_with_thinking = ["gemma-4-31b-it", "gemma-4-26b-a4b-it"]
                
                if model_name in models_with_thinking:
                    payload = {
                        "contents": [
                            {"parts": [{"text": text}]}
                        ],
                        "systemInstruction": {
                            "parts": [{"text": "Tugas Anda adalah menerjemahkan kalimat yang diberikan pengguna ke dalam Bahasa Inggris. Jika tidak ada instruksi tambahan, hanya kembalikan teks terjemahannya saja tanpa basa-basi. Jika pengguna memberikan instruksi tambahan (seperti meminta penjelasan, grammar, dsb), patuhi instruksi tersebut dan berikan terjemahan beserta yang diminta."}]
                        },
                        "generationConfig": {
                            "temperature": 0.1,
                            "topP": 0.9,
                            "topK": 20,
                            "thinkingConfig": {
                                "thinkingLevel": "minimal"
                            }
                        }
                    }
                else:
                    payload = {
                        "contents": [
                            {"parts": [
                                {"text": "Tugas Anda adalah menerjemahkan kalimat yang diberikan pengguna ke dalam Bahasa Inggris. Jika tidak ada instruksi tambahan, hanya kembalikan teks terjemahannya saja tanpa basa-basi. Jika pengguna memberikan instruksi tambahan (seperti meminta penjelasan, grammar, dsb), patuhi instruksi tersebut dan berikan terjemahan beserta yang diminta."},
                                {"text": text}
                            ]}
                        ],
                        "generationConfig": {
                            "temperature": 0.1,
                            "topP": 0.9,
                            "topK": 20
                        }
                    }
                
                with httpx.Client() as client:
                    logger.info(f"Sending request to Gemini API (model: {model_name})")
                    response = client.post(url, headers=headers, json=payload, timeout=30.0)
                    response.raise_for_status()
                    data = response.json()
                    
                    if "candidates" in data and len(data["candidates"]) > 0:
                        return data["candidates"][0]["content"]["parts"][0]["text"].strip()
                    else:
                        logger.error(f"No text response from model: {data}")
                        raise ValueError("Tidak ada respons teks dari model.")
            except httpx.HTTPStatusError as e:
                error_detail = e.response.text
                logger.error(f"HTTPStatusError from Gemini API: {e.response.status_code} - {error_detail}")
                raise ValueError(f"Gagal memanggil REST API Gemini ({model_name}): {e.response.status_code} - {error_detail}")
            except Exception as e:
                logger.error(f"Exception from Gemini API: {e}", exc_info=True)
                raise ValueError(f"Gagal memanggil REST API Gemini ({model_name}): {str(e)}")
        else:
            # Model selain Gemini/Gemma dianggap sebagai model Ollama lokal
            try:
                logger.info(f"Invoking local Ollama model: {model_name}")
                llm = ChatOllama(
                    model=model_name,
                    temperature=0.1
                )
                response = llm.invoke(messages)
                return self._get_content_string(response.content)
            except Exception as e:
                logger.error(f"Exception from Ollama model: {e}", exc_info=True)
                raise ValueError(f"Gagal memanggil model Ollama lokal ({model_name}). Pastikan aplikasi Ollama aktif. Error: {str(e)}")

    async def translate_stream(self, text: str, model_name: Optional[str] = None, api_key: Optional[str] = None):
        if not model_name:
            model_name = "gemma-4-31b-it"
            
        messages = [
            SystemMessage(content="Tugas Anda adalah menerjemahkan kalimat yang diberikan pengguna ke dalam Bahasa Inggris. Jika tidak ada instruksi tambahan, hanya kembalikan teks terjemahannya saja tanpa basa-basi. Jika pengguna memberikan instruksi tambahan (seperti meminta penjelasan, grammar, dsb), patuhi instruksi tersebut dan berikan terjemahan beserta yang diminta."),
            HumanMessage(content=text),
        ]
        
        # Tentukan provider berdasarkan nama model
        model_lower = model_name.lower()
        
        if model_name.startswith("gemini-") or model_name.startswith("gemma-"):
            # Menggunakan API Key dari header, jika tidak ada fallback ke .env
            active_key = api_key or settings.GOOGLE_API_KEY
            if not active_key:
                yield "Error: API Key Gemini tidak ditemukan. Atur di .env atau kirim via header."
                return

            if model_name.startswith("gemma-"):
                try:
                    logger.info(f"Starting async stream to Google Gemini via LangChain (model: {model_name})")
                    llm = ChatGoogleGenerativeAI(
                        model=model_name,
                        google_api_key=active_key,
                        temperature=0.1
                    )
                    async for chunk in llm.astream(messages):
                        yield self._get_content_string(chunk.content)
                except Exception as e:
                    logger.error(f"Exception from LangChain Gemini model during stream: {e}", exc_info=True)
                    yield f"Error: Gagal memanggil model Gemini/Gemma via LangChain ({model_name}). Error: {str(e)}"
            else:
                # Gemini 2.5 Flash biarkan saja menggunakan REST API
                try:
                    # Endpoint dengan alt=sse untuk streaming chunk per chunk
                    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={active_key}"
                    headers = {"Content-Type": "application/json"}
                    
                    payload = {
                        "contents": [
                            {"parts": [
                                {"text": "Tugas Anda adalah menerjemahkan kalimat yang diberikan pengguna ke dalam Bahasa Inggris. Jika tidak ada instruksi tambahan, hanya kembalikan teks terjemahannya saja tanpa basa-basi. Jika pengguna memberikan instruksi tambahan (seperti meminta penjelasan, grammar, dsb), patuhi instruksi tersebut dan berikan terjemahan beserta yang diminta."},
                                {"text": text}
                            ]}
                        ],
                        "generationConfig": {
                            "temperature": 0.1,
                            "topP": 0.9,
                            "topK": 20
                        }
                    }
                    
                    async with httpx.AsyncClient() as client:
                        logger.info(f"Starting async stream to Gemini API (model: {model_name})")
                        async with client.stream("POST", url, headers=headers, json=payload, timeout=30.0) as response:
                            if response.status_code != 200:
                                await response.aread()
                                error_detail = response.text
                                logger.error(f"HTTP Error from Gemini API during stream: {response.status_code} - {error_detail}")
                                yield f"Error: Gagal memanggil REST API Gemini ({model_name}): {response.status_code} - {error_detail}"
                                return

                            async for line in response.aiter_lines():
                                if line.startswith("data: "):
                                    data_str = line[6:]
                                    try:
                                        data = json.loads(data_str)
                                        if "candidates" in data and len(data["candidates"]) > 0:
                                            chunk_text = data["candidates"][0]["content"]["parts"][0]["text"]
                                            yield chunk_text
                                    except json.JSONDecodeError:
                                        pass
                except httpx.RequestError as e:
                    logger.error(f"RequestError from Gemini API during stream: {e}", exc_info=True)
                    yield f"Error: Koneksi terputus saat memanggil REST API Gemini ({model_name}): {str(e)}"
        else:
            # Model selain Gemini/Gemma dianggap sebagai model Ollama lokal
            try:
                logger.info(f"Starting async stream to local Ollama model: {model_name}")
                llm = ChatOllama(
                    model=model_name,
                    temperature=0.1
                )
                async for chunk in llm.astream(messages):
                    yield self._get_content_string(chunk.content)
            except Exception as e:
                logger.error(f"Exception from Ollama model during stream: {e}", exc_info=True)
                yield f"Error: Gagal memanggil model Ollama lokal ({model_name}). Pastikan aplikasi Ollama aktif. Error: {str(e)}"

llm_service = LLMService()
