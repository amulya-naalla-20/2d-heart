from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import joblib
import pandas as pd

# ----------------------------
# LOAD MODEL & SCALER
# ----------------------------
print("🧠 Loading ML model and scaler...")

model = joblib.load("heart_model.pkl")
scaler = joblib.load("scaler.pkl")

print("✅ Model and scaler loaded successfully")

# ----------------------------
# FEATURE ORDER (must match training)
# ----------------------------
FEATURES = [
    "Age",
    "Sex",
    "Chest pain type",
    "BP",
    "Cholesterol",
    "FBS over 120",
    "EKG results",
    "Max HR",
    "Exercise angina",
    "ST depression",
    "Slope of ST",
    "Number of vessels fluro",
    "Thallium"
]

# ----------------------------
# FASTAPI INIT
# ----------------------------
app = FastAPI(title="Heart ML API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------------
# ROOT TEST
# ----------------------------
@app.get("/")
async def root():
    return {"status": "🫀 Heart ML Server Running"}

# ----------------------------
# PREDICTION ENDPOINT
# ----------------------------
@app.post("/predict")
async def predict(request: dict):

    # -------- Log incoming data --------
    print("\n📥 Received Input from React:")
    print(request)

    # -------- Build full feature input --------
    # Defaults for features not controlled by sliders
    input_data = {
        "Age": request.get("age", 55),
        "Sex": 1,
        "Chest pain type": 2,
        "BP": request.get("bp", 130),
        "Cholesterol": request.get("cholesterol", 240),
        "FBS over 120": 0,
        "EKG results": 1,
        "Max HR": request.get("max_hr", 150),
        "Exercise angina": request.get("exercise_angina", 0),
        "ST depression": request.get("st_depression", 1.0),
        "Slope of ST": 2,
        "Number of vessels fluro": request.get("vessels", 1),
        "Thallium": request.get("thallium", 3)
    }

    # -------- Convert to DataFrame --------
    df = pd.DataFrame([input_data])[FEATURES]

    # -------- Scale & Predict --------
    scaled = scaler.transform(df)
    risk = model.predict_proba(scaled)[0][1]   # probability of heart disease

    print(f"🧠 Model Predicted Risk: {risk:.4f}")

    # -------- Digital Twin Mapping Layer --------
    artery_narrowing = min(1.0, input_data["Number of vessels fluro"] / 3)
    wall_thickness = input_data["BP"] / 200
    ischemia_level = input_data["Thallium"] / 7
    elasticity = input_data["Max HR"] / 200
    stress_response = min(
        1.0,
        0.4 * (input_data["Thallium"] / 7)
        + 0.3 * (input_data["ST depression"] / 6.5)
        + 0.2 * (input_data["BP"] / 200)
        + 0.1 * input_data["Exercise angina"]
    )

    # -------- Build Response --------
    response = {
        "overall_risk": float(risk),
        "artery_narrowing": float(artery_narrowing),
        "wall_thickness": float(wall_thickness),
        "ischemia_level": float(ischemia_level),
        "elasticity": float(elasticity),
        "stress_response": float(stress_response),

        # 3D animation parameters
        "heart_rate": float(85 + risk * 40),
        "contractility": float(1.2 - wall_thickness * 0.6),
        "dilation": float(artery_narrowing * 0.8),
        "arrhythmia": float(ischemia_level * 0.7),
        "ischemia": float(ischemia_level),
        "risk_score": float(risk)
    }

    print("📤 Response sent to React\n")

    return response


# ----------------------------
# START SERVER
# ----------------------------
if __name__ == "__main__":
    print("🚀 Starting Heart ML Server at http://localhost:8000")
    uvicorn.run(app, host="0.0.0.0", port=8000)
