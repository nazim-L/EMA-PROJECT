import React, { useState, useEffect, useMemo } from 'react';
import {
    Activity, Building2, MapPin, Search,
    Zap, Droplets, ArrowUpRight, ShieldCheck,
    Edit3, Eye, Trash2, CheckCircle2, XCircle
} from 'lucide-react';
import useU2Api from '../../hooks/useU2Api';
import { useUnite } from '../../context/UniteContext';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import ModuleFilters from '../../components/dashboard/ModuleFilters';
import SrStatiqueForm from '../../components/forms/SrStatiqueForm';
import uniteApi from '../../services/unite.api';

const SrStatique = () => {
    const { isRecordLocked } = useUnite();
    const { data, loading, fetchData, updateRecord } = useU2Api('U2SrStatique');
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [formData, setFormData] = useState(null);
    const [isNewRecord, setIsNewRecord] = useState(false);

    // Filter state
    const [filters, setFilters] = useState({
        status: 'all',
        centre_id: 'all',
        search: ''
    });

    useEffect(() => {
        fetchData(filters);
    }, [filters, fetchData]);

    // Update formData when selectedRecord changes
    useEffect(() => {
        if (selectedRecord && !isNewRecord) {
            setFormData({ ...selectedRecord });
        }
    }, [selectedRecord, isNewRecord]);

    const handleAddStation = () => {
        const emptyRecord = {
            nom_sr: '',
            localisation: '',
            etat: '',
            annee_service: '',
            annee_transfert_ona: '',
            nb_pompes_n_plus_1: 0,
            nb_pompes_arret: 0,
            nb_pompes_marche: 0,
            type_pompage: '',
            destination_eaux: '',
            impact: '',
            status: 'draft',
            p1_hmt: '', p1_debit: '', p1_puissance: '',
            p2_hmt: '', p2_debit: '', p2_puissance: '',
            p3_hmt: '', p3_debit: '', p3_puissance: '',
            p4_hmt: '', p4_debit: '', p4_puissance: '',
        };
        setIsNewRecord(true);
        setSelectedRecord(emptyRecord);
        setFormData(emptyRecord);
    };

    const handleSave = async () => {
        try {
            if (isNewRecord) {
                await uniteApi.storeSrStatique(formData);
                alert('✅ Nouvelle Station de Relevage créée avec succès');
            } else {
                await updateRecord(selectedRecord.id, formData);
                alert('✅ Données de la SR mises à jour avec succès');
            }
            setSelectedRecord(null);
            setIsNewRecord(false);
            fetchData(filters);
        } catch (err) {
            console.error("Save failed", err);
            alert('❌ Erreur lors de l\'enregistrement');
        }
    };

    const groups = [
        { label: 'Identification', colspan: 4 },
        { label: 'Historique & État', colspan: 3 },
        { label: 'Pompas (N+1)', colspan: 1 },
        { label: 'HMT (m)', colspan: 4 },
        { label: 'Débit (l/s)', colspan: 4 },
        { label: 'Puissance (kW)', colspan: 4 },
        { label: 'Exploitation', colspan: 2 },
        { label: 'Détails Techniques', colspan: 3 },
        { label: 'Contرول', colspan: 1 }
    ];

    const columns = [
        // Identification
        { label: 'Centre', key: 'centre_name' },
        { label: 'Nom SR', key: 'nom_sr' },
        { label: 'Code', key: 'source_id' },
        { label: 'Localisation', key: 'localisation' },

        // Historique & État
        { label: 'Mise en service', key: 'annee_service' },
        { label: 'Transfert ONA', key: 'annee_transfert_ona' },
        { label: 'État', key: 'etat' },

        // Pompes
        { label: 'Nb Pompes', key: 'nb_pompes_n_plus_1' },

        // HMT
        { label: 'P1', key: 'p1_hmt' },
        { label: 'P2', key: 'p2_hmt' },
        { label: 'P3', key: 'p3_hmt' },
        { label: 'P4', key: 'p4_hmt' },

        // Débit
        { label: 'P1', key: 'p1_debit' },
        { label: 'P2', key: 'p2_debit' },
        { label: 'P3', key: 'p3_debit' },
        { label: 'P4', key: 'p4_debit' },

        // Puissance
        { label: 'P1', key: 'p1_puissance' },
        { label: 'P2', key: 'p2_puissance' },
        { label: 'P3', key: 'p3_puissance' },
        { label: 'P4', key: 'p4_puissance' },

        // Exploitation
        { label: 'Arrêt', key: 'nb_pompes_arret' },
        { label: 'Marche', key: 'nb_pompes_marche' },

        // Détails Techniques
        { label: 'Type Pompage', key: 'type_pompage' },
        { label: 'Destination', key: 'destination_eaux' },
        { label: 'Impact', key: 'impact' },

        // Contrôle
        {
            label: 'Statut',
            key: 'status',
            render: (val) => <StatusBadge status={val} />
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 pb-10">
            <header className="bg-white p-8 border-b border-slate-200">
                <div className="flex items-center justify-between max-w-[1600px] mx-auto">
                    <div className="flex items-center gap-5">
                        <div className="p-4 rounded-3xl shadow-lg ring-4 ring-yellow-50 bg-yellow-500 animate-in zoom-in">
                            <Activity className="text-white w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                                Gestion des <span className="text-yellow-500">SR</span>
                            </h1>
                            <p className="text-slate-500 font-medium">Consolidation des données statiques et techniques</p>
                        </div>
                    </div>
                </div>

                {/* KPI Section */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-6 mt-10 max-w-[1600px] mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full md:w-auto">
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4 min-w-[250px]">
                            <div className="bg-blue-50 p-3 rounded-2xl text-blue-600"><Building2 size={24} /></div>
                            <div>
                                <p className="text-xs font-black uppercase tracking-widest text-slate-400">Total SR</p>
                                <p className="text-2xl font-black text-slate-900">{data?.length || 0}</p>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleAddStation}
                        className="flex items-center gap-3 px-8 py-4 bg-yellow-500 text-white rounded-[2rem] font-black hover:bg-yellow-600 transition-all shadow-xl shadow-yellow-100 animate-in slide-in-from-right"
                    >
                        <Zap size={20} />
                        Ajouter une Station (Manuel)
                    </button>
                </div>
            </header>

            <div className="p-8 max-w-[1600px] mx-auto space-y-6">
                <ModuleFilters
                    filters={filters}
                    onFilterChange={(f) => setFilters(prev => ({ ...prev, ...f }))}
                    onSearch={(s) => setFilters(prev => ({ ...prev, search: s }))}
                    type="static"
                    showCentre={true}
                    metadataType="centre_sr"
                    totalCount={data?.length || 0}
                />

                {!loading ? (
                    <div className="bg-white rounded-[32px] shadow-sm border border-slate-200 overflow-hidden">
                        <DataTable
                            data={data}
                            columns={columns}
                            groups={groups}
                            selectable={true}
                            onSelectRow={setSelectedRecord}
                            selectedRowId={selectedRecord?.id}
                            accentColor="yellow"
                        />
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center p-20 bg-white rounded-[32px] border border-slate-200">
                        <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-slate-500 font-bold animate-pulse uppercase tracking-widest text-xs">Chargement des données...</p>
                    </div>
                )}
            </div>

            {selectedRecord && formData && (
                <RecordDetailPanel
                    record={selectedRecord}
                    onClose={() => {
                        setSelectedRecord(null);
                        setIsNewRecord(false);
                    }}
                    onStatusChange={() => fetchData(filters)}
                    onSave={handleSave}
                    model="U2SrStatique"
                    isLocked={isRecordLocked(selectedRecord.status)}
                >
                    <SrStatiqueForm
                        formData={formData}
                        setFormData={setFormData}
                        isLocked={isRecordLocked(selectedRecord.status)}
                    />
                </RecordDetailPanel>
            )}
        </div>
    );
};

export default SrStatique;
