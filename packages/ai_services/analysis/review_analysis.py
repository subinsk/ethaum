import json
import httpx
from apps.backend.core.config import settings

async def analyze_review(text: str) -> dict:
    """
    Analyzes review text to extract signals.
    Returns plain dict corresponding to ReviewMetadata fields.
    """
    prompt = f"""
    Analyze the following B2B software review.
    Review: "{text}"
    
    Extract the following JSON (and ONLY JSON):
    {{
      "roi_signal": boolean, // does it mention Return on Investment or financial value?
      "time_to_value_signal": boolean, // does it mention speed of setup or time to value?
      "integration_complexity": "LOW" | "MEDIUM" | "HIGH" | null, // inferred complexity, null if not mentioned
      "sentiment_score": float, // -1.0 to 1.0
      "ai_summary": string // 2 sentence summary
    }}
    Rules: 
    - Be strict. If unsure, use false/null.
    - No hallucination.
    """

    default_result = {
        "roi_signal": False,
        "time_to_value_signal": False,
        "integration_complexity": None,
        "sentiment_score": 0.0,
        "ai_summary": "Analysis unavailable."
    }

    if not hasattr(settings, 'LLM_API_URL') or not settings.LLM_API_URL:
        # Mock logic
        return {
            "roi_signal": "roi" in text.lower(),
            "time_to_value_signal": "fast" in text.lower() or "quick" in text.lower(),
            "integration_complexity": "LOW" if "easy" in text.lower() else None,
            "sentiment_score": 0.8 if "good" in text.lower() else 0.0,
            "ai_summary": f"Summary: {text[:50]}..."
        }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{settings.LLM_API_URL}/api/generate",
                json={
                    "model": "mistral",
                    "prompt": prompt,
                    "stream": False,
                    "format": "json" 
                },
                timeout=15.0
            )
            response.raise_for_status()
            data = response.json()
            # Depending on LLM wrapper, might need parsing 'response' string or it's already json object?
            # Standard Ollama/OpenAI API returns text usually.
            content = data.get("response", "{}")
            try:
                parsed = json.loads(content)
                return parsed
            except json.JSONDecodeError:
                # If LLM failed to give strict JSON
                return default_result
                
    except Exception:
        return default_result
