"""
ML Model for Heart Risk Prediction
Mock implementation with clinical guidelines-based algorithm
Ready for real ML model integration
"""
from typing import Dict, List
from pydantic import BaseModel


class PredictionInput(BaseModel):
    """Input parameters for risk prediction"""
    age: int
    blood_pressure_systolic: int
    blood_pressure_diastolic: int
    cholesterol_level: float
    heart_rate: int
    st_depression: float
    num_major_vessels: int  # 0-3
    thallium_test: str  # normal, fixed_defect, reversible_defect
    exercise_angina: bool
    gender: str  # male, female


class PredictionOutput(BaseModel):
    """Output from risk prediction"""
    risk_score: float  # 0-100
    confidence: float
    parameter_contributions: Dict[str, float]
    timestamp: str


class HeartRiskPredictor:
    """
    Mock ML model for heart risk prediction.
    Uses weighted algorithm based on clinical guidelines.
    Can be replaced with real ML model (scikit-learn, TensorFlow, PyTorch)
    """
    
    def __init__(self):
        # Default weightages based on clinical importance
        self.default_weights = {
            "age": 0.12,
            "blood_pressure": 0.20,
            "cholesterol": 0.15,
            "heart_rate": 0.08,
            "st_depression": 0.25,
            "num_major_vessels": 0.12,
            "thallium_test": 0.05,
            "exercise_angina": 0.02,
            "gender": 0.01
        }
    
    def predict(self, params: PredictionInput, custom_weights: Dict[str, float] = None) -> PredictionOutput:
        """
        Predict heart risk score based on input parameters
        
        Args:
            params: Input parameters
            custom_weights: Optional custom weightages (auto-normalized)
        
        Returns:
            PredictionOutput with risk score and contributions
        """
        weights = custom_weights if custom_weights else self.default_weights
        
        # Normalize weights to sum to 1
        total_weight = sum(weights.values())
        normalized_weights = {k: v / total_weight for k, v in weights.items()}
        
        # Calculate individual factor scores (0-1 scale)
        factors = self._calculate_factors(params)
        
        # Calculate weighted risk score
        risk_score = 0.0
        contributions = {}
        
        for factor_name, factor_score in factors.items():
            weight = normalized_weights.get(factor_name, 0)
            contribution = factor_score * weight * 100
            contributions[factor_name] = round(contribution, 2)
            risk_score += contribution
        
        # Ensure risk score is within 0-100 range
        risk_score = max(0, min(100, risk_score))
        
        from datetime import datetime
        return PredictionOutput(
            risk_score=round(risk_score, 2),
            confidence=0.85,  # Mock confidence value
            parameter_contributions=contributions,
            timestamp=datetime.utcnow().isoformat() + "Z"
        )
    
    def _calculate_factors(self, params: PredictionInput) -> Dict[str, float]:
        """Calculate individual risk factors (0-1 scale)"""
        factors = {}
        
        # Age factor (higher age = higher risk)
        if params.age < 40:
            factors["age"] = 0.1
        elif params.age < 50:
            factors["age"] = 0.3
        elif params.age < 60:
            factors["age"] = 0.5
        elif params.age < 70:
            factors["age"] = 0.7
        else:
            factors["age"] = 0.9
        
        # Blood pressure factor
        bp_mean = (params.blood_pressure_systolic + params.blood_pressure_diastolic) / 2
        if bp_mean < 100:
            factors["blood_pressure"] = 0.6  # Too low can also be problematic
        elif bp_mean < 120:
            factors["blood_pressure"] = 0.2
        elif bp_mean < 140:
            factors["blood_pressure"] = 0.5
        else:
            factors["blood_pressure"] = 0.9
        
        # Cholesterol factor
        if params.cholesterol_level < 200:
            factors["cholesterol"] = 0.2
        elif params.cholesterol_level < 240:
            factors["cholesterol"] = 0.5
        else:
            factors["cholesterol"] = 0.9
        
        # Heart rate factor
        if 60 <= params.heart_rate <= 100:
            factors["heart_rate"] = 0.2
        elif params.heart_rate > 100:
            factors["heart_rate"] = 0.7
        else:
            factors["heart_rate"] = 0.5
        
        # ST depression (strong indicator)
        if params.st_depression < 0.5:
            factors["st_depression"] = 0.1
        elif params.st_depression < 1.0:
            factors["st_depression"] = 0.5
        elif params.st_depression < 2.0:
            factors["st_depression"] = 0.8
        else:
            factors["st_depression"] = 1.0
        
        # Number of major vessels (0-3, more = higher risk)
        factors["num_major_vessels"] = params.num_major_vessels / 3.0
        
        # Thallium test
        thallium_scores = {
            "normal": 0.1,
            "fixed_defect": 0.6,
            "reversible_defect": 0.9
        }
        factors["thallium_test"] = thallium_scores.get(params.thallium_test, 0.5)
        
        # Exercise angina
        factors["exercise_angina"] = 0.8 if params.exercise_angina else 0.2
        
        # Gender (males slightly higher risk statistically)
        factors["gender"] = 0.6 if params.gender == "male" else 0.4
        
        return factors
    
    def get_default_weights(self) -> Dict[str, float]:
        """Get default parameter weightages"""
        return self.default_weights.copy()


# Singleton instance
predictor = HeartRiskPredictor()
