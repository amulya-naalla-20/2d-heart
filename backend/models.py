from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Enum as SQLEnum, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import enum

from database import Base

# Enums
class UserRole(str, enum.Enum):
    DOCTOR = "doctor"
    RESEARCHER = "researcher"
    PATIENT = "patient"

class Gender(str, enum.Enum):
    MALE = "male"
    FEMALE = "female"

class ThalliumTest(str, enum.Enum):
    NORMAL = "normal"
    FIXED_DEFECT = "fixed_defect"
    REVERSIBLE_DEFECT = "reversible_defect"

class DataSource(str, enum.Enum):
    SENSOR = "sensor"
    MANUAL = "manual"
    REPORT = "report"

# Models
class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    role = Column(SQLEnum(UserRole), nullable=False)
    full_name = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)

    # Relationships
    managed_patients = relationship("Patient", back_populates="doctor", foreign_keys="Patient.doctor_id")
    parameter_weightages = relationship("ParameterWeightage", back_populates="user")

class Patient(Base):
    __tablename__ = "patients"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    doctor_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)
    date_of_birth = Column(DateTime, nullable=False)
    gender = Column(SQLEnum(Gender), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    doctor = relationship("User", back_populates="managed_patients", foreign_keys=[doctor_id])
    parameters = relationship("Parameter", back_populates="patient")
    risk_predictions = relationship("RiskPrediction", back_populates="patient")

class Parameter(Base):
    __tablename__ = "parameters"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    patient_id = Column(UUID(as_uuid=True), ForeignKey("patients.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Heart health parameters
    age = Column(Integer, nullable=False)
    blood_pressure_systolic = Column(Integer, nullable=False)
    blood_pressure_diastolic = Column(Integer, nullable=False)
    cholesterol_level = Column(Float, nullable=False)
    heart_rate = Column(Integer, nullable=False)
    st_depression = Column(Float, nullable=False)
    num_major_vessels = Column(Integer, nullable=False)  # 0-3
    thallium_test = Column(SQLEnum(ThalliumTest), nullable=False)
    exercise_angina = Column(Boolean, nullable=False)
    data_source = Column(SQLEnum(DataSource), default=DataSource.MANUAL)

    # Relationships
    patient = relationship("Patient", back_populates="parameters")
    risk_predictions = relationship("RiskPrediction", back_populates="parameter")

class RiskPrediction(Base):
    __tablename__ = "risk_predictions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    patient_id = Column(UUID(as_uuid=True), ForeignKey("patients.id"), nullable=False)
    parameter_id = Column(UUID(as_uuid=True), ForeignKey("parameters.id"), nullable=False)
    risk_score = Column(Float, nullable=False)  # 0-100
    confidence_interval = Column(Float, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    is_simulation = Column(Boolean, default=False)

    # Relationships
    patient = relationship("Patient", back_populates="risk_predictions")
    parameter = relationship("Parameter", back_populates="risk_predictions")

class ParameterWeightage(Base):
    __tablename__ = "parameter_weightages"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    parameter_name = Column(String, nullable=False)
    weight = Column(Float, nullable=False)  # 0-100
    is_default = Column(Boolean, default=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="parameter_weightages")
