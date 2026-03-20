import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    BarChart3, TrendingUp, TrendingDown, Award,
    AlertTriangle, RefreshCw, Calendar, ArrowRight,
    Users, Droplet, Zap, Search, PieChart, Filter,
    CheckCircle2, XCircle, Info, ChevronUp, ChevronDown, X
} from 'lucide-react';
import { getZoneComparison } from '../services/zoneDashboardService';

// ─── Metric Cell ─────────────────────────────────────────────────────────────
const MetricCell = ({ value, suffix, isBetterHigher = true, allValues = [] }) => {
    if (value === null || value === undefined) return <span className="text-slate-300">—</span>;

    const num = parseFloat(value);
    if (isNaN(num)) return <span className="text-slate-400">{value}</span>;

    const numericValues = Array.isArray(allValues)
        ? allValues.filter(v => v !== null && v !== undefined && !isNaN(parseFloat(v))).map(v => parseFloat(v))
        : [];

    let color = 'text-slate-700';
    let icon = null;

    if (numericValues.length > 1) {
        const max = Math.max(...numericValues);
        const min = Math.min(...numericValues);

        if (num === max && max !== min) {
            color = isBetterHigher ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold';
            if (isBetterHigher) icon = <TrendingUp className="w-3 h-3" />;
        } else if (num === min && max !== min) {
            color = isBetterHigher ? 'text-rose-600 font-bold' : 'text-emerald-600 font-bold';
            if (!isBetterHigher) icon = <TrendingDown className="w-3 h-3" />;
        }
    }

    return (
        <div className={`flex items-center justify-end gap-1.5 ${color}`}>
            <span className="tabular-nums font-semibold">{num.toLocaleString('fr-DZ')}</span>
            {suffix && <span className="text-[10px] opacity-60 font-normal">{suffix}</span>}
            {icon}
        </div>
    );
};

const MONTHS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

export default function ZoneComparison() {
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all'); // 'all', 'top', 'critical'
    const [sortConfig, setSortConfig] = useState({ key: 'unite_name', direction: 'asc' });

    const load = useCallback(async () => {
        setLoading(true); setError(null);
        try {
            const res = await getZoneComparison(month, year);
            setData(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error('ZoneComparison Load Error:', err);
            setError('Impossible de charger les données de comparaison.');
            setData([]);
        } finally {
            setLoading(false);
        }
    }, [month, year]);

    useEffect(() => { load(); }, [load]);

    // ✅ Handling Sorting Logic
    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    // ✅ Filtering & Sorting Workflow
    const processedData = useMemo(() => {
        if (!Array.isArray(data)) return [];

        let result = [...data];

        // 1. Text Search
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(u => (u?.unite_name || '').toLowerCase().includes(term));
        }

        // 2. Smart Filters
        if (filterType === 'top') {
            result = result.filter(u => (u.metrics?.taux_traitement || 0) >= 90);
        } else if (filterType === 'critical') {
            result = result.filter(u => (u.metrics?.points_noirs || 0) > 5 || (u.metrics?.taux_traitement || 0) < 50);
        }

        // 3. Sorting
        result.sort((a, b) => {
            let aVal, bVal;
            if (sortConfig.key === 'unite_name') {
                aVal = a.unite_name || '';
                bVal = b.unite_name || '';
            } else {
                aVal = a.metrics?.[sortConfig.key] ?? 0;
                bVal = b.metrics?.[sortConfig.key] ?? 0;
            }

            if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });

        return result;
    }, [data, searchTerm, filterType, sortConfig]);

    // ✅ Dynamic Metrics Set for high/low markers
    const metricsSet = useMemo(() => {
        const set = { reclamations: [], taux_traitement: [], volume_collecte: [], taux_curage: [], volume_sr: [], energie_sr: [], points_noirs: [] };
        processedData.forEach(u => {
            if (!u?.metrics) return;
            Object.keys(set).forEach(key => set[key].push(u.metrics[key]));
        });
        return set;
    }, [processedData]);

    const SortIcon = ({ colKey }) => {
        if (sortConfig.key !== colKey) return <div className="w-3 h-3 opacity-0 group-hover:opacity-40"><ChevronUp size={12} /></div>;
        return sortConfig.direction === 'asc' ? <ChevronUp size={14} className="text-blue-600" /> : <ChevronDown size={14} className="text-blue-600" />;
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6 space-y-6">

            {/* ── Analytical Header ──────────────── */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-200 text-white">
                            <BarChart3 className="w-7 h-7" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-slate-800 tracking-tight">Comparaison Analytique</h1>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full uppercase tracking-tighter">
                                    Niveau Zone
                                </span>
                                <span className="text-sm text-slate-400 font-medium whitespace-nowrap">
                                    {processedData.length} Unités affichées • {MONTHS_FR[month - 1]} {year}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {/* Month/Year Selectors */}
                        <div className="flex items-center gap-1 p-1 bg-slate-50 border border-slate-200 rounded-xl">
                            <select value={month} onChange={e => setMonth(+e.target.value)}
                                className="bg-white text-sm font-bold text-slate-700 px-3 py-1.5 rounded-lg outline-none cursor-pointer shadow-sm hover:border-slate-300 transition-all">
                                {MONTHS_FR.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
                            </select>
                            <select value={year} onChange={e => setYear(+e.target.value)}
                                className="bg-white text-sm font-bold text-slate-700 px-3 py-1.5 rounded-lg outline-none cursor-pointer shadow-sm hover:border-slate-300 transition-all">
                                {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>

                        <button onClick={load} disabled={loading}
                            className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-100 disabled:opacity-50">
                            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* ── Filter Bar ────────────────────── */}
                <div className="px-6 py-4 bg-slate-50/50 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
                        <button onClick={() => setFilterType('all')}
                            className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all border ${filterType === 'all' ? 'bg-slate-800 text-white border-slate-800 shadow-md' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}>
                            Toutes les Unités
                        </button>
                        <button onClick={() => setFilterType('top')}
                            className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-2 ${filterType === 'top' ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-white text-slate-500 border-slate-200 hover:text-emerald-600 hover:border-emerald-200'}`}>
                            <CheckCircle2 size={14} /> Top Performance
                        </button>
                        <button onClick={() => setFilterType('critical')}
                            className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-2 ${filterType === 'critical' ? 'bg-rose-600 text-white border-rose-600 shadow-md' : 'bg-white text-slate-500 border-slate-200 hover:text-rose-600 hover:border-rose-200'}`}>
                            <AlertTriangle size={14} /> Points Critiques
                        </button>
                    </div>

                    <div className="relative w-full md:w-80 group">
                        <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${searchTerm ? 'text-blue-500' : 'text-slate-400'}`} />
                        <input
                            type="text"
                            placeholder="Rechercher une unité..."
                            className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm group-hover:border-slate-300"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                        {searchTerm && (
                            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 rounded-md transition-colors text-slate-400">
                                <X size={14} />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {error && (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center gap-3 text-rose-700 animate-in fade-in slide-in-from-top-2">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                    <span className="text-sm font-bold">{error}</span>
                </div>
            )}

            {/* ── Main Data Table ────────────────── */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden min-h-[500px]">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                        <thead>
                            <tr className="bg-slate-50/80 backdrop-blur-sm border-b border-slate-200">
                                <th onClick={() => requestSort('unite_name')}
                                    className="text-left px-6 py-5 text-slate-500 font-extrabold uppercase tracking-widest text-[10px] sticky left-0 bg-slate-50 z-20 border-r border-slate-200 cursor-pointer group hover:bg-slate-100 transition-colors">
                                    <div className="flex items-center justify-between">
                                        <span>UNITÉ</span>
                                        <SortIcon colKey="unite_name" />
                                    </div>
                                </th>
                                {[
                                    { key: 'reclamations', label: 'Réclamations' },
                                    { key: 'taux_traitement', label: 'Traitement %' },
                                    { key: 'volume_collecte', label: 'Vol. Collecté' },
                                    { key: 'taux_curage', label: 'Taux Curage' },
                                    { key: 'volume_sr', label: 'Vol. SR (m³)' },
                                    { key: 'energie_sr', label: 'Énergie SR' },
                                    { key: 'points_noirs', label: 'Pts Noirs' }
                                ].map(col => (
                                    <th key={col.key} onClick={() => requestSort(col.key)}
                                        className="px-6 py-5 text-slate-500 font-extrabold uppercase tracking-widest text-[10px] text-right cursor-pointer group hover:bg-slate-100 transition-colors">
                                        <div className="flex items-center justify-end gap-2">
                                            <span>{col.label}</span>
                                            <SortIcon colKey={col.key} />
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="py-32 text-center bg-slate-50/20">
                                        <div className="relative mx-auto w-12 h-12">
                                            <div className="absolute inset-0 rounded-full border-4 border-slate-200"></div>
                                            <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>
                                        </div>
                                        <span className="text-slate-400 font-bold block mt-6 text-sm tracking-wide">Agrégation des statistiques...</span>
                                    </td>
                                </tr>
                            ) : processedData.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="py-32 text-center">
                                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                            <Search className="w-8 h-8 text-slate-200" />
                                        </div>
                                        <span className="text-slate-600 font-black block text-xl">Aucun résultat trouvé</span>
                                        <p className="text-slate-400 text-sm mt-1 max-w-xs mx-auto">
                                            Réajustez vos filtres ou sélectionnez une autre période pour consulter les performances.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                processedData.map((u, idx) => (
                                    <tr key={u.unite_id || idx} className="hover:bg-blue-50/30 transition-all group/row">
                                        <td className="px-6 py-4 font-bold text-slate-800 sticky left-0 bg-white group-hover/row:bg-blue-50/50 z-10 border-r border-slate-100 shadow-[2px_0_5px_rgba(0,0,0,0.02)]">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-[10px] transition-all
                                                    ${idx < 3 ? 'bg-blue-600 text-white shadow-md shadow-blue-100 scale-110' : 'bg-slate-100 text-slate-400'}`}>
                                                    {idx + 1}
                                                </div>
                                                <span className="truncate max-w-[150px]">{u.unite_name || 'Unité Inconnue'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <MetricCell value={u.metrics?.reclamations} allValues={metricsSet.reclamations} isBetterHigher={false} />
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <MetricCell value={u.metrics?.taux_traitement} suffix="%" allValues={metricsSet.taux_traitement} />
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <MetricCell value={u.metrics?.volume_collecte} suffix="m³" allValues={metricsSet.volume_collecte} />
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <MetricCell value={u.metrics?.taux_curage} suffix="%" allValues={metricsSet.taux_curage} />
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <MetricCell value={u.metrics?.volume_sr} suffix="m³" allValues={metricsSet.volume_sr} />
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <MetricCell value={u.metrics?.energie_sr} suffix="kWh" allValues={metricsSet.energie_sr} isBetterHigher={false} />
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <MetricCell value={u.metrics?.points_noirs} allValues={metricsSet.points_noirs} isBetterHigher={false} />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── Analytical Legend ──────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-start gap-3 shadow-sm">
                    <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
                        <TrendingUp size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-tighter">Performance Optimale</h4>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                            Mise en évidence automatique de l'unité ayant le meilleur score sur chaque indicateur spécifique.
                        </p>
                    </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-start gap-3 shadow-sm">
                    <div className="p-2 bg-rose-50 rounded-xl text-rose-600">
                        <TrendingDown size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-tighter">Points de Vigilance</h4>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                            Alerte visuelle pour les unités ayant la performance la plus basse, nécessitant une attention managériale.
                        </p>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-4 flex items-start gap-3 shadow-lg">
                    <div className="p-2 bg-slate-700/50 rounded-xl text-blue-400">
                        <Info size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-white uppercase tracking-tighter">Méthode de Calcul</h4>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                            Les moyennes et totaux sont calculés en temps réel sur la base des bilans mensuels validés par les directeurs d'unité.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
