import React, { useState, useEffect } from 'react';
import { DollarSign, AlertCircle, X, Building2, TrendingUp, Users, Wrench, Calculator, Filter, Calendar, FileText, Package, Download, RefreshCw, MapPin } from 'lucide-react';
import { useU2Api } from '../../hooks/useU2Api';
import uniteApi from '../../services/unite.api';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';

const CoutsCentres = () => {
    const [filters, setFilters] = useState({
        centre_id: 'all',
        year: new Date().getFullYear().toString(),
        month: 'all'
    });
    const [availableFilters, setAvailableFilters] = useState({ centres: [] });
    const { data, loading, error, fetchData, clearError } = useU2Api('U2CoutsFraisCentre');
    const [stats, setStats] = useState({
        personnel: 0,
        maintenance: 0,
        autres: 0,
        total: 0
    });

    useEffect(() => {
        const loadFilters = async () => {
            try {
                const md = await uniteApi.getFiltersMetadata();
                if (md) setAvailableFilters({ centres: md.centres });
            } catch (e) {
                console.error("Failed to load filters", e);
            }
        };
        loadFilters();
    }, []);

    useEffect(() => {
        fetchData(filters);
    }, [filters, fetchData]);

    // Calculate Dashboard Stats from current data
    useEffect(() => {
        if (data?.data) {
            const totals = data.data.reduce((acc, row) => {
                const p = (row.frais_personnel_cadre || 0) + (row.frais_personnel_maitrise || 0) + (row.frais_personnel_execution || 0);
                const m = (row.achats_materiels_materiaux || 0) + (row.achats_pdr || 0) + (row.achats_outillages || 0) + (row.prestations_exterieures || 0);
                const a = (row.carburants_lubrifiants || 0) + (row.epi || 0) + (row.location_sous_traitance || 0) + (row.quincaillerie || 0);

                return {
                    personnel: acc.personnel + p,
                    maintenance: acc.maintenance + m,
                    autres: acc.autres + a,
                    total: acc.total + (row.total_general_da || 0)
                };
            }, { personnel: 0, maintenance: 0, autres: 0, total: 0 });
            setStats(totals);
        }
    }, [data]);

    const handleFilterChange = (field, value) => {
        setFilters({ ...filters, [field]: value });
    };

    const handleExport = () => {
        alert("Export PDF/Excel en cours de développement...");
    };

    // Table Grouping (Headers)
    const groups = [
        { label: 'Centre-Période', colspan: 2, className: 'bg-slate-200/80 text-slate-800' },
        { label: '1 : Frais du personnel (salaires et charges) en DA', colspan: 3, className: 'bg-emerald-100 text-emerald-800' },
        { label: '2 : Frais de maintenance matériaux et matériel en DA', colspan: 4, className: 'bg-blue-100 text-blue-800' },
        { label: '3 : Autres frais d\'exploitation en DA (TTC)', colspan: 4, className: 'bg-amber-100 text-amber-800' },
        { label: 'TOTAL', colspan: 1, className: 'bg-slate-800 text-white font-bold' },
    ];

    // Table Columns
    const columns = [
        { key: 'centre_name', label: 'Centre', className: 'font-bold text-slate-900 border-r border-slate-200' },
        { key: 'month', label: 'Pér.', render: (v, r) => `${v}/${r.year}`, className: 'text-center border-r border-slate-300 bg-slate-50' },

        // Personnel
        { key: 'frais_personnel_cadre', label: 'Cadre', className: 'text-right' },
        { key: 'frais_personnel_maitrise', label: 'Maîtrise', className: 'text-right' },
        { key: 'frais_personnel_execution', label: 'Exéc.', className: 'text-right border-r border-slate-300 bg-emerald-50/30' },

        // Maintenance
        { key: 'achats_materiels_materiaux', label: 'Matériaux', className: 'text-right' },
        { key: 'achats_pdr', label: 'PDR', className: 'text-right' },
        { key: 'achats_outillages', label: 'Outillages', className: 'text-right' },
        { key: 'prestations_exterieures', label: 'Prest.', className: 'text-right border-r border-slate-300 bg-blue-50/30' },

        // Autres
        { key: 'carburants_lubrifiants', label: 'Carbur.', className: 'text-right' },
        { key: 'epi', label: 'EPI', className: 'text-right' },
        { key: 'location_sous_traitance', label: 'Locat.', className: 'text-right' },
        { key: 'quincaillerie', label: 'Quin.', className: 'text-right border-r border-slate-300 bg-amber-50/30' },

        // TOTAL
        {
            key: 'total_general_da',
            label: 'Total H.T',
            className: 'text-right font-black text-slate-900 bg-slate-100',
            render: (v) => v?.toLocaleString() || '0'
        },
    ];

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
    const months = [
        { value: '1', label: 'Janvier' }, { value: '2', label: 'Février' },
        { value: '3', label: 'Mars' }, { value: '4', label: 'Avril' },
        { value: '5', label: 'Mai' }, { value: '6', label: 'Juin' },
        { value: '7', label: 'Juillet' }, { value: '8', label: 'Août' },
        { value: '9', label: 'Septembre' }, { value: '10', label: 'Octobre' },
        { value: '11', label: 'Novembre' }, { value: '12', label: 'Décembre' }
    ];

    return (
        <div className="min-h-screen bg-slate-50/50 pb-20 font-sans">
            {/* Page Header Area - Clean & Spacious */}
            <div className="bg-white border-b border-slate-200/60 pt-10 pb-10 mb-8 sticky top-0 z-40 shadow-sm">
                <div className="max-w-[1600px] mx-auto px-6 lg:px-10">
                    <div className="flex flex-col gap-6">
                        {/* Title & Description */}
                        <div className="relative">
                            <div className="absolute -left-6 top-1 bottom-1 w-1.5 bg-gradient-to-b from-emerald-500 to-teal-400 rounded-r-full shadow-sm"></div>

                            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 border border-slate-200/60">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                Consultation Sécurisée
                            </div>

                            <h1 className="text-4xl lg:text-5xl font-black text-slate-900 tracking-tight mb-3">
                                Coûts <span className="text-emerald-600">Centres</span>
                            </h1>
                            <p className="text-slate-500 text-base lg:text-lg max-w-3xl leading-relaxed font-medium">
                                Consolidation mensuelle automatisée des frais d'exploitation par Centre. Vue d'ensemble stratégique et détaillée.
                            </p>
                        </div>

                        {/* KPI Cards Grid - Full Width */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-4">
                            <PremiumStatCard label="Frais Personnel" value={stats.personnel} icon={<Users />} color="emerald" delay={100} />
                            <PremiumStatCard label="Maintenance" value={stats.maintenance} icon={<Wrench />} color="blue" delay={200} />
                            <PremiumStatCard label="Autres Frais" value={stats.autres} icon={<Package />} color="amber" delay={250} />
                            <PremiumStatCard label="Total Consolidé" value={stats.total} icon={<DollarSign />} color="dark" featured delay={300} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-[1600px] mx-auto px-6 lg:px-10">
                {/* Filter Bar */}
                <div className="bg-white rounded-2xl p-4 lg:p-5 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.04)] border border-slate-200/60 mb-8 flex flex-col md:flex-row flex-wrap gap-4 md:items-end">
                    <div className="flex-1 min-w-[200px]">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                            <MapPin size={12} className="text-emerald-500" /> Filtrer par Centre
                        </label>
                        <div className="relative group">
                            <select
                                value={filters.centre_id || 'all'}
                                onChange={(e) => setFilters(p => ({ ...p, centre_id: e.target.value }))}
                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 hover:border-emerald-300 rounded-xl text-sm font-semibold text-slate-700 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all appearance-none cursor-pointer"
                            >
                                <option value="all">Tous les centres confondus</option>
                                {availableFilters.centres?.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 group-hover:text-emerald-500 transition-colors">
                                <Filter size={16} />
                            </div>
                        </div>
                    </div>

                    <div className="w-full md:w-48">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                            <Calendar size={12} className="text-emerald-500" /> Année
                        </label>
                        <select
                            value={filters.year || years[0]}
                            onChange={(e) => setFilters(p => ({ ...p, year: e.target.value }))}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 hover:border-emerald-300 rounded-xl text-sm font-semibold text-slate-700 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all appearance-none cursor-pointer"
                        >
                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>

                    <div className="w-full md:w-48">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                            <Calendar size={12} className="text-emerald-500" /> Mois
                        </label>
                        <select
                            value={filters.month || 'all'}
                            onChange={(e) => setFilters(p => ({ ...p, month: e.target.value }))}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 hover:border-emerald-300 rounded-xl text-sm font-semibold text-slate-700 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all appearance-none cursor-pointer"
                        >
                            {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                        </select>
                    </div>

                    <div className="flex gap-3 md:ml-auto w-full md:w-auto mt-2 md:mt-0">
                        <button
                            onClick={() => fetchData(filters)}
                            className="p-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl transition-all shadow-sm group flex-1 md:flex-none flex justify-center items-center"
                            title="Rafraîchir"
                        >
                            <RefreshCw size={18} className={`${loading ? 'animate-spin text-emerald-500' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
                        </button>
                        <button
                            onClick={handleExport}
                            className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-500/20 text-white rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 flex-1 md:flex-none"
                        >
                            <Download size={16} strokeWidth={2.5} /> Exporter
                        </button>
                    </div>
                </div>

                {/* Error Display */}
                {error && (
                    <div className="bg-white border-l-[6px] border-red-500 text-red-700 p-5 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                            <div className="bg-red-50 p-2 rounded-xl text-red-600">
                                <AlertCircle className="w-5 h-5" strokeWidth={2.5} />
                            </div>
                            <span className="font-bold text-sm">{error}</span>
                        </div>
                        <button onClick={clearError} className="p-1.5 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-xl transition-colors"><X className="w-5 h-5" /></button>
                    </div>
                )}

                {/* Data Table */}
                <div className="bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-200 overflow-hidden">
                    <DataTable
                        columns={columns}
                        data={data?.data || []}
                        loading={loading}
                        groups={groups}
                        pagination={{
                            currentPage: data?.current_page || 1,
                            totalPages: data?.last_page || 1,
                            totalItems: data?.total || 0,
                            perPage: data?.per_page || 20,
                            onPageChange: (p) => fetchData({ ...filters, page: p })
                        }}
                        emptyMessage="Aucune donnée consolidée trouvée pour cette période."
                    />
                </div>
            </div>
        </div>
    );
};

// High-End Premium Stat Card Component (Clean UI)
const PremiumStatCard = ({ label, value, icon, color, featured = false, delay = 0 }) => {
    // Premium, hyper-clean styling
    const styles = {
        emerald: 'bg-white border-slate-200 hover:border-emerald-300 hover:shadow-[0_8px_30px_-12px_rgba(16,185,129,0.2)]',
        blue: 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-[0_8px_30px_-12px_rgba(59,130,246,0.2)]',
        amber: 'bg-white border-slate-200 hover:border-amber-300 hover:shadow-[0_8px_30px_-12px_rgba(245,158,11,0.2)]',
        dark: 'bg-slate-900 border-slate-800 shadow-xl shadow-slate-900/10 hover:shadow-slate-900/20 hover:border-slate-700'
    };

    const iconBg = {
        emerald: 'bg-emerald-50 text-emerald-600',
        blue: 'bg-blue-50 text-blue-600',
        amber: 'bg-amber-50 text-amber-600',
        dark: 'bg-slate-800 text-emerald-400'
    };

    const isFeatured = color === 'dark';

    return (
        <div
            className={`group flex flex-col p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1 relative overflow-hidden
                ${styles[color]}
                ${featured ? 'sm:col-span-2 lg:col-span-1 min-h-[140px]' : 'min-h-[140px]'}
            `}
            style={{ animation: `fadeIn .5s ease-out ${delay}ms both` }}
        >
            {/* Ambient background glow for featured card */}
            {isFeatured && (
                <div className="absolute -top-20 -right-20 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
            )}

            <div className="flex items-center gap-4 mb-4 relative z-10">
                <div className={`p-3 rounded-xl ${iconBg[color]} transition-transform duration-300 group-hover:scale-110`}>
                    {React.cloneElement(icon, { size: 20, strokeWidth: 2.5 })}
                </div>
                <div className={`font-bold text-xs tracking-wider uppercase leading-snug ${isFeatured ? 'text-slate-400' : 'text-slate-500'}`}>
                    {label}
                </div>
            </div>

            <div className="mt-auto relative z-10">
                <div className="flex items-baseline gap-2">
                    <div className={`font-black tracking-tight ${isFeatured ? 'text-4xl text-white' : 'text-3xl text-slate-800'}`}>
                        {value?.toLocaleString() || '0'}
                    </div>
                </div>
                <div className={`text-[11px] font-bold uppercase tracking-wider mt-1 ${isFeatured ? 'text-emerald-500' : 'text-slate-400'}`}>
                    Dinars (DA)
                </div>
            </div>
        </div>
    );
};

export default CoutsCentres;
