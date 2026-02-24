import React from 'react';
import { Filter } from 'lucide-react';

/**
 * Global Filters Component
 * Provides filtering controls for dashboard data
 * 
 * @param {Object} filters - Current filter values
 * @param {Function} onFilterChange - Filter change callback
 */
const GlobalFilters = ({ filters, onFilterChange }) => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
    const months = [
        { value: 1, label: 'Janvier' },
        { value: 2, label: 'Février' },
        { value: 3, label: 'Mars' },
        { value: 4, label: 'Avril' },
        { value: 5, label: 'Mai' },
        { value: 6, label: 'Juin' },
        { value: 7, label: 'Juillet' },
        { value: 8, label: 'Août' },
        { value: 9, label: 'Septembre' },
        { value: 10, label: 'Octobre' },
        { value: 11, label: 'Novembre' },
        { value: 12, label: 'Décembre' },
    ];

    const statuses = [
        { value: 'all', label: 'Tous' },
        { value: 'draft', label: 'Brouillon' },
        { value: 'submitted', label: 'Soumis' },
        { value: 'validated', label: 'Validé' },
        { value: 'signed', label: 'Signé' },
        { value: 'rejected', label: 'Rejeté' },
    ];

    const handleChange = (field, value) => {
        onFilterChange({ [field]: value });
    };

    return (
        <div className="bg-white rounded-2xl p-6 border-2 border-slate-200 shadow-sm mb-6">
            <div className="flex items-center gap-3 mb-4">
                <div className="bg-emerald-500 p-2 rounded-xl">
                    <Filter className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
                <h3 className="text-lg font-black text-slate-900">Filtres</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Month Filter */}
                <div>
                    <label htmlFor="month-filter" className="block text-sm font-bold text-slate-700 mb-2">
                        Mois
                    </label>
                    <select
                        id="month-filter"
                        value={filters.month}
                        onChange={(e) => handleChange('month', parseInt(e.target.value))}
                        className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all font-medium"
                        aria-label="Sélectionner le mois"
                    >
                        {months.map((month) => (
                            <option key={month.value} value={month.value}>
                                {month.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Year Filter */}
                <div>
                    <label htmlFor="year-filter" className="block text-sm font-bold text-slate-700 mb-2">
                        Année
                    </label>
                    <select
                        id="year-filter"
                        value={filters.year}
                        onChange={(e) => handleChange('year', parseInt(e.target.value))}
                        className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all font-medium"
                        aria-label="Sélectionner l'année"
                    >
                        {years.map((year) => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Status Filter */}
                <div>
                    <label htmlFor="status-filter" className="block text-sm font-bold text-slate-700 mb-2">
                        Statut
                    </label>
                    <select
                        id="status-filter"
                        value={filters.status}
                        onChange={(e) => handleChange('status', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all font-medium"
                        aria-label="Sélectionner le statut"
                    >
                        {statuses.map((status) => (
                            <option key={status.value} value={status.value}>
                                {status.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </div>
    );
};

export default GlobalFilters;
