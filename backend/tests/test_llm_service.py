import sys
import os
import pytest
from unittest.mock import MagicMock, patch, AsyncMock

# Menambahkan root backend ke path agar bisa import app
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.services.llm_service import llm_service

def test_list_models_returns_exact_3_models():
    models = llm_service.list_models()
    assert len(models) == 3, "Harusnya hanya ada 3 model"
    model_names = [m["name"] for m in models]
    assert "gemini-2.5-flash" in model_names
    assert "gemma-4-26b-a4b-it" in model_names
    assert "gemma-4-31b-it" in model_names
    assert "gemini-1.5-flash" not in model_names

@patch("httpx.Client.post")
def test_translate_gemma_payload(mock_post):
    # Mock respons dari REST API Gemini
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        "candidates": [
            {
                "content": {
                    "parts": [{"text": "How much is the ticket?"}]
                }
            }
        ]
    }
    mock_post.return_value = mock_response

    # Panggil translate dengan model Gemma
    result = llm_service.translate(
        text="Berapa harga tiket?",
        model_name="gemma-4-31b-it",
        api_key="fake_key"
    )

    assert result == "How much is the ticket?"
    
    # Ambil payload yang dikirimkan
    called_args, called_kwargs = mock_post.call_args
    sent_payload = called_kwargs["json"]
    
    # Pastikan payload mengandung thinkingConfig dengan level minimal
    assert "thinkingConfig" in sent_payload["generationConfig"]
    assert sent_payload["generationConfig"]["thinkingConfig"]["thinkingLevel"] == "minimal"
    assert "systemInstruction" in sent_payload

@patch("httpx.Client.post")
def test_translate_gemini_payload(mock_post):
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        "candidates": [
            {
                "content": {
                    "parts": [{"text": "How much is the ticket?"}]
                }
            }
        ]
    }
    mock_post.return_value = mock_response

    # Panggil translate dengan model Gemini (tanpa thinkingConfig)
    result = llm_service.translate(
        text="Berapa harga tiket?",
        model_name="gemini-2.5-flash",
        api_key="fake_key"
    )

    assert result == "How much is the ticket?"
    
    called_args, called_kwargs = mock_post.call_args
    sent_payload = called_kwargs["json"]
    
    # Pastikan TIDAK mengandung thinkingConfig
    assert "thinkingConfig" not in sent_payload["generationConfig"]

@pytest.mark.anyio
@patch("app.services.llm_service.ChatGoogleGenerativeAI")
async def test_translate_stream_gemma(mock_chat_class):
    # Setup mock untuk async stream menggunakan LangChain
    mock_llm = MagicMock()
    
    async def mock_astream(*args, **kwargs):
        class MockChunk:
            def __init__(self, content):
                self.content = content
        yield MockChunk("How ")
        yield MockChunk("much?")
        
    mock_llm.astream = mock_astream
    mock_chat_class.return_value = mock_llm
    
    chunks = []
    async for chunk in llm_service.translate_stream(
        text="Berapa?",
        model_name="gemma-4-31b-it",
        api_key="fake_key"
    ):
        chunks.append(chunk)
        
    assert "".join(chunks) == "Howmuch?"

@patch("app.services.llm_service.ChatOllama")
def test_translate_ollama(mock_ollama_class):
    mock_llm = MagicMock()
    mock_response = MagicMock()
    mock_response.content = "Ollama response"
    mock_llm.invoke.return_value = mock_response
    mock_ollama_class.return_value = mock_llm

    result = llm_service.translate(
        text="Halo",
        model_name="qwen2.5"
    )
    
    assert result == "Ollama response"
    mock_ollama_class.assert_called_once_with(model="qwen2.5", temperature=0.1)

@pytest.mark.anyio
@patch("app.services.llm_service.ChatOllama")
async def test_translate_stream_ollama(mock_ollama_class):
    mock_llm = MagicMock()
    
    async def mock_astream(*args, **kwargs):
        chunk1 = MagicMock()
        chunk1.content = "Ollama "
        yield chunk1
        chunk2 = MagicMock()
        chunk2.content = "stream"
        yield chunk2
        
    mock_llm.astream = mock_astream
    mock_ollama_class.return_value = mock_llm

    chunks = []
    async for chunk in llm_service.translate_stream(
        text="Halo",
        model_name="qwen2.5"
    ):
        chunks.append(chunk)
        
    assert "".join(chunks) == "Ollamastream"

if __name__ == "__main__":
    pytest.main(["-v", __file__])
