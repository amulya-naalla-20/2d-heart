import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth';
import mlModelService from '../../services/mlModel';
import HeartVisualization from '../visualization/HeartVisualization';
import '../common/Dashboard.css';

export default function PatientDashboard() {
    const navigate = useNavigate();
    const user = authService.getCurrentUser();

    const [parameters] = useState({
        age: 45,
        blood_pressure_systolic: 125,
        blood_pressure_diastolic: 82,
        cholesterol_level: 195,
        heart_rate: 72,
        st_depression: 0.8,
        num_major_vessels: 0,
        thallium_test: 'normal',
        exercise_angina: false,
        gender: 'male',
    });

    const [riskData, setRiskData] = useState(null);

    useEffect(() => {
        loadRiskData();
    }, []);

    const loadRiskData = async () => {
        const result = await mlModelService.predictRisk(parameters);
        if (result.success) {
            setRiskData(result.data);
        }
    };

    const handleLogout = () => {
        authService.logout();
        navigate('/login');
    };

    const getRiskMessage = () => {
        if (!riskData) return '';

        const level = riskData.risk_level;
        if (level === 'low') {
            return 'Your heart health is in good condition. Keep up the healthy lifestyle!';
        } else if (level === 'moderate') {
            return 'Your heart health shows some concerns. Consider lifestyle improvements and consult your doctor.';
        } else {
            return 'Your heart health requires attention. Please consult with your doctor immediately.';
        }
    };

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <div className="header-left">
                    <h1>Heart Digital Twin</h1>
                    <span className="header-subtitle">My Health Dashboard</span>
                </div>
                <div className="header-right">
                    <div className="user-info">
                        <span className="user-name">{user?.full_name}</span>
                        <span className="user-role">Patient</span>
                    </div>
                    <button className="btn btn-secondary" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </header>

            <div className="dashboard-content patient-layout">
                <main className="dashboard-main-full">
                    <div className="patient-welcome">
                        <h2>Welcome to Your Heart Health Dashboard</h2>
                        <p>Here's your current cardiac health status based on recent measurements.</p>
                    </div>

                    <HeartVisualization parameters={parameters} riskData={riskData} />

                    {riskData && (
                        <div className="health-message">
                            <div className={`message-card ${riskData.risk_level}`}>
                                <h3>Your Health Status</h3>
                                <p>{getRiskMessage()}</p>
                            </div>
                        </div>
                    )}

                    <div className="health-metrics">
                        <h3>Your Current Metrics</h3>
                        <div className="metrics-grid">
                            <div className="metric-card">
                                <div className="metric-icon">❤️</div>
                                <div className="metric-value">{parameters.heart_rate}</div>
                                <div className="metric-label">Heart Rate (BPM)</div>
                            </div>
                            <div className="metric-card">
                                <div className="metric-icon">🩺</div>
                                <div className="metric-value">{parameters.blood_pressure_systolic}/{parameters.blood_pressure_diastolic}</div>
                                <div className="metric-label">Blood Pressure (mmHg)</div>
                            </div>
                            <div className="metric-card">
                                <div className="metric-icon">🧪</div>
                                <div className="metric-value">{parameters.cholesterol_level}</div>
                                <div className="metric-label">Cholesterol (mg/dL)</div>
                            </div>
                            <div className="metric-card">
                                <div className="metric-icon">📊</div>
                                <div className="metric-value">{parameters.st_depression.toFixed(1)}</div>
                                <div className="metric-label">ST Depression (mm)</div>
                            </div>
                        </div>
                    </div>

                    <div className="recommendations">
                        <h3>Lifestyle Recommendations</h3>
                        <div className="recommendation-list">
                            <div className="recommendation-item">
                                <span className="rec-icon">🏃</span>
                                <div>
                                    <h4>Regular Exercise</h4>
                                    <p>Aim for 150 minutes of moderate activity per week</p>
                                </div>
                            </div>
                            <div className="recommendation-item">
                                <span className="rec-icon">🥗</span>
                                <div>
                                    <h4>Healthy Diet</h4>
                                    <p>Focus on fruits, vegetables, whole grains, and lean proteins</p>
                                </div>
                            </div>
                            <div className="recommendation-item">
                                <span className="rec-icon">😴</span>
                                <div>
                                    <h4>Quality Sleep</h4>
                                    <p>Get 7-9 hours of sleep each night</p>
                                </div>
                            </div>
                            <div className="recommendation-item">
                                <span className="rec-icon">🧘</span>
                                <div>
                                    <h4>Stress Management</h4>
                                    <p>Practice relaxation techniques like meditation or yoga</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
