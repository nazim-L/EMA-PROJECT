import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useAuth } from '../../auth/AuthProvider';

const UniteContext = createContext();

/**
 * Unite Context Provider
 * Manages global state for Niveau Unité module
 */
export const UniteProvider = ({ children }) => {
    const { user } = useAuth();

    const [filters, setFilters] = useState({
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        status: 'all',
    });

    const [consolidatedData, setConsolidatedData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const updateFilters = useCallback((newFilters) => {
        setFilters(prev => ({ ...prev, ...newFilters }));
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
