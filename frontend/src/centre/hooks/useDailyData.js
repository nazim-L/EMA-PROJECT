import { useState, useCallback } from 'react';
import dailyService from '../services/daily.service';

export const useDailyData = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [dailyHeader, setDailyHeader] = useState(null);

    const fetchDailyHeader = useCallback(async (communeId, date) => {
        setLoading(true);
        setError(null);
        try {
            const response = await dailyService.getDailyHeader(communeId, date);
            if (response.success) {
                setDailyHeader(response.data);
            } else {
                setError(response.message || 'Erreur lors de la récupération');
            }
        } catch (err) {
            if (err.response && err.response.status === 404) {
                setDailyHeader(null); // No header found for this date
            } else {
                setError(err.response?.data?.message || 'Erreur lors de la récupération des données quotidiennes');
            }
        } finally {
            setLoading(false);
        }
    }, []);

    const createHeader = async (communeId, date) => {
        setLoading(true);
        setError(null);
        try {
            const response = await dailyService.createDailyHeader(communeId, date);
            if (response.success) {
                setDailyHeader(response.data);
                return response.data;
            }
            setError(response.message || 'Erreur lors de la création');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la création de l\'en-tête quotidien');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const submitRecord = async (dailyId) => {
        setLoading(true);
        setError(null);
        try {
            const response = await dailyService.submitDailyRecord(dailyId);
            if (response.success) {
                // The submit endpoint might return a different structure (e.g., {daily: ..., signature: ...})
                // But the controller I saw returns success({daily: ..., signature: ...})
                setDailyHeader(response.data.daily);
                return response.data;
            }
            setError(response.message || 'Erreur lors de la soumission');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la soumission');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateInterventions = async (dailyId, data) => {
        setLoading(true);
        setError(null);
        try {
            const response = await dailyService.updateInterventions(dailyId, data);
            if (response.success) {
                setDailyHeader(prev => ({ ...prev, interventions: response.data }));
                return response.data;
            }
            setError(response.message || 'Erreur lors de la mise à jour');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la mise à jour des interventions');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateTravaux = async (dailyId, data) => {
        setLoading(true);
        setError(null);
        try {
            const response = await dailyService.updateTravaux(dailyId, data);
            if (response.success) {
                setDailyHeader(prev => ({ ...prev, travaux: response.data }));
                return response.data;
            }
            setError(response.message || 'Erreur lors de la mise à jour');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la mise à jour des travaux');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateFrais = async (dailyId, data) => {
        setLoading(true);
        setError(null);
        try {
            const response = await dailyService.updateFrais(dailyId, data);
            if (response.success) {
                setDailyHeader(prev => ({ ...prev, frais: response.data }));
                return response.data;
            }
            setError(response.message || 'Erreur lors de la mise à jour');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la mise à jour des frais');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        dailyHeader,
        loading,
        error,
        fetchDailyHeader,
        createHeader,
        submitRecord,
        updateInterventions,
        updateTravaux,
        updateFrais,
        clearError: () => setError(null)
    };
};
