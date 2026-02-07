import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth';
import mlModelService from '../../services/mlModel';
import HeartVisualization from '../visualization/HeartVisualization';
import ParameterPanel from '../parameters/ParameterPanel';
import '../common/Dashboard.css';

export default function DoctorDashboard() {
    const navigate = useNavigate();
    const user = authService.getCurrentUser();

    // Default patient parameters
    const [parameters, setParameters] = useState({
        age: 55,
        blood_pressure_systolic: 140,
        blood_pressure_diastolic: 90,
        cholesterol_level: 220,
        heart_rate: 85,
        st_depression: 1.5,
        num_major_vessels: 1,
        thallium_test: 'reversible_defect',
        exercise_angina: true,
        gender: 'male',
    });

    const [originalParameters, setOriginalParameters] = useState({ ...parameters });
    const [riskData, setRiskData] = useState(null);
    const [loading, setLoading] = useState(false);

    // Initial prediction on load
    useEffect(() => {
        handleSimulate();
    }, []);

    const handleSimulate = async () => {
        setLoading(true);
        const result = await mlModelService.predictRisk(parameters);
        if (result.success) {
            setRiskData(result.data);
        }
        setLoading(false);
    };

    const handleReset = () => {
        setParameters({ ...originalParameters });
        handleSimulate();
    };

    const handleLogout = () => {
        authService.logout();
        navigate('/login');
    };

    return (
        <div className="dashboard">
            {/* Header */}
            <header className="dashboard-header">
                <div className="header-left">
                    <h1>Heart Digital Twin</h1>
                    <span className="header-subtitle">Doctor Dashboard</span>
                </div>
                <div className="header-right">
                    <div className="user-info">
                        <span className="user-name">{user?.full_name}</span>
                        <span className="user-role">Doctor</span>
                    </div>
                    <button className="btn btn-secondary" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <div className="dashboard-content">
                {/* Sidebar - Patient List (Placeholder) */}
                <aside className="dashboard-sidebar">
                    <div className="sidebar-section">
                        <h3>Patients</h3>
                        <div className="patient-list">
                            <div className="patient-card active">
                                <div className="patient-info">
                                    <p className="patient-name">John Doe</p>
                                    <p className="patient-meta">Age: 55 • M</p>
                                </div>
                                <div className="risk-badge moderate">Moderate</div>
                            </div>
                            <div className="patient-card">
                                <div className="patient-info">
                                    <p className="patient-name">Jane Smith</p>
                                    <p className="patient-meta">Age: 62 • F</p>
                                </div>
                                <div className="risk-badge high">High</div>
                            </div>
                            <div className="patient-card">
                                <div className="patient-info">
                                    <p className="patient-name">Mike Johnson</p>
                                    <p className="patient-meta">Age: 48 • M</p>
                                </div>
                                <div className="risk-badge low">Low</div>
                            </div>
                        </div>
                    </div>

                    <div className="sidebar-section">
                        <h3>Quick Stats</h3>
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-value">24</div>
                                <div className="stat-label">Total Patients</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-value text-error">5</div>
                                <div className="stat-label">High Risk</div>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main Visualization */}
                <main className="dashboard-main">
                    <div className="patient-header">
                        <h2>John Doe - Risk Assessment</h2>
                        <div className="patient-actions">
                            <button className="btn btn-sm btn-secondary">View History</button>
                            <button className="btn btn-sm btn-primary">Save Scenario</button>
                        </div>
                    </div>

                    <HeartVisualization parameters={parameters} riskData={riskData} />

                    {/* Parameter Contributions */}
                    {riskData && riskData.parameter_contributions && (
                        <div className="contributions-panel">
                            <h3>Parameter Contributions</h3>
                            <div className="contributions-grid">
                                {Object.entries(riskData.parameter_contributions).map(([key, value]) => (
                                    <div key={key} className="contribution-bar">
                                        <div className="contribution-label">
                                            {key.replace(/_/g, ' ')}
                                        </div>
                                        <div className="contribution-value">{value.toFixed(1)}%</div>
                                        <div className="contribution-progress">
                                            <div
                                                className="contribution-fill"
                                                style={{ width: `${value}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </main>

                {/* Parameter Controls */}
                <aside className="dashboard-controls">
                    <ParameterPanel
                        parameters={parameters}
                        onParameterChange={setParameters}
                        onSimulate={handleSimulate}
                        onReset={handleReset}
                        loading={loading}
                    />
                </aside>
            </div>
        </div>
    );
}
