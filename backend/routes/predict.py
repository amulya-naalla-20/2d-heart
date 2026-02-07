from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Dict, Optional, List
from datetime import datetime

from database import get_db
from models import User, RiskPrediction, Parameter
from routes.auth import get_current_user
from ml_model.predictor import predictor, PredictionInput

router = APIRouter()


# Pydantic models
class RiskPredictionRequest(BaseModel):
    age: int
    blood_pressure_systolic: int
    blood_pressure_diastolic: int
    cholesterol_level: float
    heart_rate: int
    st_depression: float
    num_major_vessels: int
    thallium_test: str
    exercise_angina: bool
    gender: str


class SimulationRequest(BaseModel):
    parameters: RiskPredictionRequest
    custom_weights: Optional[Dict[str, float]] = None


class RiskPredictionResponse(BaseModel):
    risk_score: float
    confidence: float
    parameter_contributions: Dict[str, float]
    timestamp: str
    risk_level: str  # low, moderate, high


class HistoricalPrediction(BaseModel):
    timestamp: str
    risk_score: float
    is_simulation: bool


# Routes
@router.post("/risk", response_model=RiskPredictionResponse)
async def predict_risk(
    request: RiskPredictionRequest,
    current_user: User = Depends(get_current_user)
):
    """Calculate heart risk score from parameters"""
    # Create prediction input
    prediction_input = PredictionInput(
        age=request.age,
        blood_pressure_systolic=request.blood_pressure_systolic,
        blood_pressure_diastolic=request.blood_pressure_diastolic,
        cholesterol_level=request.cholesterol_level,
        heart_rate=request.heart_rate,
        st_depression=request.st_depression,
        num_major_vessels=request.num_major_vessels,
        thallium_test=request.thallium_test,
        exercise_angina=request.exercise_angina,
        gender=request.gender
    )
    
    # Get prediction
    result = predictor.predict(prediction_input)
    
    # Determine risk level
    if result.risk_score < 34:
        risk_level = "low"
    elif result.risk_score < 67:
        risk_level = "moderate"
    else:
        risk_level = "high"
    
    return RiskPredictionResponse(
        risk_score=result.risk_score,
        confidence=result.confidence,
        parameter_contributions=result.parameter_contributions,
        timestamp=result.timestamp,
        risk_level=risk_level
    )


@router.post("/simulate", response_model=RiskPredictionResponse)
async def simulate_risk(
    request: SimulationRequest,
    current_user: User = Depends(get_current_user)
):
    """Simulate risk with adjusted parameters and/or custom weightages"""
    # Create prediction input
    prediction_input = PredictionInput(
        age=request.parameters.age,
        blood_pressure_systolic=request.parameters.blood_pressure_systolic,
        blood_pressure_diastolic=request.parameters.blood_pressure_diastolic,
        cholesterol_level=request.parameters.cholesterol_level,
        heart_rate=request.parameters.heart_rate,
        st_depression=request.parameters.st_depression,
        num_major_vessels=request.parameters.num_major_vessels,
        thallium_test=request.parameters.thallium_test,
        exercise_angina=request.parameters.exercise_angina,
        gender=request.parameters.gender
    )
    
    # Get prediction with custom weights if provided
    result = predictor.predict(prediction_input, request.custom_weights)
    
    # Determine risk level
    if result.risk_score < 34:
        risk_level = "low"
    elif result.risk_score < 67:
        risk_level = "moderate"
    else:
        risk_level = "high"
    
    return RiskPredictionResponse(
        risk_score=result.risk_score,
        confidence=result.confidence,
        parameter_contributions=result.parameter_contributions,
        timestamp=result.timestamp,
        risk_level=risk_level
    )


@router.get("/history/{patient_id}", response_model=List[HistoricalPrediction])
async def get_prediction_history(
    patient_id: str,
    limit: int = 30,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get historical risk predictions for a patient"""
    predictions = db.query(RiskPrediction).filter(
        RiskPrediction.patient_id == patient_id
    ).order_by(RiskPrediction.timestamp.desc()).limit(limit).all()
    
    return [
        HistoricalPrediction(
            timestamp=pred.timestamp.isoformat(),
            risk_score=pred.risk_score,
            is_simulation=pred.is_simulation
        )
        for pred in predictions
    ]


@router.get("/default-weights")
async def get_default_weights(current_user: User = Depends(get_current_user)):
    """Get default parameter weightages"""
    weights = predictor.get_default_weights()
    # Convert to percentages
    total = sum(weights.values())
    percentages = {k: round((v / total) * 100, 2) for k, v in weights.items()}
    return {"weights": percentages}
