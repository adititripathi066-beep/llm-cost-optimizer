# Development Log

## Project
Meterline – LLM Cost Optimizer

## Development summary
- Created a React + TypeScript frontend using Vite.
- Built dashboard, workload analyzer, cost calculator, model comparison and saved reports interfaces.
- Created a FastAPI backend with workload analysis, cost calculation, provider listing, optimization and report CRUD endpoints.
- Added SQLAlchemy models and SQLite storage for saved workload and optimization reports.
- Added eight automated backend tests using pytest and TestClient.
- Deployed the frontend to Vercel and backend to Render.
- Updated backend CORS configuration to allow the deployed frontend.
- Added project setup, API and deployment information to README.

## Verification performed
- Cost calculation example: 1,000,000 input tokens at $2 per million plus 500,000 output tokens at $8 per million returns an estimated $6.
- Optimization example using the configured reference table: 1,000,000 input tokens and 500,000 output tokens selected Mistral Small at an estimated $0.25; the highest configured model estimate was $2.80.
- Eight backend tests passed locally.
- Deployed report creation, viewing and deletion were manually checked.

## Known limitations
- No CI workflow was configured.
- Pricing is illustrative and must be verified against current provider pricing before production use.
- Workload analysis is rule-based/static, not an actual LLM call.
- Customer discovery is incomplete. Only preliminary information from one developer contact is available; this is not represented as a completed 10–15 minute interview.
- SQLite on the Render free filesystem may not provide durable persistence across restarts or redeploys.
