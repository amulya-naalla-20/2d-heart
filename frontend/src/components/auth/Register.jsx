import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from '../../services/auth';
import './Auth.css';

export default function Register() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        full_name: '',
        role: 'patient',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleRoleSelect = (role) => {
        setFormData({ ...formData, role });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validation
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        const result = await authService.register({
            email: formData.email,
            password: formData.password,
            full_name: formData.full_name,
            role: formData.role,
        });

        if (result.success) {
            // Auto-login after registration
            const loginResult = await authService.login(formData.email, formData.password);
            if (loginResult.success) {
                navigate(`/dashboard/${formData.role}`);
            } else {
                navigate('/login');
            }
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <h1>Heart Digital Twin</h1>
                    <p>Predictive Health Monitoring System</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <h2>Register</h2>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label>Select Role</label>
                        <div className="role-selector">
                            <div
                                className={`role-option ${formData.role === 'doctor' ? 'active' : ''}`}
                                onClick={() => handleRoleSelect('doctor')}
                            >
                                <p>Doctor</p>
                            </div>
                            <div
                                className={`role-option ${formData.role === 'researcher' ? 'active' : ''}`}
                                onClick={() => handleRoleSelect('researcher')}
                            >
                                <p>Researcher</p>
                            </div>
                            <div
                                className={`role-option ${formData.role === 'patient' ? 'active' : ''}`}
                                onClick={() => handleRoleSelect('patient')}
                            >
                                <p>Patient</p>
                            </div>
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="full_name">Full Name</label>
                        <input
                            type="text"
                            id="full_name"
                            name="full_name"
                            value={formData.full_name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">Confirm Password</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Register'}
                    </button>

                    <div className="auth-footer">
                        <p>Already have an account? <Link to="/login">Login</Link></p>
                    </div>
                </form>
            </div>
        </div>
    );
}
