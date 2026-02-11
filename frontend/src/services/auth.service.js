import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api/v1';

export const AuthService = {
    login: async (email, password) => {
        const response = await axios.post(`${API_URL}/login`, {
            email,
            password
        });
        return response.data;
    },

    me: async (token) => {
        const response = await axios.get(`${API_URL}/centre/me`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    logout: async (token) => {
        const response = await axios.post(`${API_URL}/centre/logout`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    }
};
