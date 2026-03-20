import api from '../../api/zone-axios';

export const getZoneKpis = async (month, year) => {
    const response = await api.get('/zone/kpis', { params: { month, year } });
    return response.data;
};

export const getZoneUnites = async () => {
    const response = await api.get('/zone/unites');
    return response.data;
};

export const getZoneBilan = async (month, year) => {
    const response = await api.get('/zone/dashboard-bilan', { params: { month, year } });
    return response.data;
};

export const submitZoneBilanToDG = async (month, year) => {
    const response = await api.post('/zone/bilan/submit', { month, year });
    return response.data;
};

export const getZoneBilanStatus = async (month, year) => {
    const response = await api.get('/zone/bilan/status', { params: { month, year } });
    return response.data;
};

export const getZoneFlux = async (month, year) => {
    const response = await api.get('/zone/flux', { params: { month, year } });
    return response.data;
};

export const getZoneComparison = async (month, year) => {
    const response = await api.get('/zone/compare', { params: { month, year } });
    return response.data;
};
