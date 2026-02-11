/**
 * Hook for managing Commune Statics logic.
 * 
 * Responsibilities:
 * - Fetch statics on demand or mount.
 * - Handle Upsert logic.
 * - Calculate derived fields (taux_raccordement) client-side for preview (optional, though API sends it).
 * - Manage loading and error states.
 */
import { useState, useCallback } from 'react';
import { StaticsService } from '../services/statics.service';

export const useCommuneStatics = () => {
    const [statics, setStatics] = useState(null); // null means no data fetched yet or 404
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    /**
     * Fetch statics for a commune.
     * Handles 404 gracefully (interprets as "No data yet", returns null data).
     */
    const fetchStatics = useCallback(async (communeId) => {
        setLoading(true);
        setError(null);
        try {
            const response = await StaticsService.get(communeId);
            if (response.success) {
                setStatics(response.data);
            } else {
                // Fallback logic if success is false but not an exception (rare with axios interceptor logic)
                setError(response.message);
            }
        } catch (err) {
            if (err.response && err.response.status === 404) {
                // 404 is expected if no statics exist yet. 
                // We set statics to null so UI knows to show "Create" mode.
                setStatics(null);
            } else {
                setError(err.response?.data?.message || err.message || 'Failed to fetch statics');
            }
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Save (Upsert) statics data.
     * @param {number} communeId
     * @param {Object} data
     */
    const saveStatics = async (communeId, data) => {
        setLoading(true);
        setError(null);
        try {
            const response = await StaticsService.upsert(communeId, data);
            if (response.success) {
                setStatics(response.data); // Update local state with saved data
                return { success: true };
            }
            return { success: false, error: response.message };
        } catch (err) {
            const msg = err.response?.data?.message || 'Save failed';
            setError(msg);
            return { success: false, error: msg, validationErrors: err.response?.data?.errors };
        } finally {
            setLoading(false);
        }
    };

    /**
     * Helper to calculate taux_raccordement logic on the client side
     * (useful for live preview in form before submit).
     * Formula: (pop_raccordee / pop_totale) * 100
     */
    const calculateTaux = (raccordee, totale) => {
        if (!totale || totale === 0) return 0;
        return ((raccordee / totale) * 100).toFixed(2);
    };

    return {
        statics,
        loading,
        error,
        fetchStatics,
        saveStatics,
        calculateTaux
    };
};
