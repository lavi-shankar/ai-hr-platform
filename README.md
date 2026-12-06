# AI HR Platform starter

## Backend

From `backend`, install the Python dependencies and start the API:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The health endpoint is available at `http://localhost:8000/health` and returns `{"status":"ok"}`.

Copy `backend/.env.example` to `backend/.env` and set `GEMINI_API_KEY` before using `POST /upload-resume`. Send a PDF as the `file` form field and the target role as `job_role`. The endpoint extracts text with PyMuPDF and sends that text to Gemini to create one intro, two resume-specific deep-dive, and two STAR behavioral questions. The extracted resume text is returned in the response; it is not written to a file by this endpoint.

## Frontend

From `frontend`, install the Node dependencies and start Next.js:

```powershell
npm install
npm run dev
```

Open `http://localhost:3000` and select **Check API health**. To use a different API address, set `NEXT_PUBLIC_API_BASE_URL` (see `frontend/.env.example`). The backend's allowed frontend origins can be set with `FRONTEND_ORIGINS` (see `backend/.env.example`).
