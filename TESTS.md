# Tests

## Automated backend tests
Test file: `backend/test_main.py`

Run locally from the backend directory:
```powershell
python -m pytest test_main.py -v
```

## Test coverage included
1. Home endpoint
2. Health endpoint
3. Provider listing endpoint
4. Workload analysis endpoint
5. Cost calculation endpoint
6. Workload optimization endpoint
7. Saved workload reports endpoint
8. Saved optimization reports endpoint

## Recorded result
The test run completed with **8 passed, 0 failed**. The run emitted deprecation warnings from dependencies; these did not cause test failures.

## Manual checks
- Swagger API docs opened on the deployed backend.
- Deployed workload report creation was checked.
- Deployed report viewing was checked.
- Deployed report deletion was checked.

## CI status
No continuous-integration workflow was configured for this repository at the time of writing. The local pytest result should not be described as a green CI run.
