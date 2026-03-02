import React, { useState, useEffect, useMemo } from 'react';
import {
    Building2, Search, SlidersHorizontal,
    CheckCircle2, AlertTriangle, XCircle, MinusCircle,
    Plus, Layers, ClipboardList
} from 'lucide-react';
import useU2Api from '../../hooks/useU2Api';
import { useUnite } from '../../context/UniteContext';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import SrDiagnosticForm from '../../components/forms/SrDiagnosticForm';
import uniteApi from '../../services/unite.api';

/* ─── Constantes ───────────────────────────────────────────────── */
const ETAT_CONFIG = {
    'Bon': { icon: CheckCircle2, color: 'emerald', bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200', label: 'Bon état' },
    'À surveiller': { icon: AlertTriangle, color: 'amber', bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200', label: 'À surveiller' },
    'Critique': { icon: XCircle, color: 'red', bg: 'bg-red-50', text: 'text-red-700', ring: 'ring-red-200', label: 'Critique' },
    'Hors service': { icon: MinusCircle, color: 'slate', bg: 'bg-slate-100', text: 'text-slate-600', ring: 'ring-slate-200', label: 'Hors service' },
};

const OUVRAGES = [
    'Génie Civil', 'Équipements électriques', 'Équipements mécaniques',
    'Réseau de refoulement', 'Réseau gravitaire', 'Armoires et tableaux',
    'Groupe électrogène', 'Robinetterie', 'Instrumentation', 'Ventilation', 'Autres',
];

const emptyRecord = {
    u2_sr_statique_id: '',
    nom_sr: '', commune: '', adresse: '',
    ouvrage: '', equipement: '',
    quantite: 0,
    caracteristiques_marque: '',
    etat_detaille: '',
    status: 'draft',
};

/* ─── Composant Badge État ──────────────────────────────────────── */
const EtatBadge = ({ value }) => {
    const cfg = ETAT_CONFIG[value];
    if (!cfg) return <span className="text-slate-400 text-xs font-bold">—</span>;
    const Icon = cfg.icon;
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black
            ${cfg.bg} ${cfg.text} ring-1 ${cfg.ring}`}>
            <Icon size={11} />
            {value}
        </span>
    );
};

/* ─── KPI Card ──────────────────────────────────────────────────── */
const KpiCard = ({ icon: Icon, label, value, colorClass, bgClass }) => (
    <div className={`relative overflow-hidden bg-white rounded-[1.75rem] border border-slate-100 shadow-sm p-6 flex items-center gap-5 group hover:shadow-md transition-all duration-300`}>
        <div className={`${bgClass} p-4 rounded-2xl flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
            <Icon className={`${colorClass} w-6 h-6`} />
        </div>
        <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{label}</p>
            <p className={`text-3xl font-black ${colorClass}`}>{value}</p>
        </div>
    </div>
);

/* ─── Page Principale ───────────────────────────────────────────── */
const SrDiagnostic = () => {
    const { isRecordLocked } = useUnite();
    const { data, loading, fetchData } = useU2Api('U2SrDiagnostic');
    const { data: stations, fetchData: fetchStations } = useU2Api('U2SrStatique');

    const [selectedRecord, setSelectedRecord] = useState(null);
    const [formData, setFormData] = useState(null);
    const [isNewRecord, setIsNewRecord] = useState(false);
    const [saving, setSaving] = useState(false);

    /* ── Filtres ── */
    const [filters, setFilters] = useState({
        search: '',
        ouvrage: 'all',
        etat: 'all',
        commune: 'all',
        status: 'all',
    });

    useEffect(() => { fetchData(); }, [fetchData]);
    useEffect(() => { fetchStations(); }, [fetchStations]);

    useEffect(() => {
        if (selectedRecord && !isNewRecord) setFormData({ ...selectedRecord });
    }, [selectedRecord, isNewRecord]);

    /* ── KPIs ── */
    const kpis = useMemo(() => {
        const total = data.length;
        const bon = data.filter(d => d.etat_detaille === 'Bon').length;
        const surveiller = data.filter(d => d.etat_detaille === 'À surveiller').length;
        const critique = data.filter(d => d.etat_detaille === 'Critique' || d.etat_detaille === 'Hors service').length;
        return { total, bon, surveiller, critique };
    }, [data]);

    /* ── Filtrage côté client ── */
    const filtered = useMemo(() => {
        return data.filter(row => {
            const s = filters.search.toLowerCase();
            if (s && ![row.nom_sr, row.commune, row.adresse, row.equipement, row.ouvrage]
                .some(v => (v || '').toLowerCase().includes(s))) return false;
            if (filters.ouvrage !== 'all' && row.ouvrage !== filters.ouvrage) return false;
            if (filters.etat !== 'all' && row.etat_detaille !== filters.etat) return false;
            if (filters.commune !== 'all' && row.commune !== filters.commune) return false;
            if (filters.status !== 'all' && row.status !== filters.status) return false;
            return true;
        });
    }, [data, filters]);

    /* ── Communes uniques ── */
    const communes = useMemo(() =>
        [...new Set(data.map(d => d.commune).filter(Boolean))].sort()
        , [data]);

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
                await uniteApi.storeDiagnostic(formData);
                alert('✅ Diagnostic enregistré avec succès');
            } else {
                await uniteApi.updateDiagnostic(selectedRecord.id, formData);
                alert('✅ Diagnostic mis à jour avec succès');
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

    /* ── Colonnes du tableau ── */
    const columns = [
        { label: 'Nom de la SR', key: 'nom_sr', render: v => <span className="font-black text-slate-900">{v}</span> },
        { label: 'Commune', key: 'commune', render: v => v || '—' },
        { label: 'Adresse', key: 'adresse', render: v => v || '—' },
        {
            label: 'Ouvrage', key: 'ouvrage', render: v => (
                <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold">{v || '—'}</span>
            )
        },
        { label: 'Équipements', key: 'equipement', render: v => v || '—' },
        {
            label: 'Quantité', key: 'quantite', render: v => (
                <span className="font-black text-slate-800 tabular-nums">{v ?? 0}</span>
            )
        },
        {
            label: 'Caractéristiques / Marque', key: 'caracteristiques_marque', render: v =>
                v ? <span className="text-slate-600 text-xs">{v.length > 50 ? v.slice(0, 50) + '…' : v}</span> : '—'
        },
        { label: 'État détaillé', key: 'etat_detaille', render: v => <EtatBadge value={v} /> },
        { label: 'Statut', key: 'status', render: v => <StatusBadge status={v} /> },
    ];

    const selectClass = `bg-white border-2 border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold
        focus:border-violet-400 focus:ring-4 focus:ring-violet-400/10 transition-all outline-none shadow-sm appearance-none`;

    return (
        <div className="min-h-screen bg-slate-50 pb-16">

            {/* ─── Header ─────────────────────────────────────────── */}
            <header className="bg-white border-b border-slate-200">
                <div className="max-w-[1600px] mx-auto px-8 py-8">

                    {/* Title row */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-5">
                            <div className="p-4 rounded-3xl shadow-lg ring-4 ring-violet-50 bg-violet-600">
                                <ClipboardList className="text-white w-8 h-8" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                                    Diagnostic <span className="text-violet-600">SR</span>
                                </h1>
                                <p className="text-slate-500 font-medium mt-1">
                                    Inventaire technique et état des équipements
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleAdd}
                            className="flex items-center gap-3 px-7 py-4 bg-violet-600 text-white rounded-[2rem]
                                font-black hover:bg-violet-700 transition-all shadow-xl shadow-violet-200
                                hover:scale-105 active:scale-95"
                        >
                            <Plus size={20} />
                            Ajouter un diagnostic
                        </button>
                    </div>

                    {/* KPI Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-10">
                        <KpiCard
                            icon={Layers}
                            label="Total équipements diagnostiqués"
                            value={kpis.total}
                            colorClass="text-violet-600"
                            bgClass="bg-violet-50"
                        />
                        <KpiCard
                            icon={CheckCircle2}
                            label="En bon état"
                            value={kpis.bon}
                            colorClass="text-emerald-600"
                            bgClass="bg-emerald-50"
                        />
                        <KpiCard
                            icon={AlertTriangle}
                            label="À surveiller"
                            value={kpis.surveiller}
                            colorClass="text-amber-600"
                            bgClass="bg-amber-50"
                        />
                        <KpiCard
                            icon={XCircle}
                            label="Critique / Hors service"
                            value={kpis.critique}
                            colorClass="text-red-600"
                            bgClass="bg-red-50"
                        />
                    </div>
                </div>
            </header>

            {/* ─── Body ───────────────────────────────────────────── */}
            <div className="max-w-[1600px] mx-auto px-8 py-8 space-y-6">

                {/* ── Filter Bar ── */}
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center gap-3 mb-5">
                        <SlidersHorizontal size={18} className="text-violet-500" />
                        <span className="text-sm font-black text-slate-700 uppercase tracking-widest">Filtres</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">

                        {/* Search */}
                        <div className="relative lg:col-span-2">
                            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Rechercher SR, commune, équipement..."
                                value={filters.search}
                                onChange={e => setFilter('search', e.target.value)}
                                className="w-full pl-10 pr-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl
                                    text-sm font-bold focus:border-violet-400 focus:ring-4 focus:ring-violet-400/10
                                    transition-all outline-none"
                            />
                        </div>

                        {/* Ouvrage */}
                        <div className="relative">
                            <select
                                value={filters.ouvrage}
                                onChange={e => setFilter('ouvrage', e.target.value)}
                                className={selectClass + ' w-full pr-8'}
                            >
                                <option value="all">Tous les ouvrages</option>
                                {OUVRAGES.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                        </div>

                        {/* État */}
                        <div className="relative">
                            <select
                                value={filters.etat}
                                onChange={e => setFilter('etat', e.target.value)}
                                className={selectClass + ' w-full pr-8'}
                            >
                                <option value="all">Tous les états</option>
                                {Object.keys(ETAT_CONFIG).map(e => (
                                    <option key={e} value={e}>{e}</option>
                                ))}
                            </select>
                        </div>

                        {/* Commune */}
                        <div className="relative">
                            <select
                                value={filters.commune}
                                onChange={e => setFilter('commune', e.target.value)}
                                className={selectClass + ' w-full pr-8'}
                            >
                                <option value="all">Toutes les communes</option>
                                {communes.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Active filters pills */}
                    {(filters.search || filters.ouvrage !== 'all' || filters.etat !== 'all' || filters.commune !== 'all') && (
                        <div className="flex items-center gap-2 mt-4 flex-wrap">
                            <span className="text-xs text-slate-400 font-bold">Actifs :</span>
                            {filters.search && (
                                <span className="px-3 py-1 bg-violet-100 text-violet-700 text-xs font-black rounded-full">
                                    🔍 "{filters.search}"
                                </span>
                            )}
                            {filters.ouvrage !== 'all' && (
                                <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-black rounded-full">
                                    📐 {filters.ouvrage}
                                </span>
                            )}
                            {filters.etat !== 'all' && (
                                <span className="px-3 py-1 bg-rose-100 text-rose-700 text-xs font-black rounded-full">
                                    ⚡ {filters.etat}
                                </span>
                            )}
                            {filters.commune !== 'all' && (
                                <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-black rounded-full">
                                    📍 {filters.commune}
                                </span>
                            )}
                            <button
                                onClick={() => setFilters({ search: '', ouvrage: 'all', etat: 'all', commune: 'all', status: 'all' })}
                                className="px-3 py-1 bg-slate-100 text-slate-500 text-xs font-black rounded-full hover:bg-slate-200 transition-colors"
                            >
                                × Effacer tout
                            </button>
                        </div>
                    )}
                </div>

                {/* ── Résultat count ── */}
                {!loading && (
                    <div className="flex items-center gap-2 px-1">
                        <span className="text-sm font-bold text-slate-500">
                            {filtered.length} enregistrement{filtered.length !== 1 ? 's' : ''}
                        </span>
                        {filtered.length !== data.length && (
                            <span className="text-xs text-slate-400">
                                (filtré sur {data.length} total)
                            </span>
                        )}
                    </div>
                )}

                {/* ── Table ── */}
                {!loading ? (
                    <div className="bg-white rounded-[32px] shadow-sm border border-slate-200 overflow-hidden">
                        <DataTable
                            data={filtered}
                            columns={columns}
                            selectable={true}
                            onSelectRow={setSelectedRecord}
                            selectedRowId={selectedRecord?.id}
                            accentColor="violet"
                            emptyMessage={
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="w-16 h-16 bg-violet-50 rounded-full flex items-center justify-center mb-4">
                                        <ClipboardList className="text-violet-300 w-8 h-8" />
                                    </div>
                                    <p className="text-lg font-black text-slate-300 tracking-tight">Aucun diagnostic trouvé</p>
                                    <p className="text-sm text-slate-400 font-medium mt-1">
                                        {data.length === 0
                                            ? 'Cliquez sur "Ajouter un diagnostic" pour commencer'
                                            : 'Modifiez les filtres de recherche'}
                                    </p>
                                </div>
                            }
                        />
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center p-24 bg-white rounded-[32px] border border-slate-200">
                        <div className="w-14 h-14 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mb-5" />
                        <p className="text-slate-500 font-black animate-pulse uppercase tracking-widest text-xs">
                            Chargement des données...
                        </p>
                    </div>
                )}
            </div>

            {/* ─── Side Panel Form ─────────────────────────────────── */}
            {selectedRecord && formData && (
                <RecordDetailPanel
                    record={selectedRecord}
                    onClose={() => { setSelectedRecord(null); setIsNewRecord(false); }}
                    onStatusChange={() => fetchData()}
                    onSave={handleSave}
                    model="U2SrDiagnostic"
                    isLocked={isRecordLocked(selectedRecord.status)}
                >
                    <SrDiagnosticForm
                        formData={formData}
                        setFormData={setFormData}
                        isLocked={isRecordLocked(selectedRecord.status)}
                        stations={stations || []}
                    />
                </RecordDetailPanel>
            )}
        </div>
    );
};

export default SrDiagnostic;
