import React from 'react';
import { Lock } from 'lucide-react';

/**
 * Status Badge Component
 * Displays record status with appropriate styling
 */
const StatusBadge = ({ status }) => {
    const statusConfig = {
        draft: {
            label: 'Brouillon',
            className: 'bg-gray-100 text-gray-700 border-gray-300',
            icon: null,
        },
        submitted: {
            label: 'Soumis',
            className: 'bg-blue-100 text-blue-700 border-blue-300',
            icon: null,
        },
        validated: {
            label: 'Validé',
            className: 'bg-green-100 text-green-700 border-green-300',
            icon: null,
        },
        signed: {
            label: 'Signé',
            className: 'bg-slate-800 text-white border-slate-900',
            icon: Lock,
        },
        rejected: {
            label: 'Rejeté',
            className: 'bg-red-100 text-red-700 border-red-300',
            icon: null,
        },
    };

    const config = statusConfig[status] || statusConfig.draft;
    const Icon = config.icon;

    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${config.className}`}>
            {Icon && <Icon className="w-3 h-3" />}
            {config.label}
        </span>
    );
};

export default StatusBadge;
