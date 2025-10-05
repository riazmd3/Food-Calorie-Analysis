Calorie Analysis Backend (FastAPI)

Endpoints
- POST /predict-image: multipart/form-data with field `file` (image). Returns NutritionData matching the frontend `types.ts` shape.
- GET /foods: returns the foods taxonomy JSON.
- GET /health: basic health check.

Local run
1) Python 3.10+ recommended
2) cd backend
3) pip install -r requirements.txt
4) Place `best.pt` in `backend/` or set `MODEL_PATH` env var
5) uvicorn main:app --host 0.0.0.0 --port 8000

Environment
- ALLOWED_ORIGINS: comma-separated list of origins (e.g., your Netlify URL)
- MODEL_PATH: path to best.pt relative to repo root or absolute

Render deployment
- Use `render.yaml` provided. Set environment variables:
  - ALLOWED_ORIGINS=https://your-site.netlify.app
  - MODEL_PATH=backend/best.pt (upload model via Render disk or from repo if allowed)

Frontend integration
- Set VITE_API_BASE_URL to your Render service URL.


