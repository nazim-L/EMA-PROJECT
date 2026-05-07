import axios from 'axios';

const uniteAxios = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/v1/unite',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

uniteAxios.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

uniteAxios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

const API_BASE = '';

const normalizeParams = (params) => {
    if (!params || Array.isArray(params) || typeof params !== 'object') {
        return {};
    }
    return params;
};

/**
 * Unite API Service
 * Centralized API layer for Niveau Unité (L2) operations
 */
const uniteApi = {
    // ==========================================
    // CONSOLIDATED DATA
    // ==========================================

    /**
     * Fetch consolidated data for a specific model
     * @param {string} modelClass - Model class name (e.g., 'U2CollecteDaily')
     * @param {object} filters - Optional filters (month, year, status)
     */
    getConsolidated: async (modelClass, filters = {}) => {
        const response = await uniteAxios.get(`${API_BASE}/consolidated/${modelClass}`, {
            params: normalizeParams(filters),
        });
        return response.data;
    },

    /**
     * Update consolidated record data
     */
    updateRecord: async (modelClass, id, data) => {
        const response = await uniteAxios.put(`${API_BASE}/consolidated/${modelClass}/${id}`, data);
        return response.data;
    },

    // ==========================================
    // STATUS TRANSITIONS
    // ==========================================

    /**
     * Update record status
     * @param {string} modelClass - Model class name
     * @param {number} id - Record ID
     * @param {string} status - New status (draft, submitted, validated, signed)
     */
    updateStatus: async (modelClass, id, status) => {
        const response = await uniteAxios.post(`${API_BASE}/status/${modelClass}/${id}`, { status });
        return response.data;
    },

    // ==========================================
    // VALIDATION WORKFLOW
    // ==========================================

    /**
     * Submit a record for validation
     */
    submitRecord: async (model, id) => {
        const response = await uniteAxios.post(`${API_BASE}/u2/${model}/${id}/submit`);
        return response.data;
    },

    /**
     * Validate a record
     */
    validateRecord: async (model, id) => {
        const response = await uniteAxios.post(`${API_BASE}/u2/${model}/${id}/validate`);
        return response.data;
    },

    /**
     * Reject a record
     */
    rejectRecord: async (model, id, reason) => {
        const response = await uniteAxios.post(`${API_BASE}/u2/${model}/${id}/reject`, { reason });
        return response.data;
    },

    /**
     * Sign a record (requires unite_signer role)
     */
    signRecord: async (model, id) => {
        const response = await uniteAxios.post(`${API_BASE}/u2/${model}/${id}/sign`);
        return response.data;
    },

    // ==========================================
    // COST COMPLETION
    // ==========================================

    /**
     * Complete missing cost fields for Centre costs
     */
    completeCentresCosts: async (id, data) => {
        const response = await uniteAxios.post(`${API_BASE}/couts/centres/${id}/complete`, data);
        return response.data;
    },

    /**
     * Complete missing cost fields for SR costs
     */
    completeSrCosts: async (id, data) => {
        const response = await uniteAxios.post(`${API_BASE}/couts/sr/${id}/complete`, data);
        return response.data;
    },

    // ==========================================
    // UNIT ENTRY
    // ==========================================

    /**
     * Store manual SR record
     */
    storeSrStatique: async (data) => {
        const response = await uniteAxios.post(`${API_BASE}/entry/sr`, data);
        return response.data;
    },

    /**
     * Store manual SR Exploitation record
     */
    storeSrExploitation: async (data) => {
        const response = await uniteAxios.post(`${API_BASE}/entry/sr-exploitation`, data);
        return response.data;
    },

    /**
     * Store manual SR Arrêt (Shutdown) record
     */
    storeSrArret: async (data) => {
        const response = await uniteAxios.post(`${API_BASE}/entry/sr-arret`, data);
        return response.data;
    },

    /**
     * Store manual Faits Marquants (SR Highlights) record
     */
    storeSrHighlight: async (data) => {
        const response = await uniteAxios.post(`${API_BASE}/entry/sr-highlights`, data);
        return response.data;
    },

    /**
     * Store diagnostic record
     */
    storeDiagnostic: async (data) => {
        const response = await uniteAxios.post(`${API_BASE}/entry/diagnostic`, data);
        return response.data;
    },

    /**
     * Update diagnostic record
     */
    updateDiagnostic: async (id, data) => {
        const response = await uniteAxios.put(`${API_BASE}/consolidated/U2SrDiagnostic/${id}`, data);
        return response.data;
    },

    /**
     * Store maintenance record
     */
    storeMaintenance: async (data) => {
        const response = await uniteAxios.post(`${API_BASE}/entry/maintenance`, data);
        return response.data;
    },

    /**
     * Store energy consumption record (STEP)
     */
    storeEnergieStep: async (data) => {
        const response = await uniteAxios.post(`${API_BASE}/entry/energie-step`, data);
        return response.data;
    },

    /**
     * Store energy consumption record (SR)
     */
    storeEnergieSr: async (data) => {
        const response = await uniteAxios.post(`${API_BASE}/entry/energie-sr`, data);
        return response.data;
    },

    /**
     * Get filtering metadata (centres, communes)
     * @param {string} type - 'centre' or 'centre_sr'
     */
    getFiltersMetadata: async (type = 'centre') => {
        const response = await uniteAxios.get(`${API_BASE}/filters/metadata`, { params: { type } });
        return response.data;
    },

    // ==========================================
    // COST/FRAIS ENTRY (UNITE)
    // ==========================================

    /**
     * Fetch STEP exploitation costs (Frais)
     */
    fetchFraisStep: async (filters = {}) => {
        const response = await uniteAxios.get(`${API_BASE}/frais-step`, { params: filters });
        return response.data;
    },

    /**
     * Store STEP exploitation costs (bulk save)
     */
    saveFraisStep: async (data) => {
        const response = await uniteAxios.post(`${API_BASE}/frais-step`, data);
        return response.data;
    },

    /**
     * Fetch Means of Intervention (Moyens Matériels)
     */
    fetchMoyensMateriels: async (filters = {}) => {
        const response = await uniteAxios.get(`${API_BASE}/moyens-materiels`, { params: filters });
        return response.data;
    },

    /**
     * Store Means of Intervention (bulk save)
     */
    saveMoyensMateriels: async (data) => {
        const response = await uniteAxios.post(`${API_BASE}/moyens-materiels`, data);
        return response.data;
    },

    // ==========================================
    // EFFECTIFS OPÉRATIONNELS
    // ==========================================

    /**
     * Fetch operational staff data (Effectifs)
     * @param {object} params - Optional filters (month, year, etc.)
     */
    fetchEffectifs: async (params = {}) => {
        const response = await uniteAxios.get(`${API_BASE}/effectifs`, { params });
        return response.data;
    },

    /**
     * Store operational staff data (Effectifs)
     * @param {object} data - The data to be stored
     */
    saveEffectifs: async (data) => {
        const response = await uniteAxios.post(`${API_BASE}/effectifs`, data);
        return response.data;
    },

    /**
     * Fetch SR exploitation costs (Frais)
     */
    fetchFraisSr: async (params = {}) => {
        const response = await uniteAxios.get(`${API_BASE}/frais-sr`, { params });
        return response.data;
    },

    /**
     * Store SR exploitation costs (bulk save)
     */
    saveFraisSr: async (data) => {
        const response = await uniteAxios.post(`${API_BASE}/frais-sr`, data);
        return response.data;
    },

    fetchRatios: async (params = {}) => {
        const response = await uniteAxios.get(`${API_BASE}/ratios-exploitation`, { params });
        return response.data;
    },

    saveRatios: async (data) => {
        const response = await uniteAxios.post(`${API_BASE}/ratios-exploitation`, data);
        return response.data;
    },

    /**
     * Fetch executive dashboard statistics
     */
    fetchDashboardStats: async (params = {}) => {
        const response = await uniteAxios.get(`${API_BASE}/dashboard-stats`, { params });
        return response.data;
    },

    /**
     * Fetch 6-month historical trends for comparison charts
     */
    fetchDashboardTrends: async (params = {}) => {
        const response = await uniteAxios.get(`${API_BASE}/dashboard-trends`, { params });
        return response.data;
    },

    /**
     * Fetch comprehensive bilan data for the Bilan Explorer
     */
    getBilanData: async (params = {}) => {
        const response = await uniteAxios.get(`${API_BASE}/dashboard-bilan`, { params });
        return response.data;
    },
};

export default uniteApi;
