import React, { useState, useEffect, useCallback } from 'react';
import {
    GitBranch, CheckCircle2, Clock, XCircle, FileText,
    ChevronDown, ChevronRight, AlertTriangle, RefreshCw,
    Building2, Layers, Calendar, Activity, TrendingUp,
    MapPin, Info
} from 'lucide-react';
import { getZoneFlux } from '../services/zoneDashboardService';

// ─── Status Config ──────────────────────────────────────────────────────────
const STATUS_CONFIG = {
    signed: {
        label: 'Signé',
        icon: CheckCircle2,
        bg: 'bg-emerald-100',
        text: 'text-emerald-700',
        border: 'border-emerald-300',
        dot: 'bg-emerald-500',
        ring: 'ring-emerald-200',
    },
    validated: {
        label: 'Validé',
        icon: CheckCircle2,
        bg: 'bg-blue-100',
        text: 'text-blue-700',
        border: 'border-blue-300',
        dot: 'bg-blue-500',
        ring: 'ring-blue-200',
    },
    submitted: {
        label: 'Soumis',
        icon: Clock,
        bg: 'bg-amber-100',
        text: 'text-amber-700',
        border: 'border-amber-300',
        dot: 'bg-amber-400',
        ring: 'ring-amber-200',
    },
    rejected: {
        label: 'Rejeté',
        icon: XCircle,
        bg: 'bg-rose-100',
        text: 'text-rose-700',
        border: 'border-rose-300',
        dot: 'bg-rose-500',
        ring: 'ring-rose-200',
    },
    draft: {
        label: 'Brouillon',
        icon: FileText,
        bg: 'bg-slate-100',
        text: 'text-slate-500',
        border: 'border-slate-300',
        dot: 'bg-slate-400',
        ring: 'ring-slate-200',
    },
};

// ─── StatusBadge ────────────────────────────────────────────────────────────
const StatusBadge = ({ status, size = 'sm' }) => {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.draft;
    const Icon = cfg.icon;
    const isSmall = size === 'sm';
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold border
            ${cfg.bg} ${cfg.text} ${cfg.border}
            ${isSmall ? 'text-xs' : 'text-sm'}`}
        >
            <Icon className={isSmall ? 'w-3 h-3' : 'w-4 h-4'} />
            {cfg.label}
        </span>
    );
};

// ─── Progress Bar ────────────────────────────────────────────────────────────
const ProgressBar = ({ pct }) => {
    const color = pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-400' : 'bg-rose-500';
    return (
        <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
            </div>
            <span className={`text-xs font-bold w-10 text-right ${pct >= 80 ? 'text-emerald-600' : pct >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                {pct}%
            </span>
        </div>
    );
};

// ─── Submission Row ──────────────────────────────────────────────────────────
const SubmissionRow = ({ sub }) => {
    const [showDetails, setShowDetails] = useState(false);
    const date = sub.date ? new Date(sub.date).toLocaleDateString('fr-DZ', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

    return (
        <div className={`border rounded-lg overflow-hidden transition-all ${STATUS_CONFIG[sub.status]?.border || 'border-slate-200'}`}>
            <button
                onClick={() => setShowDetails(p => !p)}
                className="w-full flex items-center justify-between px-4 py-2.5 bg-white hover:bg-slate-50 transition-colors text-left"
            >
                <div className="flex items-center gap-3">
                    {showDetails ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-xs font-mono font-semibold text-slate-700">{date}</span>
                    {sub.commune && (
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                            <MapPin className="w-3 h-3" /> {sub.commune}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 font-mono capitalize">{sub.source_level}</span>
                    <StatusBadge status={sub.status} />
                </div>
            </button>

            {showDetails && (
                <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 space-y-2">
                    {/* Rejection reason */}
                    {sub.status === 'rejected' && sub.rejection_reason && (
                        <div className="flex items-start gap-2 bg-rose-50 border border-rose-100 rounded-lg p-2.5">
                            <AlertTriangle className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-xs font-bold text-rose-700">Motif du rejet :</p>
                                <p className="text-xs text-rose-600 mt-0.5">{sub.rejection_reason}</p>
                            </div>
                        </div>
                    )}
                    {/* Key metrics */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                            { label: 'Réclamations', value: sub.nb_reclamations_total, unit: '' },
                            { label: 'Int. Préventives', value: sub.nb_interventions_preventives, unit: '' },
                            { label: 'Int. Curatives', value: sub.nb_interventions_curatives, unit: '' },
                            { label: 'Volume Collecté', value: sub.volume_collecte_m3, unit: 'm³' },
                        ].map(({ label, value, unit }) => (
                            <div key={label} className="bg-white rounded-lg border border-slate-200 px-3 py-2 text-center">
                                <p className="text-xs text-slate-400 truncate">{label}</p>
                                <p className="font-bold text-slate-800 text-sm mt-0.5">
                                    {value !== null && value !== undefined ? parseFloat(value).toLocaleString('fr-DZ') : '—'}
                                    {unit && <span className="text-xs text-slate-400 ml-1">{unit}</span>}
                                </p>
                            </div>
                        ))}
                    </div>
                    {sub.validated_at && (
                        <p className="text-xs text-slate-400 text-right">
                            Validé le : <span className="font-mono">{new Date(sub.validated_at).toLocaleString('fr-DZ')}</span>
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};

// ─── Centre Block ────────────────────────────────────────────────────────────
const CentreBlock = ({ centre }) => {
    const [open, setOpen] = useState(false);
    const cfg = STATUS_CONFIG[centre.overall_status] || STATUS_CONFIG.draft;

    return (
        <div className={`border rounded-xl overflow-hidden ${cfg.border}`}>
            {/* Centre header */}
            <button
                onClick={() => setOpen(p => !p)}
                className="w-full flex items-center justify-between px-4 py-3 bg-white hover:bg-slate-50 transition-colors text-left"
            >
                <div className="flex items-center gap-3">
                    {open ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
                    <Building2 className="w-4 h-4 text-indigo-400" />
                    <span className="font-semibold text-slate-800 text-sm">{centre.name}</span>
                    <span className="text-xs text-slate-400">{centre.submissions.length} soumission(s)</span>
                </div>
                <StatusBadge status={centre.overall_status} />
            </button>

            {/* Submissions list */}
            {open && (
                <div className="bg-slate-50 border-t border-slate-100 p-3 space-y-2">
                    {centre.submissions.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-4">Aucune soumission pour cette période.</p>
                    ) : (
                        centre.submissions.map(sub => <SubmissionRow key={sub.id} sub={sub} />)
                    )}
                </div>
            )}
        </div>
    );
};

// ─── Unité Block ─────────────────────────────────────────────────────────────
const UniteBlock = ({ unite, defaultOpen }) => {
    const [open, setOpen] = useState(defaultOpen);

    // Compute global status for this unité
    const allStatuses = unite.centres.map(c => c.overall_status);
    const hasRejected = allStatuses.some(s => s === 'rejected');
    const hasPending = allStatuses.some(s => s === 'submitted');
    const allSigned = allStatuses.length > 0 && allStatuses.every(s => s === 'signed');
    const allValidated = allStatuses.length > 0 && allStatuses.every(s => ['signed', 'validated'].includes(s));

    const uniteStatus = allSigned ? 'signed' : allValidated ? 'validated' : hasRejected ? 'rejected' : hasPending ? 'submitted' : 'draft';
    const cfg = STATUS_CONFIG[uniteStatus];

    return (
        <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            {/* Unité Header */}
            <button
                onClick={() => setOpen(p => !p)}
                className="w-full flex items-center justify-between px-5 py-4 bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 transition-colors text-left"
            >
                <div className="flex items-center gap-3">
                    {open
                        ? <ChevronDown className="w-5 h-5 text-slate-300" />
                        : <ChevronRight className="w-5 h-5 text-slate-300" />
                    }
                    <Layers className="w-5 h-5 text-blue-400" />
                    <div>
                        <p className="font-bold text-white text-sm">{unite.name}</p>
                        <p className="text-xs text-slate-400">{unite.centres.length} centre(s)</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="w-40 hidden md:block">
                        <ProgressBar pct={unite.completion_pct} />
                    </div>
                    <StatusBadge status={uniteStatus} size="md" />
                </div>
            </button>

            {/* Centres */}
            {open && (
                <div className="p-4 bg-slate-50 space-y-3">
                    {unite.centres.length === 0 ? (
                        <p className="text-sm text-slate-400 text-center py-6">Aucun centre actif pour cette unité.</p>
                    ) : (
                        unite.centres.map(centre => (
                            <CentreBlock key={centre.name} centre={centre} />
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

// ─── Summary Cards ────────────────────────────────────────────────────────────
const SummaryCard = ({ label, value, status, icon: Icon }) => {
    const cfg = STATUS_CONFIG[status] || { bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-400' };
    return (
        <div className={`rounded-xl border p-4 flex items-center gap-4 ${cfg.bg} border-transparent`}>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${cfg.dot} bg-opacity-20`}>
                <Icon className={`w-5 h-5 ${cfg.text}`} />
            </div>
            <div>
                <p className={`text-2xl font-extrabold ${cfg.text}`}>{value}</p>
                <p className="text-xs text-slate-500 font-medium">{label}</p>
            </div>
        </div>
    );
};

// ─── Main Page ───────────────────────────────────────────────────────────────
const MONTHS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

export default function ZoneFluxTracker() {
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [data, setData] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all'); // all | signed | validated | submitted | rejected

    const load = useCallback(async () => {
        setLoading(true); setError(null);
        try {
            const res = await getZoneFlux(month, year);
            setData(res.data || []);
            setSummary(res.summary || null);
        } catch (err) {
            console.error(err);
            setError('Impossible de charger le flux de données. Vérifiez votre connexion.');
        } finally {
            setLoading(false);
        }
    }, [month, year]);

    useEffect(() => { load(); }, [load]);

    // Filter centres by status
    const filteredData = data.map(unite => ({
        ...unite,
        centres: filter === 'all'
            ? unite.centres
            : unite.centres.filter(c => c.overall_status === filter),
    })).filter(unite => unite.centres.length > 0);

    const completionGlobal = summary?.total > 0
        ? Math.round(((summary.signed + summary.validated) / summary.total) * 100)
        : 0;

    return (
        <div className="min-h-screen bg-slate-50 p-6 space-y-5">

            {/* ── Header ──────────────────────── */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col lg:flex-row justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg">
                        <GitBranch className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-extrabold text-slate-800">Suivi du Flux de Données</h1>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Pipeline Centre → Unité — lecture seule — {MONTHS_FR[month - 1]} {year}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {/* Period */}
                    <div className="flex items-center gap-1.5 bg-slate-100 rounded-xl px-3 py-2">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <select value={month} onChange={e => setMonth(+e.target.value)}
                            className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer">
                            {MONTHS_FR.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
                        </select>
                        <select value={year} onChange={e => setYear(+e.target.value)}
                            className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer">
                            {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>

                    {/* Refresh */}
                    <button onClick={load} disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all disabled:opacity-50 shadow-sm">
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        Actualiser
                    </button>
                </div>
            </div>

            {/* ── Error ────────────────────────── */}
            {error && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3">
                    <AlertTriangle className="text-rose-500 w-5 h-5 mt-0.5 flex-shrink-0" />
                    <p className="text-rose-700 text-sm font-medium">{error}</p>
                </div>
            )}

            {/* ── Summary Cards ─────────────────── */}
            {summary && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <SummaryCard label="Total Soumissions" value={summary.total} status="draft" icon={Activity} />
                    <SummaryCard label="Signés" value={summary.signed} status="signed" icon={CheckCircle2} />
                    <SummaryCard label="Validés" value={summary.validated} status="validated" icon={CheckCircle2} />
                    <SummaryCard label="En Attente" value={summary.submitted} status="submitted" icon={Clock} />
                    <SummaryCard label="Rejetés" value={summary.rejected} status="rejected" icon={XCircle} />
                </div>
            )}

            {/* ── Global Completion Bar ─────────── */}
            {summary && summary.total > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
                    <TrendingUp className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                    <div className="flex-1">
                        <p className="text-xs font-bold text-slate-600 mb-1.5">Taux de complétion global — {MONTHS_FR[month - 1]} {year}</p>
                        <ProgressBar pct={completionGlobal} />
                    </div>
                </div>
            )}

            {/* ── Filter Tabs ───────────────────── */}
            <div className="flex gap-2 flex-wrap">
                {['all', 'signed', 'validated', 'submitted', 'rejected'].map(f => {
                    const label = f === 'all' ? 'Tous' : STATUS_CONFIG[f]?.label || f;
                    return (
                        <button key={f} onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all
                                ${filter === f
                                    ? 'bg-indigo-600 text-white border-indigo-700 shadow-md'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                }`}
                        >
                            {label}
                            {f !== 'all' && summary && (
                                <span className="ml-1.5 text-xs opacity-80">({summary[f] ?? 0})</span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* ── Main Content ──────────────────── */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-slate-200">
                    <RefreshCw className="w-10 h-10 text-indigo-500 animate-spin mb-3" />
                    <p className="text-slate-400 text-sm font-medium">Chargement du flux de données...</p>
                </div>
            ) : filteredData.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-slate-200">
                    <Info className="w-12 h-12 text-slate-200 mb-4" />
                    <h3 className="text-lg font-bold text-slate-500">Aucune donnée trouvée</h3>
                    <p className="text-sm text-slate-400 mt-1">
                        {filter !== 'all'
                            ? `Aucun centre avec le statut "${STATUS_CONFIG[filter]?.label || filter}" pour cette période.`
                            : 'Aucune donnée disponible pour ce mois.'}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredData.map((unite, idx) => (
                        <UniteBlock key={unite.id ?? unite.name} unite={unite} defaultOpen={idx === 0} />
                    ))}
                </div>
            )}
        </div>
    );
}
