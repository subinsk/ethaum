import httpx
from apps.backend.core.config import settings

async def generate_launch_content(field: str, company_context: dict) -> str:
    """
    Generates launch copy based on company context.
    """
    prompt = f"""
    Generate a {field} for a product launch.
    Company Context: {company_context}
    
    Rules:
    - Tone: Enterprise-credible, professional.
    - No hype language (e.g., 'Revolutionary', 'Game-changing').
    - Strict adherence to provided context.
    """

    if not hasattr(settings, 'LLM_API_URL') or not settings.LLM_API_URL:
        return f"[AI Generated {field}]: Based on {company_context.get('solution_description', 'input')}"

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
            return response.json().get("response", "AI Generation Failed")
    except Exception:
        return f"[AI Generated {field} (Mock)]"
