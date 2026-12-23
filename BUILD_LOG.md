# Build Log

## Local development
### Backend
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

### Frontend
```powershell
cd frontend
npm install
npm run dev
```

## Production deployment
- Frontend hosting: Vercel
- Frontend URL: https://meterline-frontend-mocha.vercel.app/
- Backend hosting: Render
- Backend URL: https://meterline-backend-a7v1.onrender.com
- API docs: https://meterline-backend-a7v1.onrender.com/docs

## Deployment configuration
- Vercel root directory: `frontend`
- Render root directory: `backend`
- Render build command: `pip install -r requirements.txt`
- Render start command: `python -m uvicorn main:app --host 0.0.0.0 --port $PORT`

## Notes
The deployed frontend/backend connection and report CRUD flow were manually verified. Render's free service may spin down when inactive. SQLite file persistence on the free instance is not guaranteed.
