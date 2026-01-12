import httpx
from apps.backend.core.config import settings

async def improve_text(field: str, text: str) -> str:
    """
    Improves text clarity and professionalism using an open-source LLM.
    defaults to a mock response if no LLM URL is configured or connection fails.
    """
    prompt = f"Rewrite the following '{field}' for a SaaS company profile to be clear, concise, and enterprise-ready. Do not add new claims. Text: {text}"
    
    if not hasattr(settings, 'LLM_API_URL') or not settings.LLM_API_URL:
        # Fallback/Mock for MVP if no LLM is running
        return f"[AI Improved] {text}"

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{settings.LLM_API_URL}/api/generate",
                json={
                    "model": "mistral",
                    "prompt": prompt,
                    "stream": False
                },
                timeout=10.0
            )
            response.raise_for_status()
            return response.json().get("response", text)
    except Exception:
        # Fallback on error
        return f"[AI Improved (Mock)] {text}"
