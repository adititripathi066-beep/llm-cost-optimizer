
from sqlalchemy import Column, Integer, String, Text, Float
from database import Base


class SavedReport(Base):
    __tablename__ = "saved_reports"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    workload = Column(Text, nullable=False)
    tokens = Column(Integer, nullable=False)
    analysis_status = Column(String(255), nullable=False)
    recommendations = Column(Text, nullable=False)
    created_at = Column(String(100), nullable=False)


class OptimizationReport(Base):
    __tablename__ = "optimization_reports"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    input_tokens = Column(Integer, nullable=False)
    output_tokens = Column(Integer, nullable=False)
    recommended_model = Column(String(255), nullable=False)
    recommended_provider = Column(String(255), nullable=False)
    lowest_cost = Column(Float, nullable=False)
    highest_cost = Column(Float, nullable=False)
    potential_savings = Column(Float, nullable=False)
    model_comparisons = Column(Text, nullable=False)
    created_at = Column(String(100), nullable=False)

