# Heart Digital Twin - Predictive Health Monitoring System

![Heart Digital Twin](frontend/public/heart-2d.png)

A comprehensive web-based predictive health monitoring system that creates a personalized digital representation of a patient's heart using real-time sensor data and machine learning.

## ✨ Features

### 🩺 Three Role-Based Dashboards

- **Doctor Dashboard**: Patient management, risk assessment, treatment simulation
- **Researcher Dashboard**: Population analytics, cohort analysis, data export
- **Patient Dashboard**: Personal health monitoring, lifestyle recommendations

### 💓 Advanced Heart Visualization

- 2D anatomical heart rendering with real-time risk overlay
- Dynamic animations based on risk level (low/moderate/high)
- Pulsing heart animation synced to heart rate
- Animated risk arrows (down for low, horizontal for moderate, up for high)
- Smooth gradient transitions

### 📊 ML-Powered Risk Prediction

- 9-parameter cardiac risk assessment
- Real-time risk score calculation (0-100%)
- Parameter contribution analysis
- Custom weightage adjustment for doctors/researchers
- Simulation mode for treatment planning

### 🎨 Modern UI/UX

- Dark theme inspired by ocindex.net
- Smooth animations and transitions
- Responsive design
- Premium, state-of-the-art interface

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18 or higher)
- **Python** (v3.9 or higher)
- **PostgreSQL** (v13 or higher) - Optional for production

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Create virtual environment**:
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   # source venv/bin/activate  # Mac/Linux
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the server**:
   ```bash
   python main.py
   ```

   The API will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:5173`

### Demo Credentials

The application comes with demo accounts for testing:

- **Doctor**: `doctor@test.com` / `password`
- **Researcher**: `researcher@test.com` / `password`
- **Patient**: `patient@test.com` / `password`

> **Note**: For the MVP, you can use the system without setting up PostgreSQL. The backend will run in demo mode with mock data.

## 📁 Project Structure

```
heart-digital-twin/
├── backend/                 # FastAPI backend
│   ├── routes/             # API route handlers
│   │   ├── auth.py         # Authentication
│   │   ├── patients.py     # Patient management
│   │   ├── predict.py      # Risk prediction
│   │   └── dashboard.py    # Dashboard data
│   ├── ml_model/           # ML model service
│   │   └── predictor.py    # Risk predictor
│   ├── models.py           # Database models
│   ├── database.py         # DB configuration
│   └── main.py             # App entry point
│
├── frontend/               # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/       # Login/Register
│   │   │   ├── dashboard/  # Role dashboards
│   │   │   ├── visualization/  # Heart viz
│   │   │   └── parameters/ # Parameter controls
│   │   ├── services/       # API & auth services
│   │   ├── styles/         # CSS & animations
│   │   ├── App.jsx         # Main app
│   │   └── main.jsx        # Entry point
│   └── public/
│       └── heart-2d.png    # Heart image
│
└── docs/                   # Documentation
```

## 🧬 Input Parameters

The system analyzes 9 key cardiac health parameters:

1. **Age** (years)
2. **Blood Pressure** (systolic/diastolic mmHg)
3. **Cholesterol Level** (mg/dL)
4. **Heart Rate** (BPM)
5. **ST Depression** (mm)
6. **Number of Major Blood Vessels** (0-3)
7. **Thallium Test Results** (normal/fixed defect/reversible defect)
8. **Exercise-Induced Angina** (yes/no)
9. **Gender** (male/female)

## 🎯 Risk Levels

- **Low Risk (0-33%)**: Blue gradient, downward arrow, gentle pulse
- **Moderate Risk (34-66%)**: Yellow gradient, horizontal arrow, moderate pulse
- **High Risk (67-100%)**: Red gradient, upward arrow, intense pulse

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Current user info

### Prediction
- `POST /api/predict/risk` - Calculate risk score
- `POST /api/predict/simulate` - Simulate with custom parameters
- `GET /api/predict/default-weights` - Get default weightages

### Dashboard
- `GET /api/dashboard/doctor` - Doctor dashboard data
- `GET /api/dashboard/researcher` - Researcher dashboard data
- `GET /api/dashboard/patient` - Patient dashboard data

## 🎨 Design System

**Color Palette:**
- Deep Blue: `#0A1628` (backgrounds)
- Electric Blue: `#00A8FF` (accents)
- Risk Gradients: Blue → Yellow → Red

**Typography:**
- Primary: Inter, Roboto
- Monospace: Roboto Mono

## 🔐 Security Notes

This MVP includes:
- JWT-based authentication
- Password hashing (bcrypt)
- Role-based access control

**For Production:**
- Enable HTTPS/TLS
- Configure CORS properly
- Use environment variables for secrets
- Implement full HIPAA compliance
- Add audit logging

## 📝 License

This project is for demonstration purposes. For production use, ensure HIPAA compliance and proper security audits.

## 🤝 Contributing

This is a demonstration project built from the PRD. For production deployment, consider:
- Real ML model integration (TensorFlow, PyTorch, scikit-learn)
- Actual sensor data integration
- Advanced reporting (PDF generation)
- Multi-patient comparison views
- Historical trend charts
- Alert/notification system

## 📞 Support

For questions or issues, refer to the implementation plan and PRD documents in the project artifacts.

---

**Built with** ❤️ **using React, FastAPI, and modern web technologies**
