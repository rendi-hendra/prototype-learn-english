from typing import Optional
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_ollama import ChatOllama
from langchain_core.messages import SystemMessage, HumanMessage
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

    def translate(self, text: str, model_name: Optional[str] = None, api_key: Optional[str] = None) -> str:
        # Tentukan model default jika tidak dikirim dari body
        if not model_name:
            model_name = settings.GEMINI_MODEL or "gemini-2.5-flash-lite"
            
        messages = [
            SystemMessage(content="Tugas Anda adalah menerjemahkan kalimat yang diberikan oleh pengguna ke dalam Bahasa Inggris. Hanya kembalikan teks hasil terjemahannya saja, tanpa tambahan kalimat basa-basi atau penjelasan apa pun."),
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
                llm = ChatGoogleGenerativeAI(
                    model=model_name,
                    google_api_key=active_key,
                    temperature=0.1
                )
                response = llm.invoke(messages)
                return self._get_content_string(response.content)
            except Exception as e:
                raise ValueError(f"Gagal memanggil model Gemini ({model_name}): {str(e)}")
        else:
            # Model selain Gemini/Gemma dianggap sebagai model Ollama lokal
            try:
                llm = ChatOllama(
                    model=model_name,
                    temperature=0.1
                )
                response = llm.invoke(messages)
                return self._get_content_string(response.content)
            except Exception as e:
                raise ValueError(f"Gagal memanggil model Ollama lokal ({model_name}). Pastikan aplikasi Ollama aktif. Error: {str(e)}")

llm_service = LLMService()
