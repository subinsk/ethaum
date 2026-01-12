from fastapi import APIRouter, Depends
from apps.backend.api.deps import get_current_user
from apps.backend.models.user import User
from apps.backend.schemas.company import AIRequest, AIResponse
from packages.ai_services.generation.text_improvement import improve_text

router = APIRouter()

@router.post("/improve-text", response_model=AIResponse)
async def improve_company_text(
    request: AIRequest,
    current_user: User = Depends(get_current_user)
):
    improved = await improve_text(request.field, request.text)
    return AIResponse(improved_text=improved)
