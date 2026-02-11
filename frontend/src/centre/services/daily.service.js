import api from '../../api/axios';

const DAILY_URL = '/daily';
const COMMUNE_URL = '/communes';

const dailyService = {
    /**
     * Get Daily Header for a specific commune and date
     * @param {number} communeId 
     * @param {string} date - YYYY-MM-DD
     */
    getDailyHeader: async (communeId, date) => {
        const response = await api.get(`${COMMUNE_URL}/${communeId}/daily`, {
            params: { date }
        });
        return response.data;
    },

    /**
     * Create a new Daily Header
     * @param {number} communeId 
     * @param {string} date - YYYY-MM-DD
     */
    createDailyHeader: async (communeId, date) => {
        const response = await api.post(`${COMMUNE_URL}/${communeId}/daily`, {
            date
        });
        return response.data;
    },

    /**
     * Submit a Daily Record
     * @param {number} dailyId 
     */
    submitDailyRecord: async (dailyId) => {
        const response = await api.post(`${DAILY_URL}/${dailyId}/submit`);
        return response.data;
    },

    /**
     * Update Interventions details
     * @param {number} dailyId 
     * @param {Object} data 
     */
    updateInterventions: async (dailyId, data) => {
        const response = await api.put(`${DAILY_URL}/${dailyId}/interventions`, data);
        return response.data;
    },

    /**
     * Update Travaux details
     * @param {number} dailyId 
     * @param {Object} data 
     */
    updateTravaux: async (dailyId, data) => {
        const response = await api.put(`${DAILY_URL}/${dailyId}/travaux`, data);
        return response.data;
    },

    /**
     * Update Frais details
     * @param {number} dailyId 
     * @param {Object} data 
     */
    updateFrais: async (dailyId, data) => {
        const response = await api.put(`${DAILY_URL}/${dailyId}/frais`, data);
        return response.data;
    },

    /**
     * Fetch consolidated daily data for all communes
     * @param {string} date YYYY-MM-DD
     */
    fetchConsolidatedDaily: async (date) => {
        const response = await api.get(`${DAILY_URL}/consolidated`, { params: { date } });
        return response.data;
    }
};

export default dailyService;
