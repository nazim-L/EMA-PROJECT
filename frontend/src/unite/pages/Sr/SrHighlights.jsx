import React, { useState, useEffect } from 'react';
import {
    Star, CheckCircle, XCircle, MoveRight, Building2,
    Wrench, Calendar, Plus
} from 'lucide-react';
import useU2Api from '../../hooks/useU2Api';
import { useUnite } from '../../context/UniteContext';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import SrHighlightsForm from '../../components/forms/SrHighlightsForm';
import uniteApi from '../../services/unite.api';

const SrHighlights = () => {
    const { isRecordLocked } = useUnite();
    const { data, loading, fetchData, updateRecord } = useU2Api('U2SrHighlight');
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [formData, setFormData] = useState(null);
    const [isNewRecord, setIsNewRecord] = useState(false);

    const [filters, setFilters] = useState({
        status: 'all',
        centre_id: 'all',
        year: new Date().getFullYear(),
        month: new Date().getMonth() + 1,
    });

    useEffect(() => {
        fetchData(filters);
    }, [filters, fetchData]);

    useEffect(() => {
        if (selectedRecord && !isNewRecord) {
            setFormData({ ...selectedRecord });
        }
    }, [selectedRecord, isNewRecord]);

    const handleAddRecord = () => {
        const emptyRecord = {
            month: filters.month,
            year: filters.year,
            sr_transferees: [],
            sr_declassees: [],
            sr_delocalisees: [],
            rehabilitation_data: [],
            status: 'draft',
        };
        setIsNewRecord(true);
        setSelectedRecord(emptyRecord);
        setFormData(emptyRecord);
    };

    const handleSave = async () => {
        try {
            if (isNewRecord) {
                await uniteApi.storeSrHighlight(formData);
                alert("✅ Faits marquants enregistrés avec succès");
            } else {
                await updateRecord(selectedRecord.id, formData);
                alert("✅ Faits marquants mis à jour avec succès");
            }
            setSelectedRecord(null);
            setIsNewRecord(false);
            fetchData(filters);
        } catch (err) {
            console.error('Save failed', err);
            alert("❌ Erreur lors de l'enregistrement");
        }
    };

    // Helpers
    const countItems = (jsonArr) => Array.isArray(jsonArr) ? jsonArr.length : 0;
    const totalTransferees = data?.reduce((acc, r) => acc + countItems(r.sr_transferees), 0) || 0;
    const totalDeclassees = data?.reduce((acc, r) => acc + countItems(r.sr_declassees), 0) || 0;
    const totalDelocalisees = data?.reduce((acc, r) => acc + countItems(r.sr_delocalisees), 0) || 0;
    const totalRehabilitation = data?.reduce((acc, r) => acc + countItems(r.rehabilitation_data), 0) || 0;

    const renderTags = (arr, color = 'blue') => {
        if (!arr || arr.length === 0) return <span className="text-slate-400">—</span>;
        const colors = {
            blue: 'bg-blue-50 text-blue-700',
            red: 'bg-red-50 text-red-700',
            amber: 'bg-amber-50 text-amber-700',
            emerald: 'bg-emerald-50 text-emerald-700',
        };
        return (
            <div className="flex flex-wrap gap-1">
                {arr.slice(0, 2).map((item, i) => (
                    <span key={i} className={`text-xs font-bold px-2 py-0.5 rounded-lg ${colors[color]}`}>
                        {typeof item === 'string' ? item : item.sr_name || `#${i + 1}`}
                    </span>
                ))}
                {arr.length > 2 && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-500">
                        +{arr.length - 2}
                    </span>
                )}
            </div>
        );
    };

    const columns = [
        {
            key: 'period',
            label: 'Période',
            render: (_, row) => (
                <span className="font-bold text-slate-600 whitespace-nowrap">{row.month}/{row.year}</span>
            ),
        },
        {
            key: 'sr_transferees',
            label: 'SR Transférées',
            render: (val) => renderTags(val, 'blue'),
        },
        {
            key: 'sr_declassees',
            label: 'SR Déclassées',
            render: (val) => renderTags(val, 'red'),
        },
        {
            key: 'sr_delocalisees',
            label: 'SR Délocalisées',
            render: (val) => renderTags(val, 'amber'),
        },
        {
            key: 'rehabilitation_data',
            label: 'SR en cours de réhabilitation',
            render: (val) => renderTags(val, 'emerald'),
        },
        {
            key: 'rehabilitation_organism',
            label: 'Organisme chargé de la réhabilitation',
            render: (_, row) => {
                const data = row.rehabilitation_data;
                if (!data || data.length === 0) return <span className="text-slate-400">—</span>;
                const organisms = [...new Set(data.map(d => d.organism).filter(Boolean))];
                return (
                    <div className="flex flex-wrap gap-1">
                        {organisms.slice(0, 2).map((org, i) => (
                            <span key={i} className="text-xs font-bold px-2 py-0.5 rounded-lg bg-purple-50 text-purple-700">
                                {org}
                            </span>
                        ))}
                        {organisms.length > 2 && (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-500">
                                +{organisms.length - 2}
                            </span>
                        )}
                    </div>
                );
            },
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
                        <div className="p-4 rounded-3xl shadow-lg ring-4 ring-purple-50 bg-purple-600 animate-in zoom-in duration-500">
                            <Star className="text-white w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                                Faits <span className="text-purple-600">Marquants SR</span>
                            </h1>
                            <p className="text-slate-500 font-medium">
                                Synthèse mensuelle des changements de statut des stations
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Month & Year filters */}
                        <div className="flex items-center gap-2 bg-slate-100 rounded-2xl px-4 py-2">
                            <Calendar size={16} className="text-slate-500" />
                            <select
                                value={filters.month}
                                onChange={(e) => setFilters(p => ({ ...p, month: parseInt(e.target.value) }))}
                                className="bg-transparent text-sm font-bold text-slate-700 outline-none"
                            >
                                {Array.from({ length: 12 }, (_, i) => (
                                    <option key={i + 1} value={i + 1}>
                                        {new Date(0, i).toLocaleString('fr-FR', { month: 'long' })}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filters.year}
                                onChange={(e) => setFilters(p => ({ ...p, year: parseInt(e.target.value) }))}
                                className="bg-transparent text-sm font-bold text-slate-700 outline-none"
                            >
                                {[2023, 2024, 2025, 2026].map(y => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                        </div>

                        <button
                            onClick={handleAddRecord}
                            className="flex items-center gap-3 px-8 py-4 bg-purple-600 text-white rounded-[2rem] font-black hover:bg-purple-700 transition-all shadow-xl shadow-purple-100 hover:-translate-y-1 active:scale-95 duration-300"
                        >
                            <Plus size={20} />
                            Saisir faits marquants
                        </button>
                    </div>
                </div>

                {/* ── KPI Cards ── */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10 max-w-[1600px] mx-auto">
                    {[
                        { label: 'SR Transférées', value: totalTransferees, icon: MoveRight, color: 'blue' },
                        { label: 'SR Déclassées', value: totalDeclassees, icon: XCircle, color: 'red' },
                        { label: 'SR Délocalisées', value: totalDelocalisees, icon: Building2, color: 'amber' },
                        { label: 'En Réhabilitation', value: totalRehabilitation, icon: Wrench, color: 'emerald' },
                    ].map(({ label, value, icon: Icon, color }) => (
                        <div key={label} className={`bg-${color}-50 p-6 rounded-[2.5rem] border border-${color}-100 flex items-center gap-5 animate-in slide-in-from-bottom-2`}>
                            <div className={`bg-${color}-100 p-4 rounded-2xl text-${color}-600`}>
                                <Icon size={28} />
                            </div>
                            <div>
                                <p className={`text-xs font-black uppercase tracking-widest text-${color}-400`}>{label}</p>
                                <p className={`text-3xl font-black text-${color}-700`}>{value}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </header>

            {/* ── Table ── */}
            <div className="p-8 max-w-[1600px] mx-auto">
                {!loading ? (
                    <div className="bg-white rounded-[32px] shadow-sm border border-slate-200 overflow-hidden">
                        <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-lg font-black text-slate-800">Faits Marquants par Période</h2>
                            <span className="text-xs bg-purple-100 text-purple-700 font-black px-3 py-1 rounded-full uppercase tracking-wider">
                                {data?.length || 0} rapport{(data?.length || 0) !== 1 ? 's' : ''}
                            </span>
                        </div>
                        <DataTable
                            data={data}
                            columns={columns}
                            selectable={true}
                            onSelectRow={setSelectedRecord}
                            selectedRowId={selectedRecord?.id}
                            accentColor="purple"
                            emptyMessage="Aucun fait marquant enregistré"
                        />
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center p-20 bg-white rounded-[32px] border border-slate-200">
                        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mb-4" />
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
                    model="U2SrHighlight"
                    isLocked={isRecordLocked(selectedRecord.status)}
                >
                    <SrHighlightsForm
                        formData={formData}
                        setFormData={setFormData}
                        isLocked={isRecordLocked(selectedRecord.status)}
                    />
                </RecordDetailPanel>
            )}
        </div>
    );
};

export default SrHighlights;
