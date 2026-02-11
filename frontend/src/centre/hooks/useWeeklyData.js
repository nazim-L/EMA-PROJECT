import { useState, useCallback } from 'react';
import weeklyService from '../services/weekly.service';

export const useWeeklyData = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [weeklyData, setWeeklyData] = useState(null);

    const fetchWeeklyData = useCallback(async (weekStart) => {
        setLoading(true);
        setError(null);
        try {
            const response = await weeklyService.getWeeklyData(weekStart);
            setWeeklyData(response.data);
        } catch (err) {
            if (err.response && err.response.status === 404) {
                setWeeklyData(null);
            } else {
                setError(err.response?.data?.message || 'Erreur lors de la récupération des données hebdomadaires');
            }
        } finally {
            setLoading(false);
        }
    }, []);

    const generateWeekly = async (referenceDate) => {
        setLoading(true);
        setError(null);
        try {
            const response = await weeklyService.generateWeeklyData(referenceDate);
            setWeeklyData(response.data);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la génération du rapport');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const submitReport = async (weeklyId) => {
        setLoading(true);
        setError(null);
        try {
            const response = await weeklyService.submitWeeklyReport(weeklyId);
            setWeeklyData(response.data);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la soumission du rapport');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updatePreventive = async (weeklyId, data) => {
        setLoading(true);
        setError(null);
        try {
            const response = await weeklyService.updatePreventive(weeklyId, data);
            setWeeklyData(prev => ({ ...prev, preventive: response.data }));
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la mise à jour préventive');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateCurative = async (weeklyId, data) => {
        setLoading(true);
        setError(null);
        try {
            const response = await weeklyService.updateCurative(weeklyId, data);
            setWeeklyData(prev => ({ ...prev, curative: response.data }));
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la mise à jour curative');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        weeklyData,
        loading,
        error,
        fetchWeeklyData,
        generateWeekly,
        submitReport,
        updatePreventive,
        updateCurative,
        clearError: () => setError(null)
    };
};
