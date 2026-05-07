import React, { useState, useEffect, useMemo } from 'react';
import {
    ShieldCheck, Save, Download, FileSpreadsheet, FileText,
    Filter, CheckCircle2, MapPin, ChevronDown, CheckSquare,
    BarChart3, Activity, PieChart, AlertTriangle, Trash2, Info
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useU2Api } from '../../hooks/useU2Api';
import { useUnite } from '../../context/UniteContext';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import FormField from '../../components/forms/FormField';
import ModuleFilters from '../../components/dashboard/ModuleFilters';

/**
 * Advanced Weekly Consolidation Interface (Preventive/Curative)
 */
const CollecteWeekly = ({ type = 'preventive' }) => {
    const model = type === 'preventive' ? 'U2WeeklyPreventive' : 'U2WeeklyCurative';
    const accentColor = type === 'preventive' ? 'indigo' : 'rose';

    const { filters, updateFilters, isRecordLocked, canModifyRecord } = useUnite();
    const { data, loading, error, fetchData, clearData } = useU2Api(model);

    const hasLocationFilter = Boolean(
        filters.centre_id && filters.centre_id !== 'all'
        && filters.commune && filters.commune !== 'all'
    );

    const weeklyFetchParams = useMemo(() => ({
        centre_id: filters.centre_id,
        commune: filters.commune,
        status: filters.status,
        search: filters.search || '',
        weekly_location_only: true,
    }), [filters.centre_id, filters.commune, filters.status, filters.search]);

    // States
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [selectedRows, setSelectedRows] = useState([]);
    const [showMap, setShowMap] = useState(false);
    const [isExporting, setIsExporting] = useState(null);

    useEffect(() => {
        if (!hasLocationFilter) {
            clearData();
            return;
        }
        fetchData(weeklyFetchParams);
    }, [hasLocationFilter, weeklyFetchParams, fetchData, clearData, model]);

    const [searchTerm, setSearchTerm] = useState('');

    const filteredData = useMemo(() => {
        if (!hasLocationFilter || !data) return [];
        if (!searchTerm) return data;
        const lowSearch = searchTerm.toLowerCase();
        return data.filter(r =>
            (r.centre_name?.toLowerCase().includes(lowSearch)) ||
            (r.commune_name?.toLowerCase().includes(lowSearch)) ||
            (r.wilaya_name?.toLowerCase().includes(lowSearch)) ||
            (r.wilaya_code?.toString().includes(lowSearch))
        );
    }, [data, searchTerm, hasLocationFilter]);

    // KPI Calculations
    const kpis = useMemo(() => {
        if (!filteredData || filteredData.length === 0) return null;
        const totalWeeks = filteredData.length;
        const totalCure = filteredData.reduce((acc, r) => acc + parseFloat(r.lineaire_cure_ml || 0), 0).toFixed(0);
        const totalDechets = filteredData.reduce((acc, r) => acc + parseFloat(r.dechets_evacues_m3 || 0), 0).toFixed(1);
        const signedCount = filteredData.filter(r => r.status === 'signed').length;

        return {
            totalWeeks,
            totalCure,
            totalDechets,
            signedProgress: (signedCount / filteredData.length * 100).toFixed(0)
        };
    }, [filteredData]);

    const handleBulkSign = async () => {
        if (window.confirm(`Voulez-vous signer ${selectedRows.length} rapports hebdomadaires ?`)) {
            alert(`✅ ${selectedRows.length} rapports signés`);
            setSelectedRows([]);
            fetchData(weeklyFetchParams);
        }
    };

    const handleExport = (type) => {
        setIsExporting(type);
        setTimeout(() => {
            alert(`✅ Rapport hebdomadaire exporté en ${type.toUpperCase()}`);
            setIsExporting(null);
        }, 1500);
    };

    const rowClassName = (row) => {
        if (parseFloat(row.realisation) < 50) return `bg-rose-50/40 border-l-4 border-rose-500`;
        if (parseFloat(row.realisation) < 75) return `bg-amber-50/40 border-l-4 border-amber-500`;
        return '';
    };

    const groups = useMemo(() => {
        if (type === 'preventive') {
            return [
                { label: 'Identification', colspan: 5, className: 'bg-slate-100 text-slate-700 font-bold' },
                { label: 'Curage', colspan: 4, className: 'bg-blue-50 text-blue-800 font-bold' },
                { label: 'Production', colspan: 2, className: 'bg-emerald-50 text-emerald-800 font-bold' },
                { label: 'Ressources', colspan: 2, className: 'bg-amber-50 text-amber-800 font-bold' },
                { label: 'Contrôle', colspan: 1, className: 'bg-slate-100 text-slate-600' }
            ];
        } else {
            return [
                { label: 'Identification', colspan: 5, className: 'bg-slate-100 text-slate-700 font-bold' },
                { label: 'Incidents', colspan: 2, className: 'bg-rose-50 text-rose-800 font-bold' },
                { label: 'Résultats', colspan: 2, className: 'bg-emerald-50 text-emerald-800 font-bold' },
                { label: 'Ressources', colspan: 2, className: 'bg-amber-50 text-amber-800 font-bold' },
                { label: 'Contrôle', colspan: 1, className: 'bg-slate-100 text-slate-600' }
            ];
        }
    }, [type]);

    const columns = useMemo(() => {
        const base = [
            { key: 'wilaya_code', label: "Code Wilaya", className: 'font-bold text-center' },
            { key: 'wilaya_name', label: "Wilaya", className: 'font-black' },
            { key: 'nb_communes', label: "Nb Communes", className: 'text-center' },
            { key: 'year', label: 'Année', className: 'text-center font-bold text-slate-700' },
            { key: 'week_number', label: 'Sem.', className: 'text-center font-bold text-slate-600' },
        ];

        if (type === 'preventive') {
            return [
                ...base,
                { key: 'lineaire_cure_ml', label: "Linéaire curé (ml)", className: 'text-right font-bold text-blue-600' },
                { key: 'nb_regards_cures', label: "Regards curés", className: 'text-center font-bold' },
                { key: 'nb_avaloirs_cures', label: "Avaloirs curés", className: 'text-center font-bold' },
                { key: 'caniveaux_cures_ml', label: "Caniveaux (ml)", className: 'text-right' },
                { key: 'dechets_evacues_m3', label: "Déchets (m3)", className: 'text-right font-black text-rose-600' },
                { key: 'epuisement_eaux_m3', label: "Epuisement (m3)", className: 'text-right font-black text-emerald-600' },
                { key: 'nb_agents', label: "Humains", className: 'text-center' },
                {
                    key: 'moyens_materiels',
                    label: "Matériels",
                    render: (v) => Array.isArray(v) ? v.length : (typeof v === 'string' && v.startsWith('[') ? JSON.parse(v).length : '0'),
                    className: 'text-center'
                },
                {
                    key: 'status',
                    label: 'Statut',
                    render: (v) => <StatusBadge status={v} />,
                    className: 'sticky right-0 bg-white/95 shadow-[-5px_0_10px_-5px_rgba(0,0,0,0.1)]'
                },
            ];
        } else {
            return [
                ...base,
                { key: 'nature_incident', label: "Nature incident", className: 'italic text-slate-600 max-w-[150px] truncate' },
                { key: 'mesures_prises', label: "Mesures prises", className: 'text-xs max-w-[150px] truncate' },
                { key: 'dechets_evacues_m3', label: "Déchets (m3)", className: 'text-right font-black text-rose-600' },
                { key: 'epuisement_eaux_m3', label: "Epuisement (m3)", className: 'text-right font-black text-emerald-600' },
                { key: 'nb_agents', label: "Humains", className: 'text-center' },
                {
                    key: 'moyens_materiels',
                    label: "Matériels",
                    render: (v) => Array.isArray(v) ? v.length : (typeof v === 'string' && v.startsWith('[') ? JSON.parse(v).length : '0'),
                    className: 'text-center'
                },
                {
                    key: 'status',
                    label: 'Statut',
                    render: (v) => <StatusBadge status={v} />,
                    className: 'sticky right-0 bg-white/95 shadow-[-5px_0_10px_-5px_rgba(0,0,0,0.1)]'
                },
            ];
        }
    }, [type, accentColor]);

    return (
        <div className="min-h-screen bg-slate-50 pb-10">
            <header className="bg-white p-8 border-b border-slate-200">
                <div className="max-w-[1600px] mx-auto space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-5">
                            <div className={`p-4 rounded-3xl shadow-lg ring-4 ring-${accentColor}-50 animate-in zoom-in bg-${accentColor}-500`}>
                                <ShieldCheck className="text-white w-8 h-8" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                                    Hebdomadaire <span className={`text-${accentColor}-500`}>
                                        {type === 'preventive' ? 'Préventif' : 'Curatif'}
                                    </span>
                                </h1>
                                <p className="text-slate-500 font-medium">Validation technique des consolidations hebdomadaires</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button onClick={() => handleExport('excel')} className={`flex items-center gap-2 px-5 py-2.5 bg-${accentColor}-50 text-${accentColor}-700 rounded-xl font-bold hover:bg-${accentColor}-100 transition-all`}>
                                <FileSpreadsheet size={18} /> Excel
                            </button>
                            <button onClick={() => handleExport('pdf')} className="flex items-center gap-2 px-5 py-2.5 bg-rose-50 text-rose-700 rounded-xl font-bold hover:bg-rose-100 transition-all">
                                <FileText size={18} /> PDF
                            </button>
                        </div>
                    </div>

                    {hasLocationFilter && (
                    <div className="grid grid-cols-4 gap-6">
                        <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all">
                            <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-2">Total Centres/Semaines</p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-slate-900">{kpis?.totalWeeks || 0}</h3>
                                <div className={`p-2 bg-${accentColor}-50 text-${accentColor}-600 rounded-xl`}><BarChart3 size={24} /></div>
                            </div>
                        </div>
                        <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all">
                            <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-2">Linéaire Curé Total</p>
                            <div className="flex items-end justify-between">
                                <h3 className={`text-3xl font-black text-${accentColor}-600`}>{kpis?.totalCure || 0} <span className="text-xs">ml</span></h3>
                                <div className={`p-2 bg-${accentColor}-50 text-${accentColor}-600 rounded-xl`}><Activity size={24} /></div>
                            </div>
                        </div>
                        <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all">
                            <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-2">Déchets Evacués</p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-rose-500">{kpis?.totalDechets || 0} <span className="text-xs">m3</span></h3>
                                <div className="p-2 bg-rose-50 text-rose-500 rounded-xl"><Trash2 size={24} /></div>
                            </div>
                        </div>
                        <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all">
                            <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-2">Statut Signature</p>
                            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mb-2">
                                <div className={`bg-${accentColor}-500 h-full transition-all duration-1000`} style={{ width: `${kpis?.signedProgress || 0}%` }} />
                            </div>
                            <span className="font-black text-slate-800 text-sm">{kpis?.signedProgress || 0}% validés</span>
                        </div>
                    </div>
                    )}
                </div>
            </header>

            <div className="p-8 max-w-[1600px] mx-auto space-y-6">
                <ModuleFilters
                    filters={filters}
                    onFilterChange={updateFilters}
                    onSearch={setSearchTerm}
                    searchValue={searchTerm}
                    showCentre={true}
                    showCommune={true}
                    totalCount={hasLocationFilter ? filteredData.length : 0}
                    type="weekly"
                    hideWeeklyPeriodSelectors
                />

                {!hasLocationFilter && (
                    <div className="flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50/80 p-5 text-amber-950">
                        <Info className="w-6 h-6 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="font-black text-sm">Sélectionnez un centre et une commune</p>
                            <p className="text-sm font-medium text-amber-900/90 mt-1">
                                Choisissez un centre et une commune pour afficher les rapports hebdomadaires consolidés envoyés depuis ce centre pour cette commune.
                            </p>
                            <p className="text-sm font-medium text-amber-900/80 mt-2" dir="rtl">
                                اختر المركز والبلدية لعرض التقارير الأسبوعية المرسلة من ذلك المركز لهذه البلدية.
                            </p>
                        </div>
                    </div>
                )}

                {error && hasLocationFilter && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800 font-semibold text-sm">
                        {error}
                    </div>
                )}

                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between backdrop-blur-md bg-white/90 mb-6 font-bold">
                    <div className="flex items-center gap-4">
                        <span className="text-slate-500 text-xs uppercase tracking-widest">
                            {hasLocationFilter ? `${filteredData.length} rapport${filteredData.length !== 1 ? 's' : ''} trouvé${filteredData.length !== 1 ? 's' : ''}` : '—'}
                        </span>
                    </div>

                    {selectedRows.length > 0 && (
                        <div className="flex items-center gap-4 animate-in slide-in-from-right">
                            <span className="text-sm font-black text-slate-700">{selectedRows.length} rapports</span>
                            <button
                                onClick={handleBulkSign}
                                className={`flex items-center gap-2 px-6 py-2.5 bg-${accentColor}-600 text-white rounded-xl font-black hover:bg-${accentColor}-700 transition-all shadow-xl shadow-${accentColor}-200`}
                            >
                                <CheckSquare size={18} />
                                Tout valider
                            </button>
                        </div>
                    )}
                </div>

                {hasLocationFilter && !loading && filteredData.length === 0 && !error && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                        <p className="font-black text-slate-800 text-lg">Aucune donnée envoyée</p>
                        <p className="text-slate-600 font-medium mt-2 max-w-lg mx-auto">
                            Aucune information hebdomadaire consolidée n’a été reçue pour ce centre et cette commune.
                        </p>
                        <p className="text-slate-600 font-medium mt-3 max-w-lg mx-auto" dir="rtl">
                            لم يتم إرسال المعلومات من هذا المركز لهذه البلدية.
                        </p>
                    </div>
                )}

                {hasLocationFilter && !loading ? (
                    filteredData.length > 0 ? (
                    <DataTable
                        data={filteredData}
                        columns={columns}
                        groups={groups}
                        selectable={true}
                        selectedRows={selectedRows}
                        onSelectionChange={setSelectedRows}
                        onSelectRow={setSelectedRecord}
                        selectedRowId={selectedRecord?.id}
                        pageSize={20}
                    />
                    ) : null
                ) : hasLocationFilter && loading ? (
                    <div className="animate-pulse space-y-4">
                        {[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-white border border-slate-200 rounded-3xl" />)}
                    </div>
                ) : null}
            </div>

            {showMap && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-12 bg-slate-900/60 backdrop-blur-md">
                    <div className="bg-white w-full max-w-5xl h-full max-h-[700px] rounded-[48px] overflow-hidden shadow-2xl relative">
                        <button onClick={() => setShowMap(false)} className="absolute top-8 right-8 z-[110] p-3 bg-white shadow-xl rounded-2xl"><ChevronDown size={24} /></button>
                        <MapContainer center={[36.75, 3.05]} zoom={10} className="h-full w-full">
                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        </MapContainer>
                    </div>
                </div>
            )}

            {selectedRecord && (
                <div className={`fixed inset-y-0 right-0 w-[500px] z-[120] bg-white shadow-2xl border-l border-t-8 border-t-${accentColor}-500 animate-in slide-in-from-right duration-500`}>
                    <RecordDetailPanel
                        record={selectedRecord}
                        onClose={() => setSelectedRecord(null)}
                        onStatusChange={(newStatus) => {
                            fetchData(weeklyFetchParams);
                            setSelectedRecord(prev => prev ? { ...prev, status: newStatus } : null);
                        }}
                        model={model}
                        isLocked={isRecordLocked(selectedRecord.status)}
                    >
                        <div className="p-8 space-y-8 overflow-y-auto h-full">
                            <div className="flex items-center justify-between">
                                <h2 className="text-3xl font-black text-slate-900">Bilan <span className={`text-${accentColor}-500`}>Hebdo</span></h2>
                                <StatusBadge status={selectedRecord.status} />
                            </div>

                            <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-100 space-y-4">
                                <div className="flex justify-between border-b pb-2"><span className="text-slate-400 font-bold">Curage Linéaire</span><span className={`font-black text-${accentColor}-600 underline text-xl`}>{selectedRecord.lineaire_cure_ml} ml</span></div>
                                <div className="flex justify-between border-b pb-2"><span className="text-slate-400 font-bold">Regards/Avaloirs</span><span className="font-black">{selectedRecord.nb_regards_cures} / {selectedRecord.nb_avaloirs_cures}</span></div>
                                <div className="flex justify-between"><span className="text-slate-400 font-bold">Déchets Dépotés</span><span className="font-black">{selectedRecord.dechets_evacues_m3} m3</span></div>
                            </div>

                            <div className="p-6 bg-slate-950 rounded-[32px] text-white">
                                <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-4">Évaluation de Performance</p>
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 bg-${accentColor}-500/20 text-${accentColor}-400 rounded-2xl`}><PieChart size={32} /></div>
                                    <p className="text-sm font-medium text-slate-300">Cette semaine présente un taux de réalisation {parseFloat(selectedRecord.realisation) > 80 ? 'excellent' : 'moyen'}.</p>
                                </div>
                            </div>

                        </div>
                    </RecordDetailPanel>
                </div>
            )}
        </div>
    );
};

export default CollecteWeekly;
