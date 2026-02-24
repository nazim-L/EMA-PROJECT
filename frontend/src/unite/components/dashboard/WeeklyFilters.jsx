import React, { useState, useEffect } from 'react';
import {
    Search, Filter, Calendar, Building2,
    ChevronDown, X, Activity, Clock
} from 'lucide-react';
import uniteApi from '../../services/unite.api';

const WeeklyFilters = ({ filters, onFilterChange }) => {
    const [metadata, setMetadata] = useState({ centres: [], communes: [] });
    const [loadingMetadata, setLoadingMetadata] = useState(true);

    useEffect(() => {
        const fetchMetadata = async () => {
            try {
                const res = await uniteApi.getFiltersMetadata();
                setMetadata(res || { centres: [], communes: [] });
            } catch (err) {
                console.error("Failed to fetch filters metadata", err);
            } finally {
                setLoadingMetadata(false);
            }
        };
        fetchMetadata();
    }, []);

    const handleChange = (field, value) => {
        onFilterChange({ [field]: value });
    };

    const clearFilters = () => {
        onFilterChange({
            month: new Date().getMonth() + 1,
            year: new Date().getFullYear(),
            status: 'all',
            centre_id: 'all',
            search: ''
        });
    };

    const hasActiveFilters = filters.status !== 'all' ||
        filters.centre_id !== 'all' ||
        filters.search !== '';

    return (
        <div className="bg-white rounded-[32px] p-8 border border-slate-200 shadow-xl mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full -mr-32 -mt-32 z-0"></div>

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-lg shadow-indigo-200">
                            <Filter size={20} />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">Barre de Filtrage Hebdo</h3>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Optimisez le suivi des consolidations</p>
                        </div>
                    </div>

                    {hasActiveFilters && (
                        <button
                            onClick={clearFilters}
                            className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-rose-100 transition-all active:scale-95"
                        >
                            <X size={14} /> Réinitialiser
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                    {/* Search Field */}
                    <div className="lg:col-span-1">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1 flex items-center gap-1.5">
                            <Search size={12} className="text-slate-400" /> Recherche
                        </label>
                        <input
                            type="text"
                            placeholder="Wilaya / Code..."
                            className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white px-5 py-3.5 rounded-2xl outline-none transition-all font-bold text-slate-700 placeholder:text-slate-300 shadow-inner"
                            value={filters.search || ''}
                            onChange={(e) => handleChange('search', e.target.value)}
                        />
                    </div>

                    {/* Centre Filter */}
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1 flex items-center gap-1.5">
                            <Building2 size={12} className="text-slate-400" /> Centre
                        </label>
                        <div className="relative">
                            <select
                                className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white px-5 py-3.5 rounded-2xl outline-none transition-all font-bold text-slate-700 shadow-inner appearance-none cursor-pointer"
                                value={filters.centre_id}
                                onChange={(e) => handleChange('centre_id', e.target.value)}
                            >
                                <option value="all">Tous les Centres</option>
                                {metadata.centres?.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                        </div>
                    </div>

                    {/* Status Filter */}
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1 flex items-center gap-1.5">
                            <Activity size={12} className="text-slate-400" /> Statut
                        </label>
                        <div className="relative">
                            <select
                                className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white px-5 py-3.5 rounded-2xl outline-none transition-all font-bold text-slate-700 shadow-inner appearance-none cursor-pointer"
                                value={filters.status}
                                onChange={(e) => handleChange('status', e.target.value)}
                            >
                                <option value="all">Tous les Statuts</option>
                                <option value="submitted">Envoyés (L1)</option>
                                <option value="validated">Validés (L2)</option>
                                <option value="signed">Signés</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                        </div>
                    </div>

                    {/* Month Filter */}
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1 flex items-center gap-1.5">
                            <Calendar size={12} className="text-slate-400" /> Mois
                        </label>
                        <div className="relative">
                            <select
                                className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white px-5 py-3.5 rounded-2xl outline-none transition-all font-bold text-slate-700 shadow-inner appearance-none cursor-pointer"
                                value={filters.month}
                                onChange={(e) => handleChange('month', e.target.value)}
                            >
                                {Array.from({ length: 12 }, (_, i) => (
                                    <option key={i + 1} value={i + 1}>
                                        {new Date(2024, i).toLocaleString('fr-FR', { month: 'long' })}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                        </div>
                    </div>

                    {/* Year Filter */}
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1 flex items-center gap-1.5">
                            <Clock size={12} className="text-slate-400" /> Année
                        </label>
                        <div className="relative">
                            <select
                                className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white px-5 py-3.5 rounded-2xl outline-none transition-all font-bold text-slate-700 shadow-inner appearance-none cursor-pointer"
                                value={filters.year}
                                onChange={(e) => handleChange('year', e.target.value)}
                            >
                                {[2023, 2024, 2025, 2026].map(y => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WeeklyFilters;
