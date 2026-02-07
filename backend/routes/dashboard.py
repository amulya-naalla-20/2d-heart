from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict
from datetime import datetime, timedelta

from database import get_db
from models import User, Patient, Parameter, RiskPrediction
from routes.auth import get_current_user

router = APIRouter()


@router.get("/doctor")
async def get_doctor_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get dashboard data for doctors"""
    if current_user.role.value != "doctor":
        return {"error": "Unauthorized"}
    
    # Get doctor's patients
    patients = db.query(Patient).filter(Patient.doctor_id == current_user.id).all()
    patient_ids = [str(p.id) for p in patients]
    
    # Get high-risk patient count
    high_risk_count = db.query(RiskPrediction).filter(
        RiskPrediction.patient_id.in_(patient_ids),
        RiskPrediction.risk_score >= 67,
        RiskPrediction.is_simulation == False
    ).distinct(RiskPrediction.patient_id).count()
    
    # Get recent predictions
    recent_predictions = db.query(RiskPrediction).filter(
        RiskPrediction.patient_id.in_(patient_ids),
        RiskPrediction.is_simulation == False
    ).order_by(RiskPrediction.timestamp.desc()).limit(10).all()
    
    return {
        "total_patients": len(patients),
        "high_risk_count": high_risk_count,
        "patients": [
            {
                "id": str(p.id),
                "name": f"{p.first_name} {p.last_name}",
                "age": (datetime.utcnow() - p.date_of_birth).days // 365,
                "gender": p.gender.value
            }
            for p in patients[:10]  # Limit to 10 for initial display
        ]
    }


@router.get("/researcher")
async def get_researcher_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get dashboard data for researchers"""
    if current_user.role.value != "researcher":
        return {"error": "Unauthorized"}
    
    # Get aggregate statistics
    total_patients = db.query(Patient).count()
    total_predictions = db.query(RiskPrediction).count()
    
    # Get risk distribution
    low_risk = db.query(RiskPrediction).filter(
        RiskPrediction.risk_score < 34,
        RiskPrediction.is_simulation == False
    ).count()
    moderate_risk = db.query(RiskPrediction).filter(
        RiskPrediction.risk_score >= 34,
        RiskPrediction.risk_score < 67,
        RiskPrediction.is_simulation == False
    ).count()
    high_risk = db.query(RiskPrediction).filter(
        RiskPrediction.risk_score >= 67,
        RiskPrediction.is_simulation == False
    ).count()
    
    return {
        "total_patients": total_patients,
        "total_predictions": total_predictions,
        "risk_distribution": {
            "low": low_risk,
            "moderate": moderate_risk,
            "high": high_risk
        }
    }


@router.get("/patient")
async def get_patient_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get dashboard data for patients"""
    if current_user.role.value != "patient":
        return {"error": "Unauthorized"}
    
    # Get patient record
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        return {"error": "Patient record not found"}
    
    # Get latest prediction
    latest_prediction = db.query(RiskPrediction).filter(
        RiskPrediction.patient_id == patient.id,
        RiskPrediction.is_simulation == False
    ).order_by(RiskPrediction.timestamp.desc()).first()
    
    # Get latest parameters
    latest_params = db.query(Parameter).filter(
        Parameter.patient_id == patient.id
    ).order_by(Parameter.timestamp.desc()).first()
    
    risk_level = "unknown"
    if latest_prediction:
        if latest_prediction.risk_score < 34:
            risk_level = "low"
        elif latest_prediction.risk_score < 67:
            risk_level = "moderate"
        else:
            risk_level = "high"
    
    return {
        "patient_info": {
            "name": f"{patient.first_name} {patient.last_name}",
            "age": (datetime.utcnow() - patient.date_of_birth).days // 365,
            "gender": patient.gender.value
        },
        "current_risk": {
            "score": latest_prediction.risk_score if latest_prediction else None,
            "level": risk_level,
            "timestamp": latest_prediction.timestamp.isoformat() if latest_prediction else None
        }
    }


@router.get("/trends/{patient_id}")
async def get_patient_trends(
    patient_id: str,
    days: int = 30,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get trend data for charts"""
    # Get predictions for the last N days
    start_date = datetime.utcnow() - timedelta(days=days)
    
    predictions = db.query(RiskPrediction).filter(
        RiskPrediction.patient_id == patient_id,
        RiskPrediction.timestamp >= start_date,
        RiskPrediction.is_simulation == False
    ).order_by(RiskPrediction.timestamp.asc()).all()
    
    parameters = db.query(Parameter).filter(
        Parameter.patient_id == patient_id,
        Parameter.timestamp >= start_date
    ).order_by(Parameter.timestamp.asc()).all()
    
    return {
        "risk_trend": [
            {
                "timestamp": pred.timestamp.isoformat(),
                "risk_score": pred.risk_score
            }
            for pred in predictions
        ],
        "parameter_trends": [
            {
                "timestamp": param.timestamp.isoformat(),
                "heart_rate": param.heart_rate,
                "blood_pressure_systolic": param.blood_pressure_systolic,
                "cholesterol_level": param.cholesterol_level
            }
            for param in parameters
        ]
    }
