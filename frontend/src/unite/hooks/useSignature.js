import { useState, useCallback } from 'react';
import uniteApi from '../services/unite.api';

/**
 * Custom hook for digital signature operations
 */
export const useSignature = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const sign = useCallback(async (model, id) => {
        setLoading(true);
        setError(null);
        try {
            const result = await uniteApi.signRecord(model, id);
            return result;
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Erreur lors de la signature';
            setError(errorMsg);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return {
        loading,
        error,
        sign,
        clearError,
    };
};

export default useSignature;
