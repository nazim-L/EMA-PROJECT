import api from '../api/axios';

export const PointsNoirsService = {
    getAll: async (communeId = null) => {
        let url = '/points-noirs';
        if (communeId) url += `?commune_id=${communeId}`;
        const response = await api.get(url);
        return response.data;
    },

    create: async (data) => {
        const response = await api.post('/points-noirs', data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.put(`/points-noirs/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/points-noirs/${id}`);
        return response.data;
    }
};
