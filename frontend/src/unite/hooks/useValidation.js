import { useState, useCallback } from 'react';
import uniteApi from '../services/unite.api';

/**
 * Custom hook for validation workflow operations
 */
export const useValidation = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const submit = useCallback(async (model, id) => {
        setLoading(true);
        setError(null);
        try {
            const result = await uniteApi.submitRecord(model, id);
            return result;
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Erreur lors de la soumission';
            setError(errorMsg);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const validate = useCallback(async (model, id) => {
        setLoading(true);
        setError(null);
        try {
            const result = await uniteApi.validateRecord(model, id);
            return result;
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Erreur lors de la validation';
            setError(errorMsg);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const reject = useCallback(async (model, id, reason) => {
        setLoading(true);
        setError(null);
        try {
            const result = await uniteApi.rejectRecord(model, id, reason);
            return result;
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Erreur lors du rejet';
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
        submit,
        validate,
        reject,
        clearError,
    };
};

export default useValidation;
