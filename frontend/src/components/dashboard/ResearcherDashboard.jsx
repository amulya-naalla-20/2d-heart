import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth';
import mlModelService from '../../services/mlModel';
import HeartVisualization from '../visualization/HeartVisualization';
import ParameterPanel from '../parameters/ParameterPanel';
import '../common/Dashboard.css';

export default function ResearcherDashboard() {
    const navigate = useNavigate();
    const user = authService.getCurrentUser();

    const [parameters, setParameters] = useState({
        age: 60,
        blood_pressure_systolic: 150,
        blood_pressure_diastolic: 95,
        cholesterol_level: 240,
        heart_rate: 90,
        st_depression: 2.0,
        num_major_vessels: 2,
        thallium_test: 'fixed_defect',
        exercise_angina: true,
        gender: 'male',
    });

    const [originalParameters, setOriginalParameters] = useState({ ...parameters });
    const [riskData, setRiskData] = useState(null);
    const [loading, setLoading] = useState(false);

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
            <header className="dashboard-header">
                <div className="header-left">
                    <h1>Heart Digital Twin</h1>
                    <span className="header-subtitle">Researcher Dashboard</span>
                </div>
                <div className="header-right">
                    <div className="user-info">
                        <span className="user-name">{user?.full_name}</span>
                        <span className="user-role">Researcher</span>
                    </div>
                    <button className="btn btn-secondary" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </header>

            <div className="dashboard-content">
                <aside className="dashboard-sidebar">
                    <div className="sidebar-section">
                        <h3>Population Stats</h3>
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-value">156</div>
                                <div className="stat-label">Total Patients</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-value">24</div>
                                <div className="stat-label">Low Risk</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-value">89</div>
                                <div className="stat-label">Moderate Risk</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-value text-error">43</div>
                                <div className="stat-label">High Risk</div>
                            </div>
                        </div>
                    </div>

                    <div className="sidebar-section">
                        <h3>Cohort Filters</h3>
                        <div className="filter-group">
                            <label>Age Range</label>
                            <select>
                                <option>All Ages</option>
                                <option>20-40</option>
                                <option>40-60</option>
                                <option>60+</option>
                            </select>
                        </div>
                        <div className="filter-group">
                            <label>Risk Level</label>
                            <select>
                                <option>All Levels</option>
                                <option>Low</option>
                                <option>Moderate</option>
                                <option>High</option>
                            </select>
                        </div>
                        <button className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }}>
                            Apply Filters
                        </button>
                    </div>
                </aside>

                <main className="dashboard-main">
                    <div className="patient-header">
                        <h2>Risk Simulation & Analysis</h2>
                        <div className="patient-actions">
                            <button className="btn btn-sm btn-secondary">Export Data</button>
                            <button className="btn btn-sm btn-primary">Save Analysis</button>
                        </div>
                    </div>

                    <HeartVisualization parameters={parameters} riskData={riskData} />

                    {riskData && riskData.parameter_contributions && (
                        <div className="contributions-panel">
                            <h3>Parameter Impact Analysis</h3>
                            <div className="contributions-grid">
                                {Object.entries(riskData.parameter_contributions)
                                    .sort((a, b) => b[1] - a[1])
                                    .map(([key, value]) => (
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
