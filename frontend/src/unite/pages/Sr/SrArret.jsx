import React, { useState, useEffect } from 'react';
import {
    PauseCircle, Building2, MapPin, AlertTriangle,
    Clock, Plus, Calendar
} from 'lucide-react';
import useU2Api from '../../hooks/useU2Api';
import { useUnite } from '../../context/UniteContext';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import SrArretForm from '../../components/forms/SrArretForm';
import uniteApi from '../../services/unite.api';

const SrArret = () => {
    const { isRecordLocked } = useUnite();
    const { data, loading, fetchData, updateRecord } = useU2Api('U2SrArret');
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [formData, setFormData] = useState(null);
    const [isNewRecord, setIsNewRecord] = useState(false);
    const [stations, setStations] = useState([]);

    const [filters, setFilters] = useState({
        status: 'all',
        centre_id: 'all',
        year: new Date().getFullYear(),
    });

    useEffect(() => {
        fetchData(filters);
    }, [filters, fetchData]);

    useEffect(() => {
        const loadStations = async () => {
            try {
                const response = await uniteApi.getConsolidated('U2SrStatique');
                setStations(response.data || []);
            } catch (err) {
                console.error('Failed to load stations', err);
            }
        };
        loadStations();
    }, []);

    useEffect(() => {
        if (selectedRecord && !isNewRecord) {
            setFormData({ ...selectedRecord });
        }
    }, [selectedRecord, isNewRecord]);

    const handleAddRecord = () => {
        const emptyRecord = {
            u2_sr_statique_id: '',
            nom_sr: '',
            localisation: '',
            date_arret: '',
            motifs: '',
            impact: '',
            actions_entreprises: '',
            date_previsionnelle_remise: '',
            status: 'draft',
        };
        setIsNewRecord(true);
        setSelectedRecord(emptyRecord);
        setFormData(emptyRecord);
    };

    const handleSave = async () => {
        try {
            if (isNewRecord) {
                await uniteApi.storeSrArret(formData);
                alert("✅ Arrêt SR enregistré avec succès");
            } else {
                await updateRecord(selectedRecord.id, formData);
                alert("✅ Arrêt SR mis à jour avec succès");
            }
            setSelectedRecord(null);
            setIsNewRecord(false);
            fetchData(filters);
        } catch (err) {
            console.error('Save failed', err);
            alert("❌ Erreur lors de l'enregistrement");
        }
    };

    // KPIs
    const totalArrets = data?.length || 0;
    const arretsCours = data?.filter(r => !r.date_previsionnelle_remise || new Date(r.date_previsionnelle_remise) >= new Date()).length || 0;
    const stationsArretees = new Set(data?.map(r => r.u2_sr_statique_id)).size || 0;

    const columns = [
        {
            key: 'nom_sr',
            label: 'Nom de la SR',
            render: (val) => (
                <span className="font-black text-slate-800">{val || '—'}</span>
            ),
        },
        {
            key: 'localisation',
            label: 'Localisation',
            render: (val) => (
                <span className="text-slate-600">{val || '—'}</span>
            ),
        },
        {
            key: 'date_arret',
            label: "Date de l'arrêt",
            render: (val) =>
                val ? (
                    <span className="font-semibold text-red-600">
                        {new Date(val).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                ) : '—',
        },
        {
            key: 'motifs',
            label: "Motifs de l'arrêt",
            render: (val) => (
                <span className="text-slate-700 truncate max-w-[200px] block">{val || '—'}</span>
            ),
        },
        {
            key: 'impact',
            label: "Impact de l'arrêt",
            render: (val) => (
                <span className="text-slate-600 text-sm">{val || '—'}</span>
            ),
        },
        {
            key: 'actions_entreprises',
            label: 'Actions entreprises',
            render: (val) => (
                <span className="text-slate-600 text-sm">{val || '—'}</span>
            ),
        },
        {
            key: 'date_previsionnelle_remise',
            label: 'Date prévisionnelle de remise en service',
            render: (val) =>
                val ? (
                    <span className="font-semibold text-emerald-600">
                        {new Date(val).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                ) : <span className="text-orange-500 font-bold">En cours</span>,
        },
        {
            key: 'status',
            label: 'Statut',
            render: (val) => <StatusBadge status={val} />,
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50 pb-10">
            {/* ── Header ── */}
            <header className="bg-white p-8 border-b border-slate-200">
                <div className="flex items-center justify-between max-w-[1600px] mx-auto">
                    <div className="flex items-center gap-5">
                        <div className="p-4 rounded-3xl shadow-lg ring-4 ring-red-50 bg-red-600 animate-in zoom-in duration-500">
                            <PauseCircle className="text-white w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                                SR <span className="text-red-600">à l'Arrêt</span>
                            </h1>
                            <p className="text-slate-500 font-medium">
                                Suivi des stations de relevage hors service
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Year filter */}
                        <div className="flex items-center gap-2 bg-slate-100 rounded-2xl px-4 py-2">
                            <Calendar size={16} className="text-slate-500" />
                            <select
                                value={filters.year}
                                onChange={(e) => setFilters(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                                className="bg-transparent text-sm font-bold text-slate-700 outline-none"
                            >
                                {[2023, 2024, 2025, 2026].map(y => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                        </div>

                        <button
                            onClick={handleAddRecord}
                            className="flex items-center gap-3 px-8 py-4 bg-red-600 text-white rounded-[2rem] font-black hover:bg-red-700 transition-all shadow-xl shadow-red-100 hover:-translate-y-1 active:scale-95 duration-300"
                        >
                            <Plus size={20} />
                            Déclarer un arrêt
                        </button>
                    </div>
                </div>

                {/* ── KPI Cards ── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 max-w-[1600px] mx-auto">
                    <div className="bg-red-50 p-6 rounded-[2.5rem] border border-red-100 flex items-center gap-5 animate-in slide-in-from-bottom-2">
                        <div className="bg-red-100 p-4 rounded-2xl text-red-600">
                            <AlertTriangle size={28} />
                        </div>
                        <div>
                            <p className="text-xs font-black uppercase tracking-widest text-red-400">Total Arrêts</p>
                            <p className="text-3xl font-black text-red-700">{totalArrets}</p>
                        </div>
                    </div>

                    <div className="bg-orange-50 p-6 rounded-[2.5rem] border border-orange-100 flex items-center gap-5 animate-in slide-in-from-bottom-2 duration-500">
                        <div className="bg-orange-100 p-4 rounded-2xl text-orange-600">
                            <Clock size={28} />
                        </div>
                        <div>
                            <p className="text-xs font-black uppercase tracking-widest text-orange-400">En cours</p>
                            <p className="text-3xl font-black text-orange-700">{arretsCours}</p>
                        </div>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-200 flex items-center gap-5 animate-in slide-in-from-bottom-2 duration-700">
                        <div className="bg-slate-100 p-4 rounded-2xl text-slate-600">
                            <Building2 size={28} />
                        </div>
                        <div>
                            <p className="text-xs font-black uppercase tracking-widest text-slate-400">Stations concernées</p>
                            <p className="text-3xl font-black text-slate-700">{stationsArretees}</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* ── Table ── */}
            <div className="p-8 max-w-[1600px] mx-auto">
                {!loading ? (
                    <div className="bg-white rounded-[32px] shadow-sm border border-slate-200 overflow-hidden">
                        <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-lg font-black text-slate-800">
                                Liste des arrêts SR
                            </h2>
                            <span className="text-xs bg-red-100 text-red-700 font-black px-3 py-1 rounded-full uppercase tracking-wider">
                                {totalArrets} enregistrement{totalArrets !== 1 ? 's' : ''}
                            </span>
                        </div>
                        <DataTable
                            data={data}
                            columns={columns}
                            selectable={true}
                            onSelectRow={setSelectedRecord}
                            selectedRowId={selectedRecord?.id}
                            accentColor="red"
                            emptyMessage="Aucun arrêt de SR enregistré"
                        />
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center p-20 bg-white rounded-[32px] border border-slate-200">
                        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">
                            Chargement des données...
                        </p>
                    </div>
                )}
            </div>

            {/* ── Detail Panel ── */}
            {selectedRecord && formData && (
                <RecordDetailPanel
                    record={selectedRecord}
                    onClose={() => {
                        setSelectedRecord(null);
                        setIsNewRecord(false);
                    }}
                    onStatusChange={() => fetchData(filters)}
                    onSave={handleSave}
                    model="U2SrArret"
                    isLocked={isRecordLocked(selectedRecord.status)}
                >
                    <SrArretForm
                        formData={formData}
                        setFormData={setFormData}
                        stations={stations}
                        isLocked={isRecordLocked(selectedRecord.status)}
                    />
                </RecordDetailPanel>
            )}
        </div>
    );
};

export default SrArret;
