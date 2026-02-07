import React from 'react';
import { Navigate } from 'react-router-dom';
import authService from '../../services/auth';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
    const isAuthenticated = authService.isAuthenticated();
    const userRole = authService.getUserRole();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
        // User is authenticated but doesn't have the right role
        // Redirect to their appropriate dashboard
        return <Navigate to={`/dashboard/${userRole}`} replace />;
    }

    return children;
}
