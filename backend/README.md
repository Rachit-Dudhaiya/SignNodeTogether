# Backend

FastAPI owns frame validation and ISL inference. The model is intentionally optional in the scaffold; set `ISL_MODEL_PATH` after a trained bundle is available.

## Run

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
python -m uvicorn backend.app.main:app --reload --port 8000
```

Endpoints:

- `GET /health`
- `WS /ws/interpreter`

The shared feature contract is exactly 126 numeric values: two ordered hands, 21 landmarks per hand, and x/y/z coordinates.
