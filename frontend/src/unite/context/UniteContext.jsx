import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useAuth } from '../../auth/AuthProvider';

const UniteContext = createContext();

/**
 * Unite Context Provider
 * Manages global state for Niveau Unité module
 */
export const UniteProvider = ({ children }) => {
    const { user } = useAuth();

    const getLocalDate = (d = new Date()) => {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const [filters, setFilters] = useState({
        date: getLocalDate(),
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        week_number: Math.ceil((new Date() - new Date(new Date().getFullYear(), 0, 1)) / (86400000 * 7)),
        status: 'all',
    });

    const [consolidatedData, setConsolidatedData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const updateFilters = useCallback((newFilters) => {
        setFilters(prev => {
            const next = { ...prev, ...newFilters };

            // If date changed, sync month and year
            if (newFilters.date && newFilters.date !== prev.date) {
                const dateObj = new Date(newFilters.date);
                next.month = dateObj.getMonth() + 1;
                next.year = dateObj.getFullYear();
            }
            // If month or year changed, we might want to sync date, 
            // but usually it's better to just let it be or set to 1st of month.
            // For now, prioritising date -> month/year sync.

            return next;
        });
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    // Permission helpers
    const permissions = useMemo(() => {
        const userRole = user?.role?.slug || '';
        return {
            canValidate: userRole === 'unite_validator',
            canSign: userRole === 'unite_signer',
            isAdmin: userRole === 'admin',
        };
    }, [user]);

    // UI Locking helper
    const isRecordLocked = useCallback((status) => {
        return status === 'signed';
    }, []);

    const canModifyRecord = useCallback((status) => {
        return status !== 'signed' && status !== 'rejected';
    }, []);

    const value = {
        user,
        filters,
        setFilters,
        updateFilters,
        consolidatedData,
        setConsolidatedData,
        loading,
        setLoading,
        error,
        setError,
        clearError,
        permissions,
        isRecordLocked,
        canModifyRecord,
    };

    return (
        <UniteContext.Provider value={value}>
            {children}
        </UniteContext.Provider>
    );
};

/**
 * Hook to access Unite context
 */
export const useUnite = () => {
    const context = useContext(UniteContext);
    if (!context) {
        throw new Error('useUnite must be used within UniteProvider');
    }
    return context;
};

export default UniteContext;
