import axios from '../../api/axios';

const PN_URL = '/points-noirs';

const pointNoirService = {
    /**
     * List Points Noirs
     * @param {Object} params - { commune_id: X }
     */
    getAll: async (params = {}) => {
        const response = await axios.get(PN_URL, { params });
        return response.data;
    },

    /**
     * Create a Point Noir
     * @param {Object} data 
     */
    create: async (data) => {
        const response = await axios.post(PN_URL, data);
        return response.data;
    },

    /**
     * Update a Point Noir
     * @param {number} id 
     * @param {Object} data 
     */
    update: async (id, data) => {
        const response = await axios.put(`${PN_URL}/${id}`, data);
        return response.data;
    },

    /**
     * Delete a Point Noir
     * @param {number} id 
     */
    delete: async (id) => {
        const response = await axios.delete(`${PN_URL}/${id}`);
        return response.data;
    }
};

export default pointNoirService;
