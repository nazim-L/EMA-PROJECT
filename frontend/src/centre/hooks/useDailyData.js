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
            setDailyHeader(response.data);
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
            setDailyHeader(response.data);
            return response.data;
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
            setDailyHeader(response.data);
            return response.data;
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
            // Update local state if needed or refetch
            setDailyHeader(prev => ({ ...prev, interventions: response.data }));
            return response.data;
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
            setDailyHeader(prev => ({ ...prev, travaux: response.data }));
            return response.data;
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
            setDailyHeader(prev => ({ ...prev, frais: response.data }));
            return response.data;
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
