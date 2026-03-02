import React, { useState, useEffect, useMemo } from 'react';
import {
    Zap,
    Plus,
    Search,
    Filter,
    ChevronRight,
    Download,
    Calendar,
    ArrowUpRight,
    ArrowDownRight,
    Activity,
    CreditCard,
    LayoutDashboard,
    AlertCircle,
    X,
    Loader2
} from 'lucide-react';
import useU2Api from '../../hooks/useU2Api';
import EnergieSrForm from '../../components/forms/EnergieSrForm';
import uniteApi from '../../services/unite.api';

const MaintenanceEnergieSr = () => {
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [filters, setFilters] = useState({
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        status: 'all',
        search: ''
    });

    const {
        data: records,
        loading,
        error,
        fetchData,
        updateStatus,
        clearError
    } = useU2Api('U2EnergieSr');

    const [stats, setStats] = useState({
        totalAmount: 0,
        totalActive: 0,
        averageRate: 0,
        count: 0
    });

    useEffect(() => {
        fetchData(filters);
    }, [filters, fetchData]);

    useEffect(() => {
        if (records && records.length > 0) {
            const totalAmount = records.reduce((sum, r) => sum + parseFloat(r.montant_facture_da || 0), 0);
            const totalActive = records.reduce((sum, r) => sum + parseFloat(r.energie_active_kwh || 0), 0);
            const averageRate = records.reduce((sum, r) => sum + parseFloat(r.taux_consommation_kwh_m3 || 0), 0) / records.length;

            setStats({
                totalAmount,
                totalActive,
                averageRate: averageRate.toFixed(3),
                count: records.length
            });
        } else {
            setStats({ totalAmount: 0, totalActive: 0, averageRate: 0, count: 0 });
        }
    }, [records]);

    const handleSearch = (e) => {
        setFilters(prev => ({ ...prev, search: e.target.value }));
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (formData) => {
        try {
            await uniteApi.storeEnergieSr(formData);
            setIsPanelOpen(false);
            fetchData(filters);
        } catch (err) {
            console.error('Save error:', err);
            alert("Erreur lors de l'enregistrement");
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'draft': return 'bg-slate-100 text-slate-600 border-slate-200';
            case 'submitted': return 'bg-blue-50 text-blue-600 border-blue-200';
            case 'validated': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
            case 'signed': return 'bg-purple-50 text-purple-600 border-purple-200';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    const months = [
        { value: 'all', label: 'Tous les mois' },
        { value: 1, label: 'Janvier' }, { value: 2, label: 'Février' }, { value: 3, label: 'Mars' },
        { value: 4, label: 'Avril' }, { value: 5, label: 'Mai' }, { value: 6, label: 'Juin' },
        { value: 7, label: 'Juillet' }, { value: 8, label: 'Août' }, { value: 9, label: 'Septembre' },
        { value: 10, label: 'Octobre' }, { value: 11, label: 'Novembre' }, { value: 12, label: 'Décembre' }
    ];

    return (
        <div className="p-8 space-y-8 bg-slate-50/50 min-h-screen pb-20">
            {/* Header section with Stats */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2.5 bg-blue-600 rounded-xl shadow-lg shadow-blue-200">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Énergie Électrique SR</h1>
                    </div>
                    <p className="text-slate-500 font-medium ml-12">Consommation mensuelle des Stations de Relevage</p>
                </div>

                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-600 font-bold hover:bg-slate-50 transition-all active:scale-95 shadow-sm">
                        <Download className="w-5 h-5" />
                        Exporter
                    </button>
                    <button
                        onClick={() => setIsPanelOpen(true)}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 transition-all active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        Nouvelle Saisie
                    </button>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-110 transition-transform">
                        <CreditCard className="w-24 h-24" />
                    </div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            <CreditCard className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Montant Total</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-2xl font-black text-slate-900">{stats.totalAmount.toLocaleString()}</h3>
                        <span className="text-slate-400 font-bold uppercase text-xs tracking-tighter">DA</span>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-110 transition-transform">
                        <Zap className="w-24 h-24" />
                    </div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl group-hover:bg-amber-600 group-hover:text-white transition-colors">
                            <Zap className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Énergie Active</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-2xl font-black text-slate-900">{stats.totalActive.toLocaleString()}</h3>
                        <span className="text-slate-400 font-bold uppercase text-xs tracking-tighter">KWh</span>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-110 transition-transform">
                        <Activity className="w-24 h-24" />
                    </div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                            <Activity className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Taux Moyen</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-2xl font-black text-slate-900">{stats.averageRate}</h3>
                        <span className="text-slate-400 font-bold uppercase text-xs tracking-tighter">KWh/m³</span>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-110 transition-transform">
                        <LayoutDashboard className="w-24 h-24" />
                    </div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                            <LayoutDashboard className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Stations</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-2xl font-black text-slate-900">{stats.count}</h3>
                        <span className="text-slate-400 font-bold uppercase text-xs tracking-tighter">Unités</span>
                    </div>
                </div>
            </div>

            {/* Filters Section */}
            <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100">
                <div className="flex flex-col lg:flex-row gap-4 items-center">
                    <div className="relative flex-1 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group- focus-within:text-blue-500 transition-colors w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Rechercher une station..."
                            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500 transition-all outline-none font-medium"
                            value={filters.search}
                            onChange={handleSearch}
                        />
                    </div>
                    <div className="flex gap-4 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0">
                        <select
                            name="month"
                            className="px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500 transition-all outline-none font-bold text-slate-700 min-w-[160px]"
                            value={filters.month}
                            onChange={handleFilterChange}
                        >
                            {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                        </select>
                        <select
                            name="year"
                            className="px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500 transition-all outline-none font-bold text-slate-700"
                            value={filters.year}
                            onChange={handleFilterChange}
                        >
                            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                        <select
                            name="status"
                            className="px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500 transition-all outline-none font-bold text-slate-700"
                            value={filters.status}
                            onChange={handleFilterChange}
                        >
                            <option value="all">Tous les statuts</option>
                            <option value="draft">Brouillon</option>
                            <option value="submitted">Soumis</option>
                            <option value="validated">Validé</option>
                            <option value="signed">Signé</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Main Content Table */}
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden relative">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/80 border-b border-slate-100">
                                <th className="px-8 py-6 text-sm font-black text-slate-500 uppercase tracking-widest">Station de Relevage</th>
                                <th className="px-6 py-6 text-sm font-black text-slate-500 uppercase tracking-widest">PMD / PMA</th>
                                <th className="px-6 py-6 text-sm font-black text-slate-500 uppercase tracking-widest text-center">Énergie (KWh)</th>
                                <th className="px-6 py-6 text-sm font-black text-slate-500 uppercase tracking-widest text-center">Taux (KWh/m³)</th>
                                <th className="px-6 py-6 text-sm font-black text-slate-500 uppercase tracking-widest text-center">Facture (DA)</th>
                                <th className="px-6 py-6 text-sm font-black text-slate-500 uppercase tracking-widest text-center">Statut</th>
                                <th className="px-8 py-6 text-sm font-black text-slate-500 uppercase tracking-widest text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {error ? (
                                <tr>
                                    <td colSpan="7" className="px-8 py-20 text-center">
                                        <div className="bg-red-50 text-red-600 p-4 rounded-2xl font-bold inline-block">
                                            {error}
                                            <button
                                                onClick={() => { clearError(); fetchData(filters); }}
                                                className="ml-4 underline hover:no-underline"
                                            >
                                                Réessayer
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ) : loading ? (
                                <tr>
                                    <td colSpan="7" className="px-8 py-20 text-center">
                                        <Loader2 className="w-10 h-10 animate-spin text-blue-500 mx-auto" />
                                        <p className="mt-4 text-slate-400 font-bold">Chargement des données...</p>
                                    </td>
                                </tr>
                            ) : records.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-8 py-20 text-center">
                                        <div className="p-10 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-100 inline-block">
                                            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                                            <p className="text-slate-500 font-bold">Aucun enregistrement trouvé</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                records.map((record) => (
                                    <tr key={record.id} className="hover:bg-blue-50/30 transition-all group cursor-pointer" onClick={() => setSelectedRecord(record)}>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center font-black text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                                                    {record.station_relevage_name?.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-900">{record.station_relevage_name}</p>
                                                    <p className="text-xs font-bold text-slate-400">ID: SR-{record.id.toString().padStart(4, '0')}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="space-y-1">
                                                <p className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">PMD: {record.pmd_kw}</p>
                                                <p className="text-xs font-bold text-slate-400">PMA: {record.pma_kw}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 text-center">
                                            <div className="inline-flex flex-col items-center">
                                                <span className="font-black text-slate-900">{parseFloat(record.energie_active_kwh).toLocaleString()}</span>
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Réactive: {record.energie_reactive_kvarh}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 text-center">
                                            <span className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg font-black text-sm">
                                                {record.taux_consommation_kwh_m3}
                                            </span>
                                        </td>
                                        <td className="px-6 py-6 text-center">
                                            <span className="font-black text-slate-900">{parseFloat(record.montant_facture_da).toLocaleString()}</span>
                                            <span className="ml-1 text-[10px] font-bold text-slate-400">DA</span>
                                        </td>
                                        <td className="px-6 py-6 text-center">
                                            <span className={`px-4 py-1.5 rounded-full text-xs font-black border uppercase tracking-wider ${getStatusColor(record.status)}`}>
                                                {record.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <button className="p-2 bg-slate-100 text-slate-400 rounded-xl hover:bg-blue-600 hover:text-white transition-all active:scale-90 shadow-sm">
                                                <ChevronRight className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Side Panel for New Entry */}
            {isPanelOpen && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsPanelOpen(false)} />
                    <div className="relative w-full max-w-2xl bg-white shadow-2xl animate-in slide-in-from-right duration-500 overflow-y-auto">
                        <div className="p-8">
                            <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200">
                                        <Zap className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Nouvelle Saisie SR</h2>
                                        <p className="text-slate-400 font-bold text-sm">Remplissez les informations de consommation</p>
                                    </div>
                                </div>
                                <button onClick={() => setIsPanelOpen(false)} className="p-3 bg-slate-100 text-slate-400 rounded-2xl hover:bg-red-50 hover:text-red-500 transition-all active:scale-95">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            <EnergieSrForm onSubmit={handleSubmit} onCancel={() => setIsPanelOpen(false)} />
                        </div>
                    </div>
                </div>
            )}

            {/* Detail Panel */}
            {selectedRecord && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelectedRecord(null)} />
                    <div className="relative w-full max-w-md bg-white shadow-2xl p-8 overflow-y-auto">
                        <div className="flex justify-between items-center mb-10 pb-4 border-b">
                            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Détails Enregistrement</h2>
                            <button onClick={() => setSelectedRecord(null)} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-600">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="space-y-8">
                            <div className="p-6 bg-slate-50 rounded-3xl space-y-4">
                                <div className="flex justify-between items-center pb-4 border-b border-slate-200/60">
                                    <span className="text-slate-500 font-bold uppercase text-xs tracking-widest">Station</span>
                                    <span className="font-black text-slate-900">{selectedRecord.station_relevage_name}</span>
                                </div>
                                <div className="flex justify-between items-center pb-4 border-b border-slate-200/60">
                                    <span className="text-slate-500 font-bold uppercase text-xs tracking-widest">Période</span>
                                    <span className="font-black text-slate-900">{months.find(m => m.value == selectedRecord.month)?.label} {selectedRecord.year}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-500 font-bold uppercase text-xs tracking-widest">Statut</span>
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusColor(selectedRecord.status)}`}>
                                        {selectedRecord.status}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] px-2">Analyse Technique</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white border border-slate-100 p-5 rounded-[2rem] shadow-sm">
                                        <p className="text-slate-400 font-bold text-[10px] uppercase mb-1">Energie Active</p>
                                        <p className="font-black text-slate-900 text-lg">{selectedRecord.energie_active_kwh}</p>
                                        <span className="text-[10px] font-bold text-slate-300 tracking-tighter">KWh</span>
                                    </div>
                                    <div className="bg-white border border-slate-100 p-5 rounded-[2rem] shadow-sm">
                                        <p className="text-slate-400 font-bold text-[10px] uppercase mb-1">Energie Réactive</p>
                                        <p className="font-black text-slate-900 text-lg">{selectedRecord.energie_reactive_kvarh}</p>
                                        <span className="text-[10px] font-bold text-slate-300 tracking-tighter">Kvarh</span>
                                    </div>
                                    <div className="bg-white border border-slate-100 p-5 rounded-[2rem] shadow-sm">
                                        <p className="text-slate-400 font-bold text-[10px] uppercase mb-1">Rapport Q/P</p>
                                        <p className="font-black text-slate-900 text-lg">{selectedRecord.rapport_q_p}</p>
                                    </div>
                                    <div className="bg-white border border-slate-100 p-5 rounded-[2rem] shadow-sm">
                                        <p className="text-slate-400 font-bold text-[10px] uppercase mb-1">Taux Conso</p>
                                        <p className="font-black text-slate-900 text-lg">{selectedRecord.taux_consommation_kwh_m3}</p>
                                        <span className="text-[10px] font-bold text-slate-300 tracking-tighter">KWh/m³</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MaintenanceEnergieSr;
