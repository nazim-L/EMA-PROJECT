import React, { useState, useEffect } from 'react';
import useU2Api from '../../hooks/useU2Api';
import uniteApi from '../../services/unite.api';
import {
    Zap,
    Plus,
    Filter,
    Search,
    ChevronRight,
    TrendingUp,
    DollarSign,
    Activity,
    Loader2
} from 'lucide-react';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import EnergieStepForm from '../../components/forms/EnergieStepForm';

const emptyRecord = {
    station_epuration_name: '',
    pmd_kw: '',
    energie_active_kwh: '',
    energie_reactive_kvarh: '',
    pma_kw: '',
    rapport_q_p: '',
    montant_facture_da: '',
    taux_consommation_kwh_m3: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    status: 'draft',
};

const MaintenanceEnergie = () => {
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
    } = useU2Api('U2EnergieStep');

    const [stats, setStats] = useState({
        totalAmount: 0,
        avgConsumption: 0,
        totalActive: 0,
        totalCount: 0
    });

    const [selectedRecord, setSelectedRecord] = useState(null);
    const [isNewRecord, setIsNewRecord] = useState(false);

    useEffect(() => {
        fetchData(filters);
    }, [filters, fetchData]);

    useEffect(() => {
        if (records) {
            calculateStats(records);
        }
    }, [records]);

    const calculateStats = (data) => {
        const totalAmount = data.reduce((sum, r) => sum + parseFloat(r.montant_facture_da || 0), 0);
        const totalActive = data.reduce((sum, r) => sum + parseFloat(r.energie_active_kwh || 0), 0);
        const avgConsumption = data.length > 0
            ? data.reduce((sum, r) => sum + parseFloat(r.taux_consommation_kwh_m3 || 0), 0) / data.length
            : 0;

        setStats({
            totalAmount,
            totalActive,
            avgConsumption,
            totalCount: data.length
        });
    };

    const handleAdd = () => {
        setIsNewRecord(true);
        setSelectedRecord({ ...emptyRecord });
    };

    const handleSubmit = async (formData) => {
        try {
            await uniteApi.storeEnergieStep(formData);
            handleClosePanel();
            fetchData(filters);
        } catch (err) {
            console.error('Save error:', err);
            alert("Erreur lors de l'enregistrement");
        }
    };

    const handleClosePanel = () => {
        setSelectedRecord(null);
        setIsNewRecord(false);
    };

    const months = [
        { value: 'all', label: 'Tous les mois' },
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

    const getStatusColor = (status) => {
        switch (status) {
            case 'draft': return 'bg-slate-100 text-slate-600 border-slate-200';
            case 'submitted': return 'bg-blue-100 text-blue-600 border-blue-200';
            case 'validated': return 'bg-emerald-100 text-emerald-600 border-emerald-200';
            case 'signed': return 'bg-purple-100 text-purple-600 border-purple-200';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'draft': return 'Brouillon';
            case 'submitted': return 'En attente';
            case 'validated': return 'Validé';
            case 'signed': return 'Signé';
            default: return status;
        }
    };

    return (
        <div className="min-h-screen bg-slate-50/50 p-6 lg:p-10 relative">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div className="animate-in fade-in slide-in-from-left duration-700">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-600 rounded-xl shadow-lg shadow-blue-200">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-3xl font-black text-slate-800 tracking-tight">
                            Consommation Énergie STEP
                        </h1>
                    </div>
                    <p className="text-slate-500 font-medium ml-12">
                        Suivi mensuel de la consommation électrique des stations d'épuration
                    </p>
                </div>

                <button
                    onClick={handleAdd}
                    className="flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold shadow-xl shadow-slate-200 transition-all hover:-translate-y-1 active:translate-y-0 group"
                >
                    <Plus className="w-5 h-5 transition-transform group-hover:rotate-90 duration-300" />
                    Nouvelle Saisie
                </button>
            </div>

            {/* Stats Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-start justify-between">
                    <div>
                        <p className="text-slate-500 text-sm font-bold mb-1 uppercase tracking-wider">Montant Total</p>
                        <h3 className="text-2xl font-black text-slate-800">{stats.totalAmount.toLocaleString()} DA</h3>
                        <p className="text-emerald-500 text-xs font-bold mt-2 flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            Facturation mensuelle
                        </p>
                    </div>
                    <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
                        <DollarSign className="w-6 h-6" />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-start justify-between">
                    <div>
                        <p className="text-slate-500 text-sm font-bold mb-1 uppercase tracking-wider">Énergie Active</p>
                        <h3 className="text-2xl font-black text-slate-800">{stats.totalActive.toLocaleString()} KWh</h3>
                        <p className="text-blue-500 text-xs font-bold mt-2 flex items-center gap-1">
                            <Activity className="w-3 h-3" />
                            Consommation cumulée
                        </p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
                        <Zap className="w-6 h-6" />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-start justify-between">
                    <div>
                        <p className="text-slate-500 text-sm font-bold mb-1 uppercase tracking-wider">Taux Moyen</p>
                        <h3 className="text-2xl font-black text-slate-800">{stats.avgConsumption.toFixed(3)} KWh/m³</h3>
                        <p className="text-amber-500 text-xs font-bold mt-2 flex items-center gap-1">
                            <Activity className="w-3 h-3" />
                            Efficacité énergétique
                        </p>
                    </div>
                    <div className="p-3 bg-amber-50 rounded-2xl text-amber-600">
                        <TrendingUp className="w-6 h-6" />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-start justify-between">
                    <div>
                        <p className="text-slate-500 text-sm font-bold mb-1 uppercase tracking-wider">Stations Suivies</p>
                        <h3 className="text-2xl font-black text-slate-800">{stats.totalCount}</h3>
                        <p className="text-slate-400 text-xs font-bold mt-2">Ce mois-ci</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-2xl text-slate-600">
                        <Filter className="w-6 h-6" />
                    </div>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-8 flex flex-col lg:flex-row items-center gap-4">
                <div className="flex items-center gap-4 w-full lg:w-auto">
                    <div className="relative flex-1 lg:w-64">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Rechercher une station..."
                            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 border-none text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                            value={filters.search}
                            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                        />
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto lg:ml-auto">
                    <select
                        className="px-4 py-3 rounded-2xl bg-slate-50 border-none text-sm font-bold text-slate-700 outline-none"
                        value={filters.month}
                        onChange={(e) => setFilters({ ...filters, month: e.target.value })}
                    >
                        {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                    </select>

                    <input
                        type="number"
                        className="w-24 px-4 py-3 rounded-2xl bg-slate-50 border-none text-sm font-bold text-slate-700 outline-none"
                        value={filters.year}
                        onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                    />

                    <select
                        className="px-4 py-3 rounded-2xl bg-slate-50 border-none text-sm font-bold text-slate-700 outline-none"
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    >
                        <option value="all">Tous les statuts</option>
                        <option value="draft">Brouillon</option>
                        <option value="submitted">Envoyé</option>
                        <option value="validated">Validé</option>
                        <option value="signed">Signé</option>
                    </select>
                </div>
            </div>

            {/* Data Table */}
            <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Station d'épuration</th>
                                <th className="px-6 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">PMD (KW)</th>
                                <th className="px-6 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Active (KWh)</th>
                                <th className="px-6 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Réactive (Kvarh)</th>
                                <th className="px-6 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Montant (DA)</th>
                                <th className="px-6 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Statut</th>
                                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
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
                                    </td>
                                </tr>
                            ) : records.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-8 py-32 text-center text-slate-400 font-bold">
                                        Aucun enregistrement trouvé
                                    </td>
                                </tr>
                            ) : (
                                records.map((record) => (
                                    <tr
                                        key={record.id}
                                        className="hover:bg-slate-50 transition-colors cursor-pointer"
                                        onClick={() => { setSelectedRecord(record); setIsNewRecord(false); }}
                                    >
                                        <td className="px-8 py-6">
                                            <p className="font-black text-slate-800">{record.station_epuration_name}</p>
                                        </td>
                                        <td className="px-6 py-6 text-center font-bold">{record.pmd_kw}</td>
                                        <td className="px-6 py-6 text-center">
                                            <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-lg font-bold">
                                                {parseFloat(record.energie_active_kwh).toLocaleString()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-6 text-center font-bold">{record.energie_reactive_kvarh}</td>
                                        <td className="px-6 py-6 text-center font-black">
                                            {parseFloat(record.montant_facture_da).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-6 text-center">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusColor(record.status)}`}>
                                                {getStatusLabel(record.status)}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <ChevronRight className="w-5 h-5 text-slate-300 ml-auto" />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Side Panel */}
            {selectedRecord && (
                <>
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[110]" onClick={handleClosePanel} />
                    <div className="fixed inset-y-0 right-0 w-full max-w-[650px] bg-white z-[120] shadow-2xl border-l-8 border-blue-600 animate-in slide-in-from-right duration-500 flex flex-col">
                        <RecordDetailPanel
                            record={selectedRecord}
                            onClose={handleClosePanel}
                            onStatusChange={() => fetchData(filters)}
                            model="U2EnergieStep"
                            isLocked={selectedRecord.status === 'signed' || selectedRecord.status === 'validated'}
                        >
                            {isNewRecord ? (
                                <div className="p-8">
                                    <EnergieStepForm onSubmit={handleSubmit} onCancel={handleClosePanel} />
                                </div>
                            ) : (
                                <div className="p-8 space-y-8">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-6 bg-slate-50 rounded-3xl">
                                            <p className="text-slate-400 text-xs font-bold uppercase mb-2">Montant Facture</p>
                                            <p className="text-2xl font-black text-slate-800">{parseFloat(selectedRecord.montant_facture_da).toLocaleString()} DA</p>
                                        </div>
                                        <div className="p-6 bg-blue-50 rounded-3xl">
                                            <p className="text-blue-400 text-xs font-bold uppercase mb-2">Énergie Active</p>
                                            <p className="text-2xl font-black text-blue-800">{parseFloat(selectedRecord.energie_active_kwh).toLocaleString()} KWh</p>
                                        </div>
                                    </div>

                                    {selectedRecord.status === 'draft' && (
                                        <button
                                            onClick={() => updateStatus(selectedRecord.id, 'submitted').then(handleClosePanel)}
                                            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black shadow-xl"
                                        >
                                            Soumettre pour Validation
                                        </button>
                                    )}
                                </div>
                            )}
                        </RecordDetailPanel>
                    </div>
                </>
            )}
        </div>
    );
};

export default MaintenanceEnergie;
