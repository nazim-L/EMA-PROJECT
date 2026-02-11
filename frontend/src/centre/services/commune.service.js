/**
 * Service for managing Communes (Niveau Centre).
 * Handles API calls to /api/v1/centre/communes
 * 
 * Responsibilities:
 * - Fetch list of communes
 * - Create/Update/Delete communes
 * - Manage Statics (if related endpoints are here)
 */
import api from '../../api/axios';

export const CommuneService = {
    getAll: async () => {
        const response = await api.get('/communes');
        return response.data;
    },

    getStatics: async (communeId) => {
        const response = await api.get(`/communes/${communeId}/statics`);
        return response.data;
    },

    updateStatics: async (communeId, data) => {
        const response = await api.post(`/communes/${communeId}/statics`, data);
        return response.data;
    },

    create: async (data) => {
        const response = await api.post('/communes', data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.put(`/communes/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/communes/${id}`);
        return response.data;
    }
};
