
from datetime import datetime

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

import json
from datetime import datetime

from database import engine, Base, get_db
import models
from providers import PROVIDERS


# Create database tables
Base.metadata.create_all(bind=engine)


# FastAPI application
app = FastAPI(
    title="Meterline API",
    version="1.0.0",
    description="LLM Cost Optimizer Backend"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://meterline-frontend-mocha.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request schemas
class WorkloadRequest(BaseModel):
    description: str = Field(min_length=10)
    monthly_input_tokens: int = Field(gt=0)


class CostRequest(BaseModel):
    input_tokens: int = Field(ge=0)
    output_tokens: int = Field(ge=0)
    input_price: float = Field(ge=0)
    output_price: float = Field(ge=0)



class OptimizationReportRequest(BaseModel):
    input_tokens: int = Field(ge=0)
    output_tokens: int = Field(ge=0)
    recommended_model: str
    recommended_provider: str
    lowest_cost: float = Field(ge=0)
    highest_cost: float = Field(ge=0)
    potential_savings: float = Field(ge=0)
    model_comparisons: list[dict]



# Home route
@app.get("/")
def home():
    return {
        "message": "Welcome to Meterline API",
        "status": "running"
    }


# Health route
@app.get("/health")
def health():
    return {
        "success": True,
        "status": "healthy"
    }


# Analyze workload
@app.post("/analyze")
def analyze_workload(data: WorkloadRequest):

    recommendations = [
        "Consider prompt caching for repeated queries",
        "Compare model costs before selecting a provider",
        "Use batch processing for non-urgent workloads"
    ]

    return {
        "success": True,
        "analysis_status": "Basic API analysis complete",
        "workload": data.description,
        "monthly_input_tokens": data.monthly_input_tokens,
        "recommendations": recommendations
    }


# Calculate API cost
@app.post("/calculate-cost")
def calculate_cost(data: CostRequest):

    input_cost = (
        data.input_tokens / 1_000_000
    ) * data.input_price

    output_cost = (
        data.output_tokens / 1_000_000
    ) * data.output_price

    total_cost = input_cost + output_cost

    return {
        "success": True,
        "input_tokens": data.input_tokens,
        "output_tokens": data.output_tokens,
        "input_cost": round(input_cost, 6),
        "output_cost": round(output_cost, 6),
        "total_cost": round(total_cost, 6),
        "currency": "USD"
    }


# Get all providers
@app.get("/providers")
def get_providers():

    return {
        "success": True,
        "total_providers": len(PROVIDERS),
        "providers": PROVIDERS
    }


# Optimize workload by comparing provider costs
@app.post("/optimize")
def optimize_workload(data: CostRequest):

    input_tokens = data.input_tokens
    output_tokens = data.output_tokens

    model_costs = []

    for provider in PROVIDERS:

        input_cost = (
            input_tokens / 1_000_000
        ) * provider["input_price"]

        output_cost = (
            output_tokens / 1_000_000
        ) * provider["output_price"]

        total_cost = input_cost + output_cost

        model_costs.append({
            "provider": provider["name"],
            "model": provider["model"],
            "estimated_cost": round(total_cost, 6)
        })

    model_costs.sort(
        key=lambda model: model["estimated_cost"]
    )

    cheapest = model_costs[0]
    most_expensive = model_costs[-1]

    savings = (
        most_expensive["estimated_cost"]
        - cheapest["estimated_cost"]
    )

    return {
        "success": True,
        "recommended_model": cheapest["model"],
        "recommended_provider": cheapest["provider"],
        "lowest_cost": cheapest["estimated_cost"],
        "highest_cost": most_expensive["estimated_cost"],
        "potential_savings": round(savings, 6),
        "savings_comparison": "Compared with the highest-cost listed model",
        "model_comparisons": model_costs
    }



import json


# Save optimization report
@app.post("/optimization-reports")
def save_optimization_report(
    data: OptimizationReportRequest,
    db: Session = Depends(get_db)
):
    report = models.OptimizationReport(
        title=f"Optimization - {data.recommended_model}",
        input_tokens=data.input_tokens,
        output_tokens=data.output_tokens,
        recommended_model=data.recommended_model,
        recommended_provider=data.recommended_provider,
        lowest_cost=data.lowest_cost,
        highest_cost=data.highest_cost,
        potential_savings=data.potential_savings,
        model_comparisons=json.dumps(data.model_comparisons),
        created_at=datetime.now().isoformat()
    )

    db.add(report)
    db.commit()
    db.refresh(report)

    return {
        "success": True,
        "message": "Optimization report saved successfully",
        "report_id": report.id
    }


# Get all optimization reports
@app.get("/optimization-reports")
def get_optimization_reports(
    db: Session = Depends(get_db)
):
    reports = (
        db.query(models.OptimizationReport)
        .order_by(models.OptimizationReport.id.desc())
        .all()
    )

    return [
        {
            "id": report.id,
            "title": report.title,
            "input_tokens": report.input_tokens,
            "output_tokens": report.output_tokens,
            "recommended_model": report.recommended_model,
            "recommended_provider": report.recommended_provider,
            "lowest_cost": report.lowest_cost,
            "highest_cost": report.highest_cost,
            "potential_savings": report.potential_savings,
            "model_comparisons": json.loads(report.model_comparisons),
            "created_at": report.created_at
        }
        for report in reports
    ]


# Delete one optimization report
@app.delete("/optimization-reports/{report_id}")
def delete_optimization_report(
    report_id: int,
    db: Session = Depends(get_db)
):
    report = (
        db.query(models.OptimizationReport)
        .filter(models.OptimizationReport.id == report_id)
        .first()
    )

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Optimization report not found"
        )

    db.delete(report)
    db.commit()

    return {
        "success": True,
        "message": "Optimization report deleted successfully"
    }



# Save report
@app.post("/reports")
def save_report(
    data: WorkloadRequest,
    db: Session = Depends(get_db)
):

    recommendations = [
        "Consider prompt caching for repeated queries",
        "Compare model costs before selecting a provider",
        "Use batch processing for non-urgent workloads"
    ]

    report = models.SavedReport(
        title=data.description[:80],
        workload=data.description,
        tokens=data.monthly_input_tokens,
        analysis_status="Basic API analysis complete",
        recommendations="\n".join(recommendations),
        created_at=datetime.now().isoformat()
    )

    db.add(report)
    db.commit()
    db.refresh(report)

    return {
        "success": True,
        "message": "Report saved successfully",
        "report_id": report.id
    }


# Get all saved reports
@app.get("/reports")
def get_reports(db: Session = Depends(get_db)):

    reports = (
        db.query(models.SavedReport)
        .order_by(models.SavedReport.id.desc())
        .all()
    )

    return [
        {
            "id": report.id,
            "title": report.title,
            "workload": report.workload,
            "tokens": report.tokens,
            "analysisStatus": report.analysis_status,
            "recommendations": report.recommendations.split("\n"),
            "createdAt": report.created_at
        }
        for report in reports
    ]


# Get one saved report
@app.get("/reports/{report_id}")
def get_report(
    report_id: int,
    db: Session = Depends(get_db)
):

    report = (
        db.query(models.SavedReport)
        .filter(models.SavedReport.id == report_id)
        .first()
    )

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    return {
        "id": report.id,
        "title": report.title,
        "workload": report.workload,
        "tokens": report.tokens,
        "analysisStatus": report.analysis_status,
        "recommendations": report.recommendations.split("\n"),
        "createdAt": report.created_at
    }


# Delete one saved report
@app.delete("/reports/{report_id}")
def delete_report(
    report_id: int,
    db: Session = Depends(get_db)
):

    report = (
        db.query(models.SavedReport)
        .filter(models.SavedReport.id == report_id)
        .first()
    )

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    db.delete(report)
    db.commit()

    return {
        "success": True,
        "message": "Report deleted successfully"
    }


# Delete all saved reports
@app.delete("/reports")
def delete_all_reports(db: Session = Depends(get_db)):

    db.query(models.SavedReport).delete()
    db.commit()

    return {
        "success": True,
        "message": "All reports deleted successfully"
    }
