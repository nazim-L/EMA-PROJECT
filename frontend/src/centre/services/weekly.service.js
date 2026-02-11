import axios from '../../api/axios';

const WEEKLY_URL = '/weekly';
const COMMUNE_URL = '/communes';

const weeklyService = {
    /**
     * Get Weekly Data for a specific commune and date
     * @param {number} communeId 
     * @param {string} weekStart - YYYY-MM-DD (must be a Saturday)
     */
    getWeeklyData: async (weekStart) => {
        const response = await axios.get(WEEKLY_URL, {
            params: { week_start: weekStart }
        });
        return response.data;
    },

    /**
     * Create/Generate Weekly Data record
     * @param {string} referenceDate - Any date within the targeted week
     */
    generateWeeklyData: async (referenceDate) => {
        const response = await axios.post(WEEKLY_URL, {
            reference_date: referenceDate
        });
        return response.data;
    },

    /**
     * Update Preventive details
     * @param {number} weeklyId 
     * @param {Object} data 
     */
    updatePreventive: async (weeklyId, data) => {
        const response = await axios.put(`${WEEKLY_URL}/${weeklyId}/preventive`, data);
        return response.data;
    },

    /**
     * Update Curative details
     * @param {number} weeklyId 
     * @param {Object} data 
     */
    updateCurative: async (weeklyId, data) => {
        const response = await axios.put(`${WEEKLY_URL}/${weeklyId}/curative`, data);
        return response.data;
    },

    /**
     * Submit Weekly Record
     * @param {number} weeklyId 
     */
    submitWeeklyReport: async (weeklyId) => {
        const response = await axios.post(`${WEEKLY_URL}/${weeklyId}/submit`);
        return response.data;
    },

    /**
     * Get Consolidated Weekly data for the entire centre
     * @param {string} weekStart 
     */
    fetchConsolidatedWeekly: async (weekStart) => {
        const response = await axios.get(`${WEEKLY_URL}/consolidated`, {
            params: { week_start: weekStart }
        });
        return response.data;
    }
};

export default weeklyService;
