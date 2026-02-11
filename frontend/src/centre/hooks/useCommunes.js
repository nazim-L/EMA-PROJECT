/**
 * Hook for managing Communes state and operations.
 * 
 * Responsibilities:
 * - Fetching communes list on mount (optional) or manual trigger.
 * - Handling Create, Update, Delete operations via Service.
 * - Managing Loading and Error states.
 * - Handling Success/Error feedback (can expose methods for UI to show toasts).
 */
import { useState, useCallback } from 'react';
import { CommuneService } from '../services/commune.service';

export const useCommunes = () => {
    const [communes, setCommunes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    /**
     * Fetch all communes for the authenticated centre.
     */
    const fetchCommunes = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await CommuneService.getAll();
            if (response.success) {
                setCommunes(response.data);
            } else {
                setError(response.message || 'Failed to fetch communes');
            }
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Create a new commune.
     * @param {Object} data - { name, code, population, surface_area }
     * @returns {Promise<Object>} - { success: boolean, error: string }
     */
    const createCommune = async (data) => {
        setLoading(true);
        setError(null);
        try {
            // CommuneService.create is not yet in the placeholder, assume we add it or use generic if strictly following service contract
            // Wait, the previous service placeholder didn't have create/update/delete?
            // "2.1 List Values" was the only GET in contract? 
            // Checking contract... "2.2 Create Commune", "2.3 Update", "2.4 Delete" ARE in contract.
            // But my placeholder service `src/services/commune.service.js` only had `getAll`, `getStatics`, `updateStatics`.
            // I need to update the service first or just implement call here? 
            // Rule: "No direct axios calls inside components". Hook is kind of a component helper.
            // I should update the service file to include create/update/delete.

            // Assuming I update the service below.
            const response = await CommuneService.create(data);
            if (response.success) {
                await fetchCommunes(); // Refresh list
                return { success: true };
            }
            return { success: false, error: response.message };
        } catch (err) {
            const msg = err.response?.data?.message || 'Creation failed';
            setError(msg);
            return { success: false, error: msg, validationErrors: err.response?.data?.errors };
        } finally {
            setLoading(false);
        }
    };

    /**
     * Update an existing commune.
     * @param {number} id 
     * @param {Object} data 
     */
    const updateCommune = async (id, data) => {
        setLoading(true);
        try {
            const response = await CommuneService.update(id, data);
            if (response.success) {
                await fetchCommunes();
                return { success: true };
            }
            return { success: false, error: response.message };
        } catch (err) {
            const msg = err.response?.data?.message || 'Update failed';
            return { success: false, error: msg, validationErrors: err.response?.data?.errors };
        } finally {
            setLoading(false);
        }
    };

    /**
     * Delete a commune.
     * @param {number} id 
     */
    const deleteCommune = async (id) => {
        setLoading(true);
        try {
            const response = await CommuneService.delete(id);
            if (response.success) {
                setCommunes(prev => prev.filter(c => c.id !== id));
                return { success: true };
            }
            return { success: false, error: response.message };
        } catch (err) {
            // Handle 409 Conflict specifically if needed
            const msg = err.response?.status === 409
                ? "Cannot delete: Commune has related data."
                : (err.response?.data?.message || 'Delete failed');
            setError(msg);
            return { success: false, error: msg };
        } finally {
            setLoading(false);
        }
    };

    return {
        communes,
        loading,
        error,
        fetchCommunes,
        createCommune,
        updateCommune,
        deleteCommune
    };
};
