import apiClient from './api';

const authService = {
    /**
     * Login user and store token
     */
    async login(email, password) {
        try {
            const formData = new FormData();
            formData.append('username', email);  // OAuth2 uses 'username' field
            formData.append('password', password);

            const response = await apiClient.post('/auth/login', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            const { access_token, user } = response.data;

            // Store token and user info
            localStorage.setItem('access_token', access_token);
            localStorage.setItem('user', JSON.stringify(user));

            return { success: true, user };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.detail || 'Login failed',
            };
        }
    },

    /**
     * Register new user
     */
    async register(userData) {
        try {
            const response = await apiClient.post('/auth/register', userData);
            return { success: true, user: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.detail || 'Registration failed',
            };
        }
    },

    /**
     * Logout user
     */
    async logout() {
        try {
            await apiClient.post('/auth/logout');
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
        }
    },

    /**
     * Get current user from localStorage
     */
    getCurrentUser() {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                return JSON.parse(userStr);
            } catch (error) {
                return null;
            }
        }
        return null;
    },

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        const token = localStorage.getItem('access_token');
        const user = this.getCurrentUser();
        return !!(token && user);
    },

    /**
     * Get user role
     */
    getUserRole() {
        const user = this.getCurrentUser();
        return user?.role || null;
    },
};

export default authService;
