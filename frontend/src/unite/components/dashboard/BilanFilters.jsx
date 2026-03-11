import React from 'react';
import {
    Calendar, Search, FileSpreadsheet, FileText,
    ChevronDown, Filter, Download
} from 'lucide-react';
import { motion } from 'framer-motion';

const BilanFilters = ({
    filters,
    setFilters,
    searchTerm,
    setSearchTerm,
    onExportExcel,
    onExportPDF
}) => {
    const months = [
        'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
        'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];

    const years = [2024, 2025, 2026];

    return (
        <div className="flex flex-col gap-6 mb-8">
            <div className="flex items-center justify-between gap-4">
                {/* Period & Search Section */}
                <div className="flex items-center gap-4 flex-1">
                    {/* Period Selector */}
                    <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
                        <div className="relative group">
                            <select
                                value={filters.month}
                                onChange={e => setFilters(prev => ({ ...prev, month: parseInt(e.target.value) }))}
                                className="pl-10 pr-8 py-2.5 text-sm font-black text-slate-700 bg-transparent rounded-xl appearance-none cursor-pointer outline-none focus:ring-2 focus:ring-emerald-400/20 transition-all"
                            >
                                {months.map((m, i) => (
                                    <option key={i + 1} value={i + 1}>{m}</option>
                                ))}
                            </select>
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>

                        <div className="w-px h-6 bg-slate-200" />

                        <div className="relative group">
                            <select
                                value={filters.year}
                                onChange={e => setFilters(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                                className="pl-4 pr-8 py-2.5 text-sm font-black text-slate-700 bg-transparent rounded-xl appearance-none cursor-pointer outline-none focus:ring-2 focus:ring-emerald-400/20 transition-all"
                            >
                                {years.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="relative flex-1 max-w-md group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Rechercher une commune, un centre, une valeur..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:border-emerald-400 focus:ring-4 focus:ring-emerald-50 transition-all outline-none text-sm font-bold placeholder:text-slate-400"
                        />
                    </div>
                </div>

                {/* Export Actions */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={onExportExcel}
                        className="flex items-center gap-3 px-6 py-4 bg-emerald-50 text-emerald-700 rounded-2xl font-black text-sm uppercase tracking-wider hover:bg-emerald-100 active:scale-95 transition-all border border-emerald-100"
                    >
                        <FileSpreadsheet className="w-5 h-5" />
                        <span>Excel</span>
                    </button>
                    <button
                        onClick={onExportPDF}
                        className="flex items-center gap-3 px-6 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-wider hover:bg-slate-800 active:scale-95 transition-all shadow-lg shadow-slate-200"
                    >
                        <FileText className="w-5 h-5" />
                        <span>PDF Pro</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BilanFilters;
