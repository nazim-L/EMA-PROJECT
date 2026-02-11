/**
 * Service for managing Commune Static Infrastructure Data (Niveau Centre).
 * Handles API calls to /api/v1/centre/communes/{id}/statics
 * 
 * Responsibilities:
 * - Fetch existing static data for a commune.
 * - Create or Update (Upsert) static data.
 */
import api from '../../api/axios';

export const StaticsService = {
    /**
     * Fetch static data for a specific commune.
     * @param {number} communeId 
     * @returns {Promise<Object>} API Response
     */
    get: async (communeId) => {
        const response = await api.get(`/communes/${communeId}/statics`);
        return response.data;
    },

    /**
     * Upsert (Update or Create) static data for a commune.
     * @param {number} communeId 
     * @param {Object} data 
     * @returns {Promise<Object>} API Response
     */
    upsert: async (communeId, data) => {
        const response = await api.post(`/communes/${communeId}/statics`, data);
        return response.data;
    }
};
