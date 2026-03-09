import React, { useState, useEffect } from 'react';
import {
    Star, CheckCircle, XCircle, MoveRight, Building2,
    Wrench, Calendar, Plus, Activity, Search,
    ChevronRight, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useU2Api from '../../hooks/useU2Api';
import { useUnite } from '../../context/UniteContext';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import SrHighlightsForm from '../../components/forms/SrHighlightsForm';
import ModuleFilters from '../../components/dashboard/ModuleFilters';
import uniteApi from '../../services/unite.api';
import { fadeIn, slideUp, containerVariants } from '../../utils/animations';

const SrHighlights = () => {
    const { isRecordLocked } = useUnite();
    const { data, loading, fetchData, updateRecord } = useU2Api('U2SrHighlight');
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [formData, setFormData] = useState(null);
    const [isNewRecord, setIsNewRecord] = useState(false);

    const [filters, setFilters] = useState({
        status: 'all',
        centre_id: 'all',
        date: new Date().toISOString().split('T')[0],
        search: ''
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
            date: filters.date,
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
        if (!arr || arr.length === 0) return <span className="text-slate-400 font-medium">—</span>;
        const colors = {
            blue: 'bg-blue-50 text-blue-700 border-blue-100',
            red: 'bg-red-50 text-red-700 border-red-100',
            amber: 'bg-amber-50 text-amber-700 border-amber-100',
            emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
        };
        return (
            <div className="flex flex-wrap gap-1.5">
                {arr.slice(0, 3).map((item, i) => (
                    <span key={i} className={`text-[10px] font-black uppercase px-2 py-1 rounded-lg border shadow-sm ${colors[color]}`}>
                        {typeof item === 'string' ? item : item.sr_name || `#${i + 1}`}
                    </span>
                ))}
                {arr.length > 3 && (
                    <span className="text-[10px] font-black px-2 py-1 rounded-lg bg-slate-100 text-slate-500 border border-slate-200">
                        +{arr.length - 3}
                    </span>
                )}
            </div>
        );
    };

    const columns = [
        {
            key: 'date',
            label: 'Date d\'événement',
            render: (val) => (
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex flex-col items-center justify-center border border-slate-200 shadow-inner">
                        <span className="text-[10px] font-black text-slate-400 uppercase leading-none">
                            {val ? new Date(val).toLocaleString('fr-FR', { month: 'short' }) : '...'}
                        </span>
                        <span className="text-lg font-black text-slate-700 leading-none">
                            {val ? new Date(val).getDate() : '??'}
                        </span>
                    </div>
                </div>
            ),
        },
        {
            key: 'sr_transferees',
            label: 'Stations Transférées',
            render: (val) => renderTags(val, 'blue'),
        },
        {
            key: 'sr_declassees',
            label: 'Stations Déclassées',
            render: (val) => renderTags(val, 'red'),
        },
        {
            key: 'sr_delocalisees',
            label: 'Stations Délocalisées',
            render: (val) => renderTags(val, 'amber'),
        },
        {
            key: 'rehabilitation_data',
            label: 'Réhabilitation Critique',
            render: (val) => renderTags(val, 'emerald'),
        },
        {
            key: 'status',
            label: 'Validation',
            render: (val) => <StatusBadge status={val} />,
            className: 'text-right'
        },
    ];

    const KpiCard = ({ label, value, icon: Icon, color, index }) => (
        <motion.div
            variants={slideUp}
            custom={index}
            whileHover={{ y: -8, scale: 1.02 }}
            className={`relative overflow-hidden bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm transition-all group cursor-default`}
        >
            <div className={`absolute top-0 right-0 w-32 h-32 bg-${color}-500/5 blur-[60px] rounded-full -mr-16 -mt-16 group-hover:bg-${color}-500/10 transition-colors`}></div>

            <div className="relative flex items-center gap-5">
                <div className={`p-4 rounded-2xl bg-${color}-50 text-${color}-600 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 shadow-inner`}>
                    <Icon size={28} strokeWidth={2.5} />
                </div>
                <div>
                    <p className={`text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1 group-hover:text-${color}-500 transition-colors`}>{label}</p>
                    <div className="flex items-baseline gap-2">
                        <p className={`text-4xl font-black text-slate-900`}>{value}</p>
                        <span className="text-xs font-bold text-slate-400">sites</span>
                    </div>
                </div>
            </div>

            <div className="absolute bottom-4 right-6 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-x-4 group-hover:translate-x-0">
                <ArrowRight size={16} className={`text-${color}-400`} />
            </div>
        </motion.div>
    );

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            className="min-h-screen bg-[#F8FAFC] pb-20"
        >
            {/* ── Header ── */}
            <header className="bg-white px-6 lg:px-10 pt-10 pb-12 border-b border-slate-200 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-purple-500/5 to-transparent pointer-events-none"></div>

                <div className="flex flex-wrap items-start 2xl:items-center justify-between gap-y-8 gap-x-12 max-w-[1600px] mx-auto relative">
                    <motion.div variants={fadeIn} className="flex items-center gap-6 min-w-0 w-full 2xl:w-auto">
                        <div className="relative group shrink-0">
                            <div className="absolute inset-0 bg-purple-600 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                            <div className="relative p-4 lg:p-5 rounded-[1.5rem] lg:rounded-[2rem] bg-slate-900 shadow-2xl ring-8 ring-slate-50 transition-transform group-hover:rotate-6 duration-500">
                                <Star className="text-purple-400 w-8 h-8 lg:w-10 lg:h-10 animate-pulse" />
                            </div>
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 lg:gap-3 mb-1">
                                <span className="bg-purple-100 text-purple-700 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">Reporting Stratégique</span>
                                <div className="hidden sm:block w-1 h-1 rounded-full bg-slate-300"></div>
                                <span className="text-slate-400 text-[10px] lg:text-xs font-bold whitespace-nowrap">Temps réel</span>
                            </div>
                            <h1 className="text-3xl lg:text-5xl font-black text-slate-900 tracking-tighter leading-tight lg:leading-none">
                                Faits <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600">Marquants</span>
                            </h1>
                            <p className="text-slate-500 font-bold mt-1 lg:mt-2 text-sm lg:text-lg truncate">
                                Monitoring structurel du parc SR
                            </p>
                        </div>
                    </motion.div>

                    <motion.div variants={fadeIn} className="shrink-0">
                        <button
                            onClick={handleAddRecord}
                            className="group relative flex items-center justify-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl xl:rounded-[2rem] font-black hover:bg-black transition-all shadow-xl hover:-translate-y-1 active:scale-95 duration-500 whitespace-nowrap overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <Plus strokeWidth={3} className="relative z-10 group-hover:rotate-90 transition-transform duration-500 w-5 h-5" />
                            <span className="relative z-10 text-sm tracking-tight uppercase">Saisir évènement</span>
                        </button>
                    </motion.div>
                </div>

                {/* ── KPI Grid ── */}
                <motion.div
                    variants={containerVariants}
                    className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mt-12 max-w-[1600px] mx-auto"
                >
                    {[
                        { label: 'Transferts', value: totalTransferees, icon: MoveRight, color: 'blue' },
                        { label: 'Déclassements', value: totalDeclassees, icon: XCircle, color: 'red' },
                        { label: 'Délocalisations', value: totalDelocalisees, icon: Building2, color: 'amber' },
                        { label: 'Réhabilitations', value: totalRehabilitation, icon: Wrench, color: 'emerald' },
                    ].map((card, idx) => (
                        <KpiCard key={card.label} {...card} index={idx} />
                    ))}
                </motion.div>
            </header>

            {/* ── Main Content ── */}
            <main className="p-4 lg:p-10 max-w-[1600px] mx-auto min-w-0 -mt-8 relative z-10">
                <motion.div
                    variants={fadeIn}
                    className="mb-8 bg-white/80 backdrop-blur-xl p-3 rounded-3xl border border-white shadow-xl shadow-slate-200/50"
                >
                    <ModuleFilters
                        filters={filters}
                        onFilterChange={(f) => setFilters(p => ({ ...p, ...f }))}
                        onSearch={(s) => setFilters(p => ({ ...p, search: s }))}
                        type="daily"
                        showCentre={true}
                        metadataType="centre_sr"
                        showStats={false}
                        totalCount={data?.length || 0}
                    />
                </motion.div>
                <AnimatePresence mode="wait">
                    {!loading ? (
                        <motion.div
                            variants={slideUp}
                            className="bg-white rounded-3xl lg:rounded-[3.5rem] shadow-[0_32px_100px_-20px_rgba(0,0,0,0.06)] border border-slate-200/50 overflow-hidden"
                        >
                            <div className="px-6 py-6 lg:px-12 lg:py-8 bg-slate-50/50 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="bg-purple-600 w-2 h-2 rounded-full animate-pulse shadow-glow shadow-purple-500"></div>
                                    <h2 className="text-xl lg:text-2xl font-black text-slate-800 tracking-tight">Registre des Événements</h2>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-[10px] lg:text-xs bg-white border border-slate-200 text-slate-500 font-black px-4 py-2 rounded-2xl shadow-sm uppercase tracking-wider">
                                        Total: <span className="text-purple-600">{data?.length || 0}</span>
                                    </span>
                                </div>
                            </div>

                            <div className="px-2 lg:px-4 pb-4 overflow-x-auto">
                                <DataTable
                                    data={data}
                                    columns={columns}
                                    selectable={true}
                                    onSelectRow={setSelectedRecord}
                                    selectedRowId={selectedRecord?.id}
                                    accentColor="purple"
                                    showSearch={false}
                                    emptyMessage="Aucun événement majeur pour cette période"
                                />
                            </div>
                        </motion.div>
                    ) : (
                        <div className="flex flex-col items-center justify-center p-32 bg-white rounded-[3.5rem] border border-slate-100 shadow-sm">
                            <div className="relative">
                                <div className="w-16 h-16 border-4 border-slate-100 rounded-full" />
                                <div className="absolute inset-0 w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
                            </div>
                            <p className="mt-8 text-slate-400 font-black uppercase tracking-[0.3em] text-[10px] animate-pulse">
                                Synchronisation...
                            </p>
                        </div>
                    )}
                </AnimatePresence>
            </main>

            {/* ── Detail Panel ── */}
            <AnimatePresence>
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
                        <div className="p-2">
                            <div className="flex items-center gap-4 mb-8 bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                                <div className="bg-purple-600 p-3 rounded-2xl text-white shadow-lg">
                                    <Activity size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-900">Édition de l'événement</h3>
                                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-0.5">Mise à jour des faits marquants station</p>
                                </div>
                            </div>

                            <SrHighlightsForm
                                formData={formData}
                                setFormData={setFormData}
                                isLocked={isRecordLocked(selectedRecord.status)}
                            />
                        </div>
                    </RecordDetailPanel>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default SrHighlights;
