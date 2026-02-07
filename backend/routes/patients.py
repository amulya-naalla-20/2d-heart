from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel
from datetime import datetime

from database import get_db
from models import User, Patient, Parameter, DataSource, Gender, ThalliumTest
from routes.auth import get_current_user

router = APIRouter()


# Pydantic models
class PatientCreate(BaseModel):
    first_name: str
    last_name: str
    date_of_birth: str  # ISO format
    gender: Gender


class PatientResponse(BaseModel):
    id: str
    first_name: str
    last_name: str
    date_of_birth: str
    gender: str
    age: int
    
    class Config:
        from_attributes = True


class ParameterCreate(BaseModel):
    age: int
    blood_pressure_systolic: int
    blood_pressure_diastolic: int
    cholesterol_level: float
    heart_rate: int
    st_depression: float
    num_major_vessels: int
    thallium_test: ThalliumTest
    exercise_angina: bool
    data_source: DataSource = DataSource.MANUAL


class ParameterResponse(BaseModel):
    id: str
    patient_id: str
    timestamp: str
    age: int
    blood_pressure_systolic: int
    blood_pressure_diastolic: int
    cholesterol_level: float
    heart_rate: int
    st_depression: float
    num_major_vessels: int
    thallium_test: str
    exercise_angina: bool
    data_source: str
    
    class Config:
        from_attributes = True


# Routes
@router.get("/", response_model=List[PatientResponse])
async def list_patients(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List patients based on user role"""
    if current_user.role.value == "doctor":
        # Doctors see their assigned patients
        patients = db.query(Patient).filter(Patient.doctor_id == current_user.id).all()
    elif current_user.role.value == "researcher":
        # Researchers see all patients (anonymized in production)
        patients = db.query(Patient).all()
    elif current_user.role.value == "patient":
        # Patients see only themselves
        patients = db.query(Patient).filter(Patient.user_id == current_user.id).all()
    else:
        patients = []
    
    result = []
    for patient in patients:
        age = (datetime.utcnow() - patient.date_of_birth).days // 365
        result.append(PatientResponse(
            id=str(patient.id),
            first_name=patient.first_name,
            last_name=patient.last_name,
            date_of_birth=patient.date_of_birth.isoformat(),
            gender=patient.gender.value,
            age=age
        ))
    
    return result


@router.get("/{patient_id}", response_model=PatientResponse)
async def get_patient(
    patient_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get patient details"""
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    # Check access permissions
    if current_user.role.value == "doctor" and patient.doctor_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    elif current_user.role.value == "patient" and patient.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    age = (datetime.utcnow() - patient.date_of_birth).days // 365
    return PatientResponse(
        id=str(patient.id),
        first_name=patient.first_name,
        last_name=patient.last_name,
        date_of_birth=patient.date_of_birth.isoformat(),
        gender=patient.gender.value,
        age=age
    )


@router.post("/", response_model=PatientResponse)
async def create_patient(
    patient_data: PatientCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new patient (doctors only)"""
    if current_user.role.value != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can create patients")
    
    new_patient = Patient(
        first_name=patient_data.first_name,
        last_name=patient_data.last_name,
        date_of_birth=datetime.fromisoformat(patient_data.date_of_birth),
        gender=patient_data.gender,
        doctor_id=current_user.id
    )
    
    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)
    
    age = (datetime.utcnow() - new_patient.date_of_birth).days // 365
    return PatientResponse(
        id=str(new_patient.id),
        first_name=new_patient.first_name,
        last_name=new_patient.last_name,
        date_of_birth=new_patient.date_of_birth.isoformat(),
        gender=new_patient.gender.value,
        age=age
    )


@router.get("/{patient_id}/parameters", response_model=ParameterResponse)
async def get_patient_parameters(
    patient_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get latest parameters for a patient"""
    # Get latest parameter entry
    parameter = db.query(Parameter).filter(
        Parameter.patient_id == patient_id
    ).order_by(Parameter.timestamp.desc()).first()
    
    if not parameter:
        raise HTTPException(status_code=404, detail="No parameters found for this patient")
    
    return ParameterResponse(
        id=str(parameter.id),
        patient_id=str(parameter.patient_id),
        timestamp=parameter.timestamp.isoformat(),
        age=parameter.age,
        blood_pressure_systolic=parameter.blood_pressure_systolic,
        blood_pressure_diastolic=parameter.blood_pressure_diastolic,
        cholesterol_level=parameter.cholesterol_level,
        heart_rate=parameter.heart_rate,
        st_depression=parameter.st_depression,
        num_major_vessels=parameter.num_major_vessels,
        thallium_test=parameter.thallium_test.value,
        exercise_angina=parameter.exercise_angina,
        data_source=parameter.data_source.value
    )


@router.post("/{patient_id}/parameters", response_model=ParameterResponse)
async def add_patient_parameters(
    patient_id: str,
    parameter_data: ParameterCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add new parameter reading for a patient"""
    # Verify patient exists and user has access
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    if current_user.role.value == "doctor" and patient.doctor_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    new_parameter = Parameter(
        patient_id=patient_id,
        age=parameter_data.age,
        blood_pressure_systolic=parameter_data.blood_pressure_systolic,
        blood_pressure_diastolic=parameter_data.blood_pressure_diastolic,
        cholesterol_level=parameter_data.cholesterol_level,
        heart_rate=parameter_data.heart_rate,
        st_depression=parameter_data.st_depression,
        num_major_vessels=parameter_data.num_major_vessels,
        thallium_test=parameter_data.thallium_test,
        exercise_angina=parameter_data.exercise_angina,
        data_source=parameter_data.data_source
    )
    
    db.add(new_parameter)
    db.commit()
    db.refresh(new_parameter)
    
    return ParameterResponse(
        id=str(new_parameter.id),
        patient_id=str(new_parameter.patient_id),
        timestamp=new_parameter.timestamp.isoformat(),
        age=new_parameter.age,
        blood_pressure_systolic=new_parameter.blood_pressure_systolic,
        blood_pressure_diastolic=new_parameter.blood_pressure_diastolic,
        cholesterol_level=new_parameter.cholesterol_level,
        heart_rate=new_parameter.heart_rate,
        st_depression=new_parameter.st_depression,
        num_major_vessels=new_parameter.num_major_vessels,
        thallium_test=new_parameter.thallium_test.value,
        exercise_angina=new_parameter.exercise_angina,
        data_source=new_parameter.data_source.value
    )
