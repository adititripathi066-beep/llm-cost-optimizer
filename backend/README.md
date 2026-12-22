
# Meterline – LLM Cost Optimizer

Meterline is a web-based LLM Cost Optimizer that helps users compare estimated costs across different AI model providers and identify cost-effective models for their workloads.

## Features

- Workload analysis
- LLM model cost calculation
- Cost optimization across 6 AI providers
- Model comparison
- Saved workload reports
- Saved optimization reports
- Report viewing and deletion
- Dashboard for cost insights

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- CSS
- Recharts
- Lucide React

### Backend
- Python
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic

### Testing
- Pytest
- FastAPI TestClient
- HTTPX

## Supported Providers

The application currently includes reference pricing data for:

1. OpenAI
2. Anthropic
3. Google
4. Meta
5. Mistral
6. DeepSeek

Note: Provider pricing values are illustrative reference values and are not live verified prices.

## Project Structure

```text
llm-cost-optimizer/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── providers.py
│   ├── test_main.py
│   └── meterline.db
│
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── data/
    │   ├── utils/
    │   ├── App.tsx
    │   ├── App.css
    │   └── index.css
    └── package.json
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd llm-cost-optimizer
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install fastapi uvicorn sqlalchemy pydantic pytest httpx
```

Start backend:

```bash
python -m uvicorn main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Home |
| GET | /health | Health check |
| GET | /providers | List providers |
| POST | /analyze | Analyze workload |
| POST | /calculate-cost | Calculate estimated cost |
| POST | /optimize | Compare model costs |
| POST | /reports | Save workload report |
| GET | /reports | Get workload reports |
| GET | /optimization-reports | Get optimization reports |
| POST | /optimization-reports | Save optimization report |

## Automated Testing

The backend includes 8 automated tests.

Run tests using:

```bash
python -m pytest test_main.py -v
```

Latest test result:

**8 passed, 0 failed**

## Database

SQLite is used to store workload analysis reports and optimization reports.

SQLAlchemy manages database operations.

## Important Notes

- Model prices are illustrative reference values.
- Cost calculations are estimates based on configured pricing.
- Workload recommendations currently use predefined rules.
- The application does not currently connect to live provider billing accounts.

## Future Improvements

- Live provider pricing integration
- AI-powered workload analysis
- Advanced prompt caching and batching optimization
- Intelligent model routing
- User authentication
- Cloud deployment

## Author

Developed as an LLM Cost Optimization project.