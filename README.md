# Rift Rewind — Hackathon 2025

**Short description**  
Rift Rewind is a hackathon project that provides a small web app + backend to analyze and replay League-like match events and generate insights for players. The project contains two main parts: a TypeScript frontend and a Python backend.

## Repo structure
	/
	├─ frontend/ # TypeScript/React UI
	├─ backend/ # Python API and insight logic
	├─ .gitignore
	└─ README.md

	
## Tech stack
- Frontend: TypeScript (React / Next.js or create-react-app — check `frontend/package.json`).
- Backend: Python (Flask / FastAPI / Lambda handler — check `backend/` files).

## Quick start — Local (recommended)

### 1) Backend
1. `cd backend`
2. Create virtualenv:
   ```bash
   python -m venv .venv
   source .venv/bin/activate    # macOS / Linux
   .venv\Scripts\activate       # Windows
3. Install dependencies:
   
	pip install -r requirements.txt


4. Start the API:

	If Flask: export FLASK_APP=app.py && flask run
	If FastAPI: uvicorn app:app --reload
	
	Or follow the backend README / handler instructions in backend/
	
	Confirm an endpoint like http://localhost:5000/api/bedrock-insight responds.

2) Frontend

		cd frontend

		npm install or yarn


Configure environment:

Create .env.local (or .env) and set NEXT_PUBLIC_API_BASE_URL or similar to http://localhost:5000.

Start dev server:

	npm run dev
	# or
	yarn dev


Open http://localhost:3000 (or printed URL) and test the UI.









	 
