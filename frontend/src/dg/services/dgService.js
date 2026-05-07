import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api/v1';

const dgAxios = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

dgAxios.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

dgAxios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

const dgService = {
    // Strategic Dashboard & Pulse
    getDashboardStats: (params) => dgAxios.get(`/dg/dashboard`, { params }),
    getRanking: (params) => dgAxios.get(`/dg/dashboard/ranking`, { params }),
    getAlerts: (params) => dgAxios.get(`/dg/alerts`, { params }),

    // Zone Exploration
    getZonesList: (params) => dgAxios.get(`/dg/zones`, { params }),
    getZoneDetail: (zoneId, params) => dgAxios.get(`/dg/zones/${zoneId}`, { params }),

    // National Bilan Explorer
    getBilanStatus: (params) => dgAxios.get(`/dg/bilan/status`, { params }),
    getModuleData: (params) => dgAxios.get(`/dg/bilan/module-data`, { params }),
    getFiltersMetadata: () => dgAxios.get(`/dg/bilan/filters-metadata`),
    validateNational: (data) => dgAxios.post(`/dg/bilan/validate`, data),
};

export default dgService;
