from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional

from services.model_service import model_service

router = APIRouter()


class PredictRequest(BaseModel):
    text: str = Field(..., description="User input text")
    topic: Optional[str] = Field(default="", description="Optional topic filter")


class PredictResponse(BaseModel):
    prediction: str
    confidence: float


@router.post("/predict", response_model=PredictResponse)
async def predict(req: PredictRequest):
    if not req.text or req.text.strip() == "":
        raise HTTPException(status_code=400, detail="Text input cannot be empty.")

    try:
        prediction, confidence = model_service.predict(req.text, req.topic or "")
        return {"prediction": prediction, "confidence": confidence}
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"An unexpected error occurred: {exc}") from exc
