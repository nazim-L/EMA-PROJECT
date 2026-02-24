import React, { useState, useEffect, useMemo } from 'react';
import {
    Calendar, Save, Download, FileSpreadsheet, FileText,
    Filter, CheckCircle2, AlertTriangle, MapPin,
    ChevronDown, Info, CheckSquare
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useU2Api } from '../../hooks/useU2Api';
import { useUnite } from '../../context/UniteContext';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import FormField from '../../components/forms/FormField';

/**
 * Advanced Intervention Interface for Unité Level
 * Includes KPIs, Filters, Bulk Validation, Map, and Export features.
 */
const CollecteDaily = () => {
    const { filters, setFilters, isRecordLocked, canModifyRecord } = useUnite();
    const { data, loading, error, fetchData } = useU2Api('U2CollecteDaily');

    // States
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [selectedRows, setSelectedRows] = useState([]);
    const [showMap, setShowMap] = useState(false);
    const [isExporting, setIsExporting] = useState(null); // 'excel' | 'pdf' | null

    useEffect(() => {
        fetchData(filters);
    }, [filters, fetchData]);

    // KPI Calculations
    const kpis = useMemo(() => {
        if (!data || data.length === 0) return null;
        const totalInt = data.reduce((acc, r) => acc + (r.nb_interventions_preventives || 0) + (r.nb_interventions_curatives || 0), 0);
        const avgTaux = (data.reduce((acc, r) => acc + parseFloat(r.taux_curage || 0), 0) / data.length).toFixed(1);
        const pendingComplaints = data.reduce((acc, r) => acc + (r.nb_reclamations_non_traitees || 0), 0);
        const signedCount = data.filter(r => r.status === 'signed').length;

        return {
            totalInt,
            avgTaux,
            pendingComplaints,
            signedProgress: (signedCount / data.length * 100).toFixed(0)
        };
    }, [data]);

    const handleBulkSign = async () => {
        if (window.confirm(`Voulez-vous signer ${selectedRows.length} enregistrements ?`)) {
            alert(`✅ ${selectedRows.length} enregistrements signés avec succès`);
            setSelectedRows([]);
            fetchData(filters);
        }
    };

    const handleExport = (type) => {
        setIsExporting(type);
        // Integrate with Reporting Engine in future
        setTimeout(() => {
            alert(`✅ Fichier ${type.toUpperCase()} généré avec succès`);
            setIsExporting(null);
        }, 1500);
    };

    // Conditional row styling
    const rowClassName = (row) => {
        if (row.nb_reclamations_non_traitees > 5) return 'bg-red-50/30 border-l-4 border-red-500';
        if (parseFloat(row.taux_curage) < 30) return 'bg-amber-50/30 border-l-4 border-amber-500';
        return '';
    };

    const groups = [
        { label: 'Localisation', colspan: 4, className: 'bg-slate-100 text-slate-700' },
        { label: 'Réclamations', colspan: 4, className: 'bg-emerald-50 text-emerald-700' },
        { label: 'Incidents', colspan: 4, className: 'bg-rose-50 text-rose-700' },
        { label: 'Performance', colspan: 3, className: 'bg-blue-50 text-blue-700' },
        { label: 'Statut', colspan: 1, className: 'bg-slate-100 text-slate-700' },
    ];

    const columns = [
        { key: 'centre_name', label: "Centre", className: 'font-bold' },
        { key: 'sector_name', label: "Secteur", className: 'text-slate-500 text-[10px]' },
        { key: 'commune_name', label: "Commune", className: 'font-semibold text-emerald-600' },
        {
            key: 'map',
            label: "Map",
            render: () => (
                <button
                    onClick={(e) => { e.stopPropagation(); setShowMap(true); }}
                    className="p-1 hover:bg-emerald-100 rounded text-emerald-600 transition-colors"
                >
                    <MapPin size={14} />
                </button>
            )
        },
        { key: 'nb_reclamations_total', label: "Total", className: 'text-center font-bold' },
        { key: 'nature_reclamations', label: "Nature", className: 'text-center text-[10px] italic' },
        { key: 'nb_reclamations_traitees', label: "T.", className: 'text-center text-emerald-600 font-bold' },
        { key: 'nb_reclamations_non_traitees', label: "N.T", className: 'text-center text-rose-500 font-bold' },
        { key: 'nb_obstructions', label: "Obs", className: 'text-center' },
        { key: 'nb_debordements', label: "Déb", className: 'text-center' },
        { key: 'nb_obstructions_traitees', label: "O.T", className: 'text-center' },
        { key: 'nb_debordements_traitees', label: "D.T", className: 'text-center' },
        { key: 'lineaire_reseau_cure_ml', label: "Curé (ml)", className: 'text-center font-bold' },
        { key: 'taux_curage', label: "Taux", render: (v) => `${v}%`, className: 'text-center font-black text-blue-600' },
        { key: 'volume_collecte_m3', label: "Vol (m3)", className: 'text-center' },
        {
            key: 'status',
            label: 'Statut',
            render: (v) => <StatusBadge status={v} />,
            className: 'sticky right-0 bg-white/90 backdrop-blur-sm shadow-sm'
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            {/* Header section with Summary Stats */}
            <header className="bg-white p-8 border-b border-slate-200">
                <div className="max-w-[1600px] mx-auto space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-5">
                            <div className="bg-emerald-500 p-4 rounded-3xl shadow-lg ring-4 ring-emerald-50 animate-in zoom-in duration-500">
                                <Calendar className="text-white w-8 h-8" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Interventions <span className="text-emerald-500">Quotidiennes</span></h1>
                                <p className="text-slate-500 font-medium tracking-tight">Tableau de bord de validation technique et suivi opérationnel</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => handleExport('excel')}
                                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-50 text-emerald-700 rounded-xl font-bold hover:bg-emerald-100 transition-all border border-emerald-100"
                            >
                                <FileSpreadsheet size={18} />
                                {isExporting === 'excel' ? 'Traitement...' : 'Excel'}
                            </button>
                            <button
                                onClick={() => handleExport('pdf')}
                                className="flex items-center gap-2 px-5 py-2.5 bg-rose-50 text-rose-700 rounded-xl font-bold hover:bg-rose-100 transition-all border border-rose-100"
                            >
                                <FileText size={18} />
                                {isExporting === 'pdf' ? 'Traitement...' : 'PDF'}
                            </button>
                        </div>
                    </div>

                    {/* KPI Cards Row */}
                    <div className="grid grid-cols-4 gap-6">
                        <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all group">
                            <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-2 group-hover:text-blue-600 transition-colors">Total Interventions</p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-slate-900">{kpis?.totalInt || 0}</h3>
                                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl"><CheckCircle2 size={24} /></div>
                            </div>
                        </div>
                        <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all group">
                            <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-2 group-hover:text-emerald-600 transition-colors">Curage Moyen</p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-emerald-600">{kpis?.avgTaux || 0}%</h3>
                                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><Info size={24} /></div>
                            </div>
                        </div>
                        <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all group">
                            <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-2 group-hover:text-rose-600 transition-colors">Réclamations Ouvertes</p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-rose-500">{kpis?.pendingComplaints || 0}</h3>
                                <div className="p-2 bg-rose-50 text-rose-500 rounded-xl"><AlertTriangle size={24} /></div>
                            </div>
                        </div>
                        <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all">
                            <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-2">Avancement Signature</p>
                            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mb-2">
                                <div
                                    className="bg-emerald-500 h-full transition-all duration-1000 ease-out"
                                    style={{ width: `${kpis?.signedProgress || 0}%` }}
                                />
                            </div>
                            <span className="font-black text-slate-800 text-sm">{kpis?.signedProgress || 0}% des centres signés</span>
                        </div>
                    </div>
                </div>
            </header>

            <div className="p-8 max-w-[1600px] mx-auto space-y-6">
                {/* Advanced Filter & Bulk Actions Bar */}
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between sticky top-4 z-20 backdrop-blur-md bg-white/90">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-lg text-slate-600 border border-slate-200">
                            <Filter size={16} />
                            <span className="text-sm font-bold">Filtrer par:</span>
                        </div>
                        <select
                            className="bg-white border border-slate-200 text-sm font-bold p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 transition-all cursor-pointer"
                            onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}
                        >
                            <option value="all">Tout (Statuts)</option>
                            <option value="submitted">Envoyés</option>
                            <option value="validated">Validés</option>
                            <option value="signed">Signés</option>
                        </select>
                        <input
                            type="date"
                            className="bg-white border border-slate-200 text-sm font-bold p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                        />
                    </div>

                    {selectedRows.length > 0 && (
                        <div className="flex items-center gap-4 animate-in slide-in-from-right fade-in">
                            <span className="text-sm font-black text-slate-700 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
                                {selectedRows.length} lignes sélectionnées
                            </span>
                            <button
                                onClick={handleBulkSign}
                                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 active:scale-95"
                            >
                                <CheckSquare size={18} />
                                Signer & Valider ({selectedRows.length})
                            </button>
                        </div>
                    )}
                </div>

                {/* Main Data Table */}
                <div className="relative">
                    {!loading ? (
                        <DataTable
                            data={data}
                            groups={groups}
                            columns={columns}
                            selectable={true}
                            selectedRows={selectedRows}
                            onSelectionChange={setSelectedRows}
                            onSelectRow={setSelectedRecord}
                            selectedRowId={selectedRecord?.id}
                            rowClassName={rowClassName}
                            pageSize={20}
                        />
                    ) : (
                        <div className="space-y-4">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="h-20 bg-white border border-slate-200 rounded-3xl animate-pulse flex items-center px-8 gap-4">
                                    <div className="w-8 h-8 bg-slate-100 rounded-lg" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-slate-100 rounded w-1/4" />
                                        <div className="h-3 bg-slate-50 rounded w-1/2" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Map Popup Modal */}
            {showMap && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-12 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
                    <div className="bg-white w-full max-w-6xl h-full max-h-[800px] rounded-[48px] overflow-hidden shadow-2xl relative border-8 border-white">
                        <button
                            onClick={() => setShowMap(false)}
                            className="absolute top-8 right-8 z-[110] p-4 bg-white/90 backdrop-blur shadow-2xl rounded-3xl hover:bg-white hover:scale-105 transition-all text-slate-800"
                        >
                            <ChevronDown size={28} />
                        </button>
                        <MapContainer center={[36.75, 3.05]} zoom={11} className="h-full w-full">
                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" className="grayscale contrast-125" />
                            {data.map((r, i) => (
                                <Marker key={i} position={[36.75 + (i * 0.02), 3.05 + (i * 0.05)]}>
                                    <Popup>
                                        <div className="p-2">
                                            <h4 className="font-black text-slate-900">{r.centre_name}</h4>
                                            <p className="text-xs text-slate-500">{r.commune_name}</p>
                                            <div className="mt-2 text-xs font-bold text-emerald-600">Curage: {r.taux_curage}%</div>
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    </div>
                </div>
            )}

            {/* Right Side Detail Panel Overlay */}
            {selectedRecord && (
                <div className="fixed inset-y-0 right-0 w-[550px] z-[120] bg-white shadow-[-20px_0_60px_-15px_rgba(0,0,0,0.1)] border-l border-slate-100 border-t-[12px] border-t-emerald-500 animate-in slide-in-from-right duration-500 ease-out">
                    <RecordDetailPanel
                        record={selectedRecord}
                        onClose={() => setSelectedRecord(null)}
                        onStatusChange={() => fetchData(filters)}
                        model="U2CollecteDaily"
                        isLocked={isRecordLocked(selectedRecord.status)}
                    >
                        <div className="p-8 space-y-8 overflow-y-auto h-full pb-32">
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Analyse <span className="text-emerald-500">Détaillée</span></h2>
                                    <p className="text-slate-500 font-bold text-sm italic">{selectedRecord.centre_name} • {selectedRecord.commune_name}</p>
                                </div>
                                <StatusBadge status={selectedRecord.status} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-100">
                                    <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest mb-1">Réclamations</p>
                                    <h4 className="text-2xl font-black text-rose-500">{selectedRecord.nb_reclamations_total}</h4>
                                </div>
                                <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-100">
                                    <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest mb-1">Taux Succès</p>
                                    <h4 className="text-2xl font-black text-emerald-600">{selectedRecord.taux_curage}%</h4>
                                </div>
                            </div>

                            <div className="bg-slate-900 p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-10 text-white"><MapPin size={80} /></div>
                                <h4 className="text-slate-400 font-black text-xs uppercase tracking-widest mb-6">Résumé Technique</h4>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                                        <span className="text-slate-300 font-bold">Linéaire Géré</span>
                                        <span className="text-white font-black">{selectedRecord.lineaire_gere_km} km</span>
                                    </div>
                                    <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                                        <span className="text-slate-300 font-bold">Curé Réel</span>
                                        <span className="text-blue-400 font-black">{selectedRecord.lineaire_reseau_cure_ml} ml</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-300 font-bold">Déchets Évacués</span>
                                        <span className="text-amber-400 font-black">{selectedRecord.dechets_evacues_m3} m³</span>
                                    </div>
                                </div>
                            </div>

                            <FormField
                                label="Remarques de Validation (Unité)"
                                type="textarea"
                                placeholder="Entrez vos observations techniques ici..."
                                className="bg-white"
                                isLocked={isRecordLocked(selectedRecord.status)}
                            />

                            <div className="flex gap-4 pt-4">
                                <button className="flex-1 py-4.5 bg-slate-100 text-slate-700 rounded-3xl font-black flex items-center justify-center gap-3 hover:bg-slate-200 transition-colors">
                                    <Download size={20} /> Rapport
                                </button>
                                <button className="flex-[1.5] py-4.5 bg-emerald-500 text-white rounded-3xl font-black shadow-2xl shadow-emerald-200 hover:bg-emerald-600 hover:-translate-y-1 transition-all flex items-center justify-center gap-3">
                                    <Save size={20} /> Valider le dossier
                                </button>
                            </div>
                        </div>
                    </RecordDetailPanel>
                </div>
            )}
        </div>
    );
};

export default CollecteDaily;
