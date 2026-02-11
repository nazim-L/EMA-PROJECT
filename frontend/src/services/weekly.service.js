import api from '../api/axios';

export const WeeklyService = {
    getWeekly: async (communeId, weekStart) => {
        const response = await api.get(`/communes/${communeId}/weekly?week_start=${weekStart}`);
        return response.data;
    },

    generateWeekly: async (communeId, referenceDate) => {
        const response = await api.post(`/communes/${communeId}/weekly`, { reference_date: referenceDate });
        return response.data;
    }
};
