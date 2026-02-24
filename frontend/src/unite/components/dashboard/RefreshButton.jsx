import React from 'react';
import { RefreshCw } from 'lucide-react';

/**
 * Refresh Button Component
 * Button to manually refresh dashboard data
 * 
 * @param {Function} onClick - Refresh callback
 * @param {boolean} loading - Loading state
 */
const RefreshButton = ({ onClick, loading = false }) => {
    return (
        <button
            onClick={onClick}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            aria-label="Actualiser les données"
            title="Actualiser les données"
        >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} strokeWidth={2.5} />
            <span className="hidden md:inline">Actualiser</span>
        </button>
    );
};

export default RefreshButton;
