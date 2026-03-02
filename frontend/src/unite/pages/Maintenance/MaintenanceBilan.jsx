import React, { useState, useEffect, useMemo } from 'react';
import {
    Wrench, Search, SlidersHorizontal, Plus, ClipboardList,
    DollarSign, Activity, Settings, Calendar, Info
} from 'lucide-react';
import useU2Api from '../../hooks/useU2Api';
import { useUnite } from '../../context/UniteContext';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import MaintenanceBilanForm from '../../components/forms/MaintenanceBilanForm';
import uniteApi from '../../services/unite.api';

/* ─── Nature Badge ───────────────────────────────────────────────── */
const NatureBadge = ({ value }) => {
    const config = {
        'preventive': { label: 'Préventive', bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200' },
        'curative': { label: 'Curative', bg: 'bg-rose-50', text: 'text-rose-700', ring: 'ring-rose-200' },
    };
    const cfg = config[value];
    if (!cfg) return <span className="text-slate-400">—</span>;
    return (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider
            ${cfg.bg} ${cfg.text} ring-1 ${cfg.ring}`}>
            {cfg.label}
        </span>
    );
};

/* ─── KpiCard ────────────────────────────────────────────────────── */
const KpiCard = ({ icon: Icon, label, value, colorClass, bgClass, subValue }) => (
    <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 flex items-center gap-5 group hover:shadow-md transition-all">
        <div className={`${bgClass} p-4 rounded-2xl group-hover:scale-110 transition-transform`}>
            <Icon className={`${colorClass} w-6 h-6`} />
        </div>
        <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{label}</p>
            <div className="flex items-baseline gap-2">
                <p className={`text-2xl font-black ${colorClass}`}>{value}</p>
                {subValue && <span className="text-xs font-bold text-slate-400 italic">({subValue})</span>}
            </div>
        </div>
    </div>
);

const emptyRecord = {
    step_sr_name: '',
    ouvrage: '',
    lieu_intervention: '',
    designation_operation: '',
    nature_intervention: 'preventive',
    causes: '',
    couts_directs_da: 0,
    observations: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    status: 'draft',
};

const MaintenanceBilan = () => {
    const { isRecordLocked } = useUnite();
    const { data, loading, fetchData } = useU2Api('U2MaintenanceBilan');

    const [selectedRecord, setSelectedRecord] = useState(null);
    const [formData, setFormData] = useState(null);
    const [isNewRecord, setIsNewRecord] = useState(false);
    const [saving, setSaving] = useState(false);

    const [filters, setFilters] = useState({
        search: '',
        nature: 'all',
        month: 'all',
        year: 'all',
    });

    useEffect(() => { fetchData(); }, [fetchData]);

    useEffect(() => {
        if (selectedRecord && !isNewRecord) setFormData({ ...selectedRecord });
    }, [selectedRecord, isNewRecord]);

    /* ── Calculations ── */
    const kpis = useMemo(() => {
        const totalCount = data.length;
        const totalCost = data.reduce((sum, d) => sum + (parseFloat(d.couts_directs_da) || 0), 0);
        const preventive = data.filter(d => d.nature_intervention === 'preventive').length;
        const curative = data.filter(d => d.nature_intervention === 'curative').length;
        const prevPerc = totalCount ? Math.round((preventive / totalCount) * 100) : 0;
        const curPerc = totalCount ? Math.round((curative / totalCount) * 100) : 0;

        return { totalCount, totalCost, prevPerc, curPerc };
    }, [data]);

    const filtered = useMemo(() => {
        return data.filter(row => {
            const s = filters.search.toLowerCase();
            if (s && ![row.step_sr_name, row.designation_operation, row.ouvrage, row.lieu_intervention]
                .some(v => (v ?? '').toLowerCase().includes(s))) return false;

            if (filters.nature !== 'all' && row.nature_intervention !== filters.nature) return false;
            if (filters.month !== 'all' && row.month !== parseInt(filters.month)) return false;
            if (filters.year !== 'all' && row.year !== parseInt(filters.year)) return false;

            return true;
        });
    }, [data, filters]);

    /* ── Handlers ── */
    const setFilter = (key, val) => setFilters(prev => ({ ...prev, [key]: val }));

    const handleAdd = () => {
        setIsNewRecord(true);
        setSelectedRecord({ ...emptyRecord });
        setFormData({ ...emptyRecord });
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            if (isNewRecord) {
                await uniteApi.storeMaintenance(formData);
                alert('✅ Enregistré avec succès');
            } else {
                await uniteApi.updateRecord('U2MaintenanceBilan', selectedRecord.id, formData);
                alert('✅ Mis à jour avec succès');
            }
            setSelectedRecord(null);
            setIsNewRecord(false);
            fetchData();
        } catch (err) {
            console.error('Save error:', err);
            alert('❌ Erreur lors de l\'enregistrement');
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        { label: 'STEP / SR', key: 'step_sr_name', render: v => <span className="font-black text-slate-800">{v}</span> },
        { label: 'Ouvrage', key: 'ouvrage', render: v => <span className="text-xs font-bold text-slate-500">{v || '—'}</span> },
        { label: 'Désignation Opération', key: 'designation_operation' },
        { label: 'Nature', key: 'nature_intervention', render: v => <NatureBadge value={v} /> },
        { label: 'Coût (DA)', key: 'couts_directs_da', render: v => <span className="font-black text-rose-600 tabular-nums">{(parseFloat(v) || 0).toLocaleString()}</span> },
        { label: 'Période', key: 'month', render: (_, r) => <span className="text-[10px] font-bold text-slate-400">{r.month}/{r.year}</span> },
        { label: 'Statut', key: 'status', render: v => <StatusBadge status={v} /> },
    ];

    const years = useMemo(() => [...new Set(data.map(d => d.year))].sort((a, b) => b - a), [data]);

    return (
        <div className="min-h-screen bg-slate-50 pb-16">
            <header className="bg-white border-b border-slate-200">
                <div className="max-w-[1600px] mx-auto px-8 py-8">
                    <div className="flex items-center justify-between mb-10">
                        <div className="flex items-center gap-5">
                            <div className="p-4 rounded-3xl bg-emerald-600 shadow-xl shadow-emerald-100 ring-4 ring-emerald-50">
                                <Wrench className="text-white w-8 h-8" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Bilans Interventions</h1>
                                <p className="text-slate-500 font-medium">Suivi des interventions et coûts de maintenance</p>
                            </div>
                        </div>

                        <button
                            onClick={handleAdd}
                            className="flex items-center gap-3 px-8 py-4 bg-emerald-600 text-white rounded-[2rem] font-black hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200"
                        >
                            <Plus size={20} />
                            Nouvelle Intervention
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <KpiCard
                            icon={Settings}
                            label="Total Interventions"
                            value={kpis.totalCount}
                            colorClass="text-emerald-600" bgClass="bg-emerald-50"
                        />
                        <KpiCard
                            icon={DollarSign}
                            label="Coût Total (DA)"
                            value={kpis.totalCost.toLocaleString()}
                            colorClass="text-rose-600" bgClass="bg-rose-50"
                        />
                        <KpiCard
                            icon={Activity}
                            label="Taux Préventive"
                            value={`${kpis.prevPerc}%`}
                            colorClass="text-blue-600" bgClass="bg-blue-50"
                        />
                        <KpiCard
                            icon={Info}
                            label="Taux Curative"
                            value={`${kpis.curPerc}%`}
                            colorClass="text-amber-600" bgClass="bg-amber-50"
                        />
                    </div>
                </div>
            </header>

            <main className="max-w-[1600px] mx-auto px-8 py-8 space-y-6">
                {/* ── Filter Bar ── */}
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="relative md:col-span-1">
                            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Rechercher..."
                                value={filters.search}
                                onChange={e => setFilter('search', e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl text-sm font-bold focus:border-emerald-400 outline-none transition-all"
                            />
                        </div>

                        <select
                            value={filters.nature}
                            onChange={e => setFilter('nature', e.target.value)}
                            className="bg-white border-2 border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold outline-none"
                        >
                            <option value="all">Toutes les natures</option>
                            <option value="preventive">Préventive</option>
                            <option value="curative">Curative</option>
                        </select>

                        <select
                            value={filters.month}
                            onChange={e => setFilter('month', e.target.value)}
                            className="bg-white border-2 border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold outline-none"
                        >
                            <option value="all">Tous les mois</option>
                            {[...Array(12)].map((_, i) => (
                                <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('fr-FR', { month: 'long' })}</option>
                            ))}
                        </select>

                        <select
                            value={filters.year}
                            onChange={e => setFilter('year', e.target.value)}
                            className="bg-white border-2 border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold outline-none"
                        >
                            <option value="all">Toutes les années</option>
                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>
                </div>

                {/* ── Table ── */}
                <div className="bg-white rounded-[32px] shadow-sm border border-slate-200 overflow-hidden">
                    <DataTable
                        data={filtered}
                        columns={columns}
                        loading={loading}
                        selectable={true}
                        onSelectRow={setSelectedRecord}
                        selectedRowId={selectedRecord?.id}
                        emptyMessage={
                            <div className="py-20 text-center">
                                <ClipboardList className="mx-auto w-12 h-12 text-slate-200 mb-4" />
                                <p className="text-slate-400 font-bold italic text-lg">Aucune intervention trouvée</p>
                            </div>
                        }
                    />
                </div>
            </main>

            {/* ── Side Panel ── */}
            {selectedRecord && formData && (
                <RecordDetailPanel
                    record={selectedRecord}
                    onClose={() => { setSelectedRecord(null); setIsNewRecord(false); }}
                    onStatusChange={fetchData}
                    onSave={handleSave}
                    model="U2MaintenanceBilan"
                    isLocked={isRecordLocked(selectedRecord.status)}
                >
                    <MaintenanceBilanForm
                        formData={formData}
                        setFormData={setFormData}
                        isLocked={isRecordLocked(selectedRecord.status)}
                    />
                </RecordDetailPanel>
            )}
        </div>
    );
};

export default MaintenanceBilan;
