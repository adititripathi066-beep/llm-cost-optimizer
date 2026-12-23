# Meterline – Architecture

## Overview
Meterline is a web application for estimating and comparing configured LLM model costs. The frontend is a React + TypeScript application built with Vite. The backend is a FastAPI service. Saved reports are stored through SQLAlchemy in SQLite.

## Main components
- **Frontend:** React, TypeScript, Vite, React Router, Recharts, Lucide React.
- **Backend:** Python, FastAPI, Pydantic, SQLAlchemy.
- **Database:** SQLite (`meterline.db`).
- **Deployment:** Frontend on Vercel; backend on Render.

## Request flow
1. A user enters a workload description and token estimate in the frontend.
2. The frontend sends the request to the FastAPI backend.
3. The backend validates input and returns rule-based analysis recommendations.
4. For cost optimization, the backend calculates estimated costs using the configured provider reference table and sorts the results.
5. Saved workload and optimization reports are persisted in SQLite and retrieved through API endpoints.

## Important implementation boundaries
- Workload analysis currently uses predefined recommendations; it is not an LLM-powered intake pipeline.
- Provider prices are illustrative configured reference values, not live API pricing.
- Prompt caching, batching and routing are currently recommendations, not integrated execution features.
- Render's local filesystem may be ephemeral on a free service. SQLite persistence across restarts/redeploys is not guaranteed.

## API
The FastAPI Swagger UI is available at `/docs` on the deployed backend.
