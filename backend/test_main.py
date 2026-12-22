
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_home():
    response = client.get("/")
    assert response.status_code == 200


def test_health():
    response = client.get("/health")
    assert response.status_code == 200


def test_get_providers():
    response = client.get("/providers")
    assert response.status_code == 200
    assert response.json()["total_providers"] >= 6


def test_analyze_workload():
    response = client.post(
        "/analyze",
        json={
            "description": "AI customer support chatbot for customer queries",
            "monthly_input_tokens": 1000000
        }
    )
    assert response.status_code == 200


def test_calculate_cost():
    response = client.post(
        "/calculate-cost",
        json={
            "input_tokens": 1000000,
            "output_tokens": 500000,
            "input_price": 2,
            "output_price": 8
        }
    )
    assert response.status_code == 200


def test_optimize_workload():
    response = client.post(
        "/optimize",
        json={
            "input_tokens": 1000000,
            "output_tokens": 500000,
            "input_price": 2,
            "output_price": 8
        }
    )
    assert response.status_code == 200
    assert response.json()["recommended_model"]


def test_get_saved_reports():
    response = client.get("/reports")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_optimization_reports():
    response = client.get("/optimization-reports")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
