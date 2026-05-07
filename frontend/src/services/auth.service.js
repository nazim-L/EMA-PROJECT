import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api/v1';

export const AuthService = {
    /**
     * Authenticate user with email and password
     * @param {string} email
     * @param {string} password
     * @returns {Promise<Object>} Response containing token and user data
     */
    login: async (email, password) => {
        const response = await axios.post(`${API_URL}/login`, {
            email,
            password
        });
        return response.data;
    },

    /**
     * Fetch current user profile using the provided token
     * @param {string} token Bearer token
     * @returns {Promise<Object>} User profile data
     */
    me: async (token) => {
        const response = await axios.get(`${API_URL}/centre/me`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    /**
     * Terminate the current session on the backend
     * @param {string} token Bearer token
     * @returns {Promise<Object>} Success message
     */
    logout: async (token) => {
        const response = await axios.post(`${API_URL}/centre/logout`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    }
};
