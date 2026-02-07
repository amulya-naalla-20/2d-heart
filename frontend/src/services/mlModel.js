import apiClient from './api';

const mlModelService = {
    /**
     * Predict heart risk score
     */
    async predictRisk(parameters) {
        try {
            const response = await apiClient.post('/predict/risk', parameters);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.detail || 'Prediction failed',
            };
        }
    },

    /**
     * Simulate risk with custom parameters and/or weightages
     */
    async simulateRisk(parameters, customWeights = null) {
        try {
            const payload = {
                parameters,
                custom_weights: customWeights,
            };
            const response = await apiClient.post('/predict/simulate', payload);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.detail || 'Simulation failed',
            };
        }
    },

    /**
     * Get default parameter weightages
     */
    async getDefaultWeights() {
        try {
            const response = await apiClient.get('/predict/default-weights');
            return { success: true, data: response.data.weights };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.detail || 'Failed to get default weights',
            };
        }
    },

    /**
     * Get historical predictions for a patient
     */
    async getHistory(patientId, limit = 30) {
        try {
            const response = await apiClient.get(`/predict/history/${patientId}`, {
                params: { limit },
            });
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.detail || 'Failed to get history',
            };
        }
    },

    /**
     * Extract parameter contributions from prediction result
     */
    getParameterContributions(riskData) {
        return riskData.parameter_contributions || {};
    },

    /**
     * Determine risk level from score
     */
    getRiskLevel(riskScore) {
        if (riskScore < 34) return 'low';
        if (riskScore < 67) return 'moderate';
        return 'high';
    },

    /**
     * Get risk level color
     */
    getRiskColor(riskLevel) {
        switch (riskLevel) {
            case 'low':
                return 'var(--color-risk-low-start)';
            case 'moderate':
                return 'var(--color-risk-moderate-start)';
            case 'high':
                return 'var(--color-risk-high-start)';
            default:
                return 'var(--color-gray-300)';
        }
    },

    /**
     * Get risk level gradient
     */
    getRiskGradient(riskLevel) {
        switch (riskLevel) {
            case 'low':
                return 'linear-gradient(135deg, var(--color-risk-low-start), var(--color-risk-low-end))';
            case 'moderate':
                return 'linear-gradient(135deg, var(--color-risk-moderate-start), var(--color-risk-moderate-end))';
            case 'high':
                return 'linear-gradient(135deg, var(--color-risk-high-start), var(--color-risk-high-end))';
            default:
                return 'var(--bg-secondary)';
        }
    },
};

export default mlModelService;
