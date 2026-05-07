import { useState, useCallback } from 'react';
import uniteApi from '../services/unite.api';

/**
 * Custom hook for Unite API operations
 * @param {string} modelClass - Model class name (e.g., 'U2CollecteDaily')
 */
export const useU2Api = (modelClass) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async (filters = {}) => {
        setLoading(true);
        setError(null);
        try {
            const safeFilters = (!filters || Array.isArray(filters) || typeof filters !== 'object') ? {} : filters;
            const result = await uniteApi.getConsolidated(modelClass, safeFilters);
            const arrayData = Array.isArray(result.data) ? result.data : (Array.isArray(result) ? result : []);
            setData(arrayData);
            return result;
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Erreur lors du chargement des données';
            setError(errorMsg);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [modelClass]);

    const updateStatus = useCallback(async (id, status) => {
        setLoading(true);
        setError(null);
        try {
            const result = await uniteApi.updateStatus(modelClass, id, status);
            // Refresh data after status update
            await fetchData();
            return result;
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Erreur lors de la mise à jour du statut';
            setError(errorMsg);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [modelClass, fetchData]);

    const updateRecord = useCallback(async (id, updateData) => {
        setLoading(true);
        setError(null);
        try {
            const result = await uniteApi.updateRecord(modelClass, id, updateData);
            // Refresh local data
            await fetchData();
            return result;
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Erreur lors de la mise à jour';
            setError(errorMsg);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [modelClass, fetchData]);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    const clearData = useCallback(() => {
        setData([]);
        setError(null);
    }, []);

    return {
        data,
        loading,
        error,
        fetchData,
        updateStatus,
        updateRecord,
        clearError,
        clearData,
    };
};

export default useU2Api;
