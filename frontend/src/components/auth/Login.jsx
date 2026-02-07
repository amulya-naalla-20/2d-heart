import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from '../../services/auth';
import './Auth.css';

export default function Login() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await authService.login(formData.email, formData.password);

        if (result.success) {
            // Redirect based on role
            const role = result.user.role;
            navigate(`/dashboard/${role}`);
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
                    <h2>Login</h2>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            autoFocus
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

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>

                    <div className="auth-footer">
                        <p>Don't have an account? <Link to="/register">Register</Link></p>
                    </div>
                </form>

                <div className="demo-credentials">
                    <p className="text-sm text-secondary">Demo Credentials:</p>
                    <p className="text-sm">Doctor: doctor@test.com / password</p>
                    <p className="text-sm">Researcher: researcher@test.com / password</p>
                    <p className="text-sm">Patient: patient@test.com / password</p>
                </div>
            </div>
        </div>
    );
}
