import { useState, useCallback } from 'react';
import pointNoirService from '../services/point-noir.service';

export const usePointsNoirs = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [pointsNoirs, setPointsNoirs] = useState([]);

    const fetchPointsNoirs = useCallback(async (params = {}) => {
        setLoading(true);
        setError(null);
        try {
            const response = await pointNoirService.getAll(params);
            setPointsNoirs(response.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la récupération des points noirs');
        } finally {
            setLoading(false);
        }
    }, []);

    const createPointNoir = async (data) => {
        setLoading(true);
        setError(null);
        try {
            const response = await pointNoirService.create(data);
            setPointsNoirs(prev => [response.data, ...prev]);
            return { success: true, data: response.data };
        } catch (err) {
            const msg = err.response?.data?.message || 'Erreur lors de la création';
            setError(msg);
            return { success: false, error: msg };
        } finally {
            setLoading(false);
        }
    };

    const updatePointNoir = async (id, data) => {
        setLoading(true);
        setError(null);
        try {
            const response = await pointNoirService.update(id, data);
            setPointsNoirs(prev => prev.map(pn => pn.id === id ? response.data : pn));
            return { success: true, data: response.data };
        } catch (err) {
            const msg = err.response?.data?.message || 'Erreur lors de la mise à jour';
            setError(msg);
            return { success: false, error: msg };
        } finally {
            setLoading(false);
        }
    };

    const deletePointNoir = async (id) => {
        setLoading(true);
        setError(null);
        try {
            await pointNoirService.delete(id);
            setPointsNoirs(prev => prev.filter(pn => pn.id !== id));
            return { success: true };
        } catch (err) {
            const msg = err.response?.data?.message || 'Erreur lors de la suppression';
            setError(msg);
            return { success: false, error: msg };
        } finally {
            setLoading(false);
        }
    };

    return {
        pointsNoirs,
        loading,
        error,
        fetchPointsNoirs,
        createPointNoir,
        updatePointNoir,
        deletePointNoir,
        clearError: () => setError(null)
    };
};
