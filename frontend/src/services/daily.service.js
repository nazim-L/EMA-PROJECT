import api from '../api/axios';

export const DailyService = {
    getHeader: async (communeId, date) => {
        const response = await api.get(`/communes/${communeId}/daily?date=${date}`);
        return response.data;
    },

    createHeader: async (communeId, date) => {
        const response = await api.post(`/communes/${communeId}/daily`, { date });
        return response.data;
    },

    submit: async (dailyId) => {
        const response = await api.post(`/daily/${dailyId}/submit`);
        return response.data;
    },

    updateInterventions: async (dailyId, data) => {
        const response = await api.put(`/daily/${dailyId}/interventions`, data);
        return response.data;
    },

    updateTravaux: async (dailyId, data) => {
        const response = await api.put(`/daily/${dailyId}/travaux`, data);
        return response.data;
    },

    updateFrais: async (dailyId, data) => {
        const response = await api.put(`/daily/${dailyId}/frais`, data);
        return response.data;
    }
};
