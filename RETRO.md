# Retrospective

## What went well
- Delivered a working frontend and FastAPI backend.
- Connected frontend actions to backend API endpoints.
- Added SQLite-backed saved workload and optimization reports.
- Verified create, view and delete flows in the deployed application.
- Added eight automated backend tests; all eight passed locally.
- Published the application and API documentation.

## Challenges
- Configuring deployment root directories and build/start commands.
- Resolving CORS between Vercel and Render.
- Handling the fact that the deployed environment has a separate database from local development.
- Keeping the scope achievable while learning the stack.

## What could be improved
- Add managed PostgreSQL or a persistent disk for durable production data.
- Add a real LLM-powered workload classification flow.
- Integrate verified provider pricing sources and scheduled updates.
- Implement and measure caching, batching and routing rather than only recommending them.
- Add CI and expand automated tests.
- Complete genuine customer discovery interviews and document consented notes.

## Key learning
A deployed demo and a production-ready product are different. Claims about savings, live prices, integrations and customer validation must be supported by measured evidence.
