import io
import json
import os
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from PIL import Image


# Optional: set via env var when deploying (e.g., your Netlify domain)
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "*")

app = FastAPI(title="Calorie Analysis Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in ALLOWED_ORIGINS.split(",") if origin.strip()] or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ----------- Models / Schemas -----------

class FoodPart(BaseModel):
    name: str
    calories: float
    protein: float
    fat: float
    carbs: float
    per: str


class NutritionData(BaseModel):
    foodName: str
    isMultiPart: bool
    parts: Optional[List[FoodPart]] = None
    totalCalories: Optional[float] = None
    totalProtein: Optional[float] = None
    totalFat: Optional[float] = None
    totalCarbs: Optional[float] = None


# ----------- Load Foods Taxonomy -----------

FOODS_PATH = os.path.join(os.path.dirname(__file__), "foods.json")
with open(FOODS_PATH, "r", encoding="utf-8") as f:
    FOODS: Dict[str, Any] = json.load(f)


# ----------- Load Model (Ultralytics YOLO) -----------

MODEL_PATH = os.getenv("MODEL_PATH", os.path.join(os.path.dirname(__file__), "best.pt"))
_model = None


def get_model():
    global _model
    if _model is None:
        try:
            from ultralytics import YOLO  # type: ignore
        except Exception as exc:  # pragma: no cover
            raise RuntimeError(
                "Ultralytics not installed. Ensure 'ultralytics' is in requirements.txt"
            ) from exc
        if not os.path.isfile(MODEL_PATH):
            # Try alternate location: repo root best.pt if mounted
            alt = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "best.pt"))
            if os.path.isfile(alt):
                model_path = alt
            else:
                model_path = MODEL_PATH
        else:
            model_path = MODEL_PATH
        _model = YOLO(model_path)
    return _model


# ----------- Helpers -----------

def pil_from_upload(file: UploadFile) -> Image.Image:
    content = file.file.read()
    try:
        img = Image.open(io.BytesIO(content)).convert("RGB")
        return img
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid image file") from exc


def map_prediction_to_nutrition(predicted_label: str) -> NutritionData:
    # Normalize key matching (case-insensitive)
    labels = {k.lower(): k for k in FOODS.keys()}
    if predicted_label.lower() not in labels:
        # Fallback: unknown class
        return NutritionData(
            foodName=predicted_label,
            isMultiPart=False,
            totalCalories=0,
            totalProtein=0,
            totalFat=0,
            totalCarbs=0,
        )

    key = labels[predicted_label.lower()]
    data: Dict[str, Any] = FOODS[key]

    if "parts" in data and isinstance(data["parts"], list) and len(data["parts"]) > 0:
        parts = [FoodPart(**p) for p in data["parts"]]
        return NutritionData(foodName=key, isMultiPart=True, parts=parts)

    # Aggregate single item fields
    return NutritionData(
        foodName=key,
        isMultiPart=False,
        totalCalories=float(data.get("calories", 0)),
        totalProtein=float(data.get("protein", 0)),
        totalFat=float(data.get("fat", 0)),
        totalCarbs=float(data.get("carbs", 0)),
    )


# ----------- Routes -----------

@app.get("/health")
def health() -> Dict[str, str]:
    return {"status": "ok"}


@app.get("/foods")
def list_foods() -> Dict[str, Any]:
    return FOODS


@app.post("/predict-image", response_model=NutritionData)
async def predict_image(file: UploadFile = File(...)) -> NutritionData:
    if file.content_type is None or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload an image file")

    image = pil_from_upload(file)

    # Run model prediction
    model = get_model()
    try:
        results = model.predict(image, verbose=False)
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Model inference failed") from exc

    # Extract top predicted class name
    predicted_label: Optional[str] = None
    try:
        # ultralytics results: results[0].names and probs or boxes
        r = results[0]
        if hasattr(r, "probs") and r.probs is not None:
            # classification
            idx = int(r.probs.top1)
            predicted_label = r.names[idx]
        elif hasattr(r, "boxes") and r.boxes is not None and len(r.boxes) > 0:
            # detection: take first/highest confidence box class
            idx = int(r.boxes.cls[0].item())
            predicted_label = r.names[idx]
    except Exception:
        predicted_label = None

    if not predicted_label:
        raise HTTPException(status_code=422, detail="Could not determine food from image")

    return map_prediction_to_nutrition(predicted_label)


@app.exception_handler(HTTPException)
async def http_exception_handler(_, exc: HTTPException):
    # Uniform error payloads
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=int(os.getenv("PORT", "8000")), reload=True)


