import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

/**
 * Error State Component
 * Displays error message with retry functionality
 * 
 * @param {string} message - Error message to display
 * @param {Function} onRetry - Retry callback
 * @param {boolean} loading - Loading state during retry
 * @param {boolean} dismissible - Whether error can be dismissed
 * @param {Function} onDismiss - Dismiss callback
 */
const ErrorState = ({
    message = 'Une erreur est survenue',
    onRetry,
    loading = false,
    dismissible = false,
    onDismiss
}) => {
    return (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-start gap-4">
                <div className="bg-red-100 p-2 rounded-xl flex-shrink-0">
                    <AlertCircle className="w-6 h-6 text-red-600" strokeWidth={2.5} />
                </div>

                <div className="flex-1">
                    <h4 className="text-sm font-bold text-red-900 uppercase tracking-wider mb-1">
                        Erreur
                    </h4>
                    <p className="text-red-700 font-semibold mb-4">
                        {message}
                    </p>

                    <div className="flex gap-3">
                        {onRetry && (
                            <button
                                onClick={onRetry}
                                disabled={loading}
                                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                aria-label="Réessayer"
                            >
                                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                {loading ? 'Chargement...' : 'Réessayer'}
                            </button>
                        )}

                        {dismissible && onDismiss && (
                            <button
                                onClick={onDismiss}
                                className="px-4 py-2 bg-red-100 text-red-700 rounded-xl font-bold hover:bg-red-200 transition-colors"
                                aria-label="Fermer"
                            >
                                Fermer
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ErrorState;
