import React, { useState } from 'react';
import './ParameterPanel.css';

const PARAMETER_CONFIG = {
    age: { label: 'Age', min: 20, max: 100, step: 1, unit: 'years' },
    blood_pressure_systolic: { label: 'Systolic BP', min: 80, max: 200, step: 1, unit: 'mmHg' },
    blood_pressure_diastolic: { label: 'Diastolic BP', min: 50, max: 130, step: 1, unit: 'mmHg' },
    cholesterol_level: { label: 'Cholesterol', min: 100, max: 400, step: 5, unit: 'mg/dL' },
    heart_rate: { label: 'Heart Rate', min: 40, max: 180, step: 1, unit: 'BPM' },
    st_depression: { label: 'ST Depression', min: 0, max: 6, step: 0.1, unit: 'mm' },
    num_major_vessels: { label: 'Major Vessels', min: 0, max: 3, step: 1, unit: '' },
};

export default function ParameterPanel({
    parameters,
    onParameterChange,
    onSimulate,
    onReset,
    loading = false
}) {
    const [expanded, setExpanded] = useState({
        vitals: true,
        blood: true,
        cardiac: true,
        lifestyle: true,
    });

    const toggleSection = (section) => {
        setExpanded({ ...expanded, [section]: !expanded[section] });
    };

    const handleSliderChange = (key, value) => {
        onParameterChange({ ...parameters, [key]: parseFloat(value) });
    };

    const handleSelectChange = (key, value) => {
        onParameterChange({ ...parameters, [key]: value });
    };

    const handleToggle = (key) => {
        onParameterChange({ ...parameters, [key]: !parameters[key] });
    };

    return (
        <div className="parameter-panel">
            <div className="panel-header">
                <h3>Parameters</h3>
                <div className="panel-actions">
                    <button className="btn btn-secondary btn-sm" onClick={onReset} disabled={loading}>
                        Reset
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={onSimulate} disabled={loading}>
                        {loading ? 'Calculating...' : 'Simulate'}
                    </button>
                </div>
            </div>

            {/* Vital Signs Section */}
            <div className="parameter-section">
                <div className="section-header" onClick={() => toggleSection('vitals')}>
                    <h4>Vital Signs</h4>
                    <span className="toggle-icon">{expanded.vitals ? '▼' : '▶'}</span>
                </div>
                {expanded.vitals && (
                    <div className="section-content">
                        <ParameterSlider
                            label={PARAMETER_CONFIG.blood_pressure_systolic.label}
                            value={parameters.blood_pressure_systolic}
                            onChange={(v) => handleSliderChange('blood_pressure_systolic', v)}
                            config={PARAMETER_CONFIG.blood_pressure_systolic}
                        />
                        <ParameterSlider
                            label={PARAMETER_CONFIG.blood_pressure_diastolic.label}
                            value={parameters.blood_pressure_diastolic}
                            onChange={(v) => handleSliderChange('blood_pressure_diastolic', v)}
                            config={PARAMETER_CONFIG.blood_pressure_diastolic}
                        />
                        <ParameterSlider
                            label={PARAMETER_CONFIG.heart_rate.label}
                            value={parameters.heart_rate}
                            onChange={(v) => handleSliderChange('heart_rate', v)}
                            config={PARAMETER_CONFIG.heart_rate}
                        />
                    </div>
                )}
            </div>

            {/* Blood Work Section */}
            <div className="parameter-section">
                <div className="section-header" onClick={() => toggleSection('blood')}>
                    <h4>Blood Work</h4>
                    <span className="toggle-icon">{expanded.blood ? '▼' : '▶'}</span>
                </div>
                {expanded.blood && (
                    <div className="section-content">
                        <ParameterSlider
                            label={PARAMETER_CONFIG.cholesterol_level.label}
                            value={parameters.cholesterol_level}
                            onChange={(v) => handleSliderChange('cholesterol_level', v)}
                            config={PARAMETER_CONFIG.cholesterol_level}
                        />
                    </div>
                )}
            </div>

            {/* Cardiac Tests Section */}
            <div className="parameter-section">
                <div className="section-header" onClick={() => toggleSection('cardiac')}>
                    <h4>Cardiac Tests</h4>
                    <span className="toggle-icon">{expanded.cardiac ? '▼' : '▶'}</span>
                </div>
                {expanded.cardiac && (
                    <div className="section-content">
                        <ParameterSlider
                            label={PARAMETER_CONFIG.st_depression.label}
                            value={parameters.st_depression}
                            onChange={(v) => handleSliderChange('st_depression', v)}
                            config={PARAMETER_CONFIG.st_depression}
                        />
                        <ParameterSlider
                            label={PARAMETER_CONFIG.num_major_vessels.label}
                            value={parameters.num_major_vessels}
                            onChange={(v) => handleSliderChange('num_major_vessels', v)}
                            config={PARAMETER_CONFIG.num_major_vessels}
                        />

                        {/* Thallium Test Select */}
                        <div className="parameter-control">
                            <label>Thallium Test</label>
                            <select
                                value={parameters.thallium_test}
                                onChange={(e) => handleSelectChange('thallium_test', e.target.value)}
                            >
                                <option value="normal">Normal</option>
                                <option value="fixed_defect">Fixed Defect</option>
                                <option value="reversible_defect">Reversible Defect</option>
                            </select>
                        </div>
                    </div>
                )}
            </div>

            {/* Lifestyle Section */}
            <div className="parameter-section">
                <div className="section-header" onClick={() => toggleSection('lifestyle')}>
                    <h4>Lifestyle & Demographics</h4>
                    <span className="toggle-icon">{expanded.lifestyle ? '▼' : '▶'}</span>
                </div>
                {expanded.lifestyle && (
                    <div className="section-content">
                        <ParameterSlider
                            label={PARAMETER_CONFIG.age.label}
                            value={parameters.age}
                            onChange={(v) => handleSliderChange('age', v)}
                            config={PARAMETER_CONFIG.age}
                        />

                        {/* Exercise Angina Toggle */}
                        <div className="parameter-control">
                            <label>Exercise-Induced Angina</label>
                            <div className="toggle-switch">
                                <input
                                    type="checkbox"
                                    id="exercise_angina"
                                    checked={parameters.exercise_angina}
                                    onChange={() => handleToggle('exercise_angina')}
                                />
                                <label htmlFor="exercise_angina" className="toggle-label">
                                    {parameters.exercise_angina ? 'Yes' : 'No'}
                                </label>
                            </div>
                        </div>

                        {/* Gender Select */}
                        <div className="parameter-control">
                            <label>Gender</label>
                            <select
                                value={parameters.gender}
                                onChange={(e) => handleSelectChange('gender', e.target.value)}
                            >
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                            </select>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// Parameter Slider Component
function ParameterSlider({ label, value, onChange, config }) {
    return (
        <div className="parameter-control">
            <div className="parameter-label-row">
                <label>{label}</label>
                <span className="parameter-value">
                    {value} <span className="parameter-unit">{config.unit}</span>
                </span>
            </div>
            <input
                type="range"
                min={config.min}
                max={config.max}
                step={config.step}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="parameter-slider"
            />
            <div className="parameter-range">
                <span className="text-sm text-secondary">{config.min}</span>
                <span className="text-sm text-secondary">{config.max}</span>
            </div>
        </div>
    );
}
