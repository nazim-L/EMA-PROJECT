import React, { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    LayoutDashboard, Database, DollarSign, FileText,
    CheckCircle, TrendingUp, TrendingDown, Zap, Wrench,
    Users, AlertCircle, Activity, Filter, ChevronRight,
    GitCompare, BarChart2, Layers, Radio, Settings2,
    Building2, Cpu, Network, Droplets, Eye, RefreshCcw,
    ArrowUpRight, ArrowDownRight, Minus, Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useUnite } from '../../context/UniteContext';
import { useUniteDashboardQuery, useUniteTrendsQuery } from '../../hooks/useUniteQueries';
import GlobalFilters from '../../components/dashboard/GlobalFilters';
import ComparisonChart, { COLORS } from '../../components/charts/ComparisonChart';
import ErrorState from '../../components/dashboard/ErrorState';
import RefreshButton from '../../components/dashboard/RefreshButton';
import ExportActions from '../../components/dashboard/ExportActions';
import { KpiCardSkeleton, ChartSkeleton } from '../../components/ui/DashboardSkeletons';
import { fadeIn, containerVariants, hoverScale, slideUp } from '../../utils/animations';
import uniteApi from '../../services/unite.api';
import BilanExplorer from './BilanExplorer';

// ─── Comparison Topics ────────────────────────────────────────────────────────

const COMPARISON_TOPICS = [
    {
        id: 'costs_by_source',
        label: 'Coûts par Source',
        icon: DollarSign,
        color: 'emerald',
        description: 'Comparer STEP, SR et Centres',
        getBars: () => [
            { dataKey: 'step', name: 'STEP', fill: COLORS[0] },
            { dataKey: 'sr', name: 'SR', fill: COLORS[1] },
            { dataKey: 'centres', name: 'Centres', fill: COLORS[2] },
        ],
        getData: (trends) => trends,
        xKey: 'month',
    },
    {
        id: 'total_cost_trend',
        label: 'Évolution Coût Total',
        icon: TrendingUp,
        color: 'blue',
        description: 'Tendance sur 6 mois',
        getBars: () => [
            { dataKey: 'total', name: 'Total (DA)', fill: COLORS[1] },
        ],
        getData: (trends) => trends,
        xKey: 'month',
    },
    {
        id: 'volumes',
        label: 'Volumes Traités',
        icon: Droplets,
        color: 'indigo',
        description: 'Épuré, Relevé, Collecté (m³)',
        getBars: () => [
            { dataKey: 'volume_epure', name: 'Épuré (m³)', fill: COLORS[0] },
            { dataKey: 'volume_releve', name: 'Relevé (m³)', fill: COLORS[1] },
            { dataKey: 'volume_collecte', name: 'Collecté (m³)', fill: COLORS[2] },
        ],
        getData: (trends) => trends,
        xKey: 'month',
    },
    {
        id: 'cost_vs_volume',
        label: 'Coût vs Volume',
        icon: GitCompare,
        color: 'amber',
        description: 'Efficience financière',
        getBars: () => [
            { dataKey: 'total', name: 'Coût Total (DA)', fill: COLORS[2] },
            { dataKey: 'volume_total', name: 'Volume Total (m³)', fill: COLORS[1] },
        ],
        getData: (trends) => trends?.map(t => ({
            ...t,
            volume_total: (t.volume_epure || 0) + (t.volume_releve || 0) + (t.volume_collecte || 0),
        })),
        xKey: 'month',
    },
];

// ─── Sub-Components ───────────────────────────────────────────────────────────

const TrendBadge = ({ value }) => {
    if (value === null || value === undefined) return null;
    const isPositive = value >= 0;
    const abs = Math.abs(value);
    if (abs === 0) return (
        <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-500">
            <Minus className="w-3 h-3" /> 0%
        </span>
    );
    return (
        <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black border ${isPositive ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
            {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {abs}%
        </span>
    );
};

const KpiCard = ({ title, value, subtitle, icon: Icon, color, trend, accentClass, onClick, active }) => {
    const colorMap = {
        emerald: { bg: 'bg-emerald-500', light: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', glow: 'shadow-emerald-100' },
        blue: { bg: 'bg-blue-500', light: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200', glow: 'shadow-blue-100' },
        indigo: { bg: 'bg-indigo-500', light: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200', glow: 'shadow-indigo-100' },
        amber: { bg: 'bg-amber-500', light: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200', glow: 'shadow-amber-100' },
        violet: { bg: 'bg-violet-500', light: 'bg-violet-50', text: 'text-violet-600', border: 'border-violet-200', glow: 'shadow-violet-100' },
        rose: { bg: 'bg-rose-500', light: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-200', glow: 'shadow-rose-100' },
    };
    const c = colorMap[color] || colorMap.emerald;

    return (
        <motion.div
            {...hoverScale}
            onClick={onClick}
            className={`relative overflow-hidden rounded-[1.5rem] p-6 border cursor-pointer transition-all duration-300
                ${active ? `bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 shadow-2xl ${c.glow}` : 'bg-white border-slate-200/80 shadow-sm hover:border-slate-300 hover:shadow-md'}`}
        >
            {/* Decorative blob */}
            <div className={`absolute -top-6 -right-6 w-28 h-28 rounded-full opacity-10 ${c.bg}`} />

            <div className="relative z-10">
                <div className="flex items-start justify-between mb-5">
                    <div className={`p-2.5 rounded-xl ${active ? 'bg-white/10' : c.light} transition-all`}>
                        <Icon className={`w-5 h-5 ${active ? 'text-white' : c.text}`} strokeWidth={2.5} />
                    </div>
                    <TrendBadge value={trend} />
                </div>

                <div className="space-y-1">
                    <p className={`text-[10px] font-black uppercase tracking-widest ${active ? 'text-slate-400' : 'text-slate-400'}`}>{title}</p>
                    <p className={`text-2xl font-black tracking-tight leading-tight ${active ? 'text-white' : 'text-slate-900'}`}>{value}</p>
                    <p className={`text-xs font-medium leading-snug ${active ? 'text-slate-400' : 'text-slate-500'}`}>{subtitle}</p>
                </div>
            </div>
        </motion.div>
    );
};

const SectionHeader = ({ icon: Icon, title, subtitle, color = 'emerald' }) => (
    <div className="flex items-center gap-4 mb-8">
        <div className={`p-3 rounded-2xl bg-${color}-50 border border-${color}-100`}>
            <Icon className={`w-5 h-5 text-${color}-600`} strokeWidth={2.5} />
        </div>
        <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">{title}</h2>
            {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
    </div>
);

const WorkflowBar = ({ mod, idx }) => (
    <div className="group">
        <div className="flex justify-between items-center mb-2 px-1">
            <span className="text-sm font-bold text-slate-700">{mod.module}</span>
            <div className="flex items-center gap-2">
                {mod.pending > 0 && (
                    <span className="text-[10px] font-black uppercase bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full">{mod.pending} en attente</span>
                )}
                <span className="text-sm font-black text-slate-900">
                    {mod.signed}/{mod.total}
                    <span className="text-slate-400 font-medium"> ({mod.percentage}%)</span>
                </span>
            </div>
        </div>
        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
            <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${mod.percentage}%` }}
                transition={{ duration: 1, delay: idx * 0.12, ease: 'easeOut' }}
                className={`h-full rounded-full ${mod.percentage === 100 ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]' : mod.percentage > 50 ? 'bg-emerald-400' : 'bg-amber-400'}`}
            />
        </div>
    </div>
);

// ─── Main Dashboard ───────────────────────────────────────────────────────────

const UniteDashboard = () => {
    const { filters, updateFilters } = useUnite();
    const [activeTopic, setActiveTopic] = useState('costs_by_source');
    const [showBilanExplorer, setShowBilanExplorer] = useState(false);

    const { data: stats, isLoading: loading, isError, error, refetch } = useUniteDashboardQuery(filters);
    const { data: prevStats, isLoading: loadingTrends } = useUniteTrendsQuery(filters);
    const { data: trendsData, isLoading: loadingTrendsChart } = useQuery({
        queryKey: ['unite-trends-chart', filters.month, filters.year],
        queryFn: async () => {
            const r = await uniteApi.fetchDashboardTrends({ month: filters.month, year: filters.year });
            return r.data?.trends || [];
        },
        placeholderData: (prev) => prev,
    });

    const calculateTrend = (curr, prev) => {
        if (!prev || prev === 0) return null;
        return parseFloat(((curr - prev) / prev * 100).toFixed(1));
    };

    const trends = useMemo(() => {
        if (!stats?.summary || !prevStats?.summary) return {};
        return {
            cost: calculateTrend(stats.summary.total_operating_cost, prevStats.summary.total_operating_cost),
            vol: calculateTrend(stats.summary.collection_volume, prevStats.summary.collection_volume),
            staff: calculateTrend(stats.summary.staff_total, prevStats.summary.staff_total),
            equip: calculateTrend(stats.summary.equipment_availability, prevStats.summary.equipment_availability),
            sr: calculateTrend(stats.operations?.sr_count, prevStats.operations?.sr_count),
            pn: null,
        };
    }, [stats, prevStats]);

    const costByCategoryData = useMemo(() => {
        if (!stats?.costs?.by_category) return [];
        const cat = stats.costs.by_category;
        return [
            { name: 'Personnel', value: cat.personnel || 0, color: '#6366f1' },
            { name: 'Énergie', value: cat.energy || 0, color: '#f59e0b' },
            { name: 'Maintenance', value: cat.maintenance || 0, color: '#3b82f6' },
            { name: 'Produits Chimiques', value: cat.chemicals || 0, color: '#10b981' },
            { name: 'Autres', value: cat.other || 0, color: '#94a3b8' },
        ].filter(i => i.value > 0);
    }, [stats]);

    const currentTopic = COMPARISON_TOPICS.find(t => t.id === activeTopic) || COMPARISON_TOPICS[0];
    const allBars = useMemo(() => currentTopic.getBars(), [currentTopic]);

    // series toggle: initialise with all keys; reset when topic changes
    const [selectedSeries, setSelectedSeries] = useState(() => allBars.map(b => b.dataKey));
    useEffect(() => {
        setSelectedSeries(currentTopic.getBars().map(b => b.dataKey));
    }, [activeTopic]);

    const toggleSeries = (key) => {
        setSelectedSeries(prev => {
            if (prev.includes(key)) {
                if (prev.length === 1) return prev; // keep at least 1
                return prev.filter(k => k !== key);
            }
            return [...prev, key];
        });
    };

    const activeBars = useMemo(
        () => allBars.filter(b => selectedSeries.includes(b.dataKey)),
        [allBars, selectedSeries]
    );

    const comparisonData = useMemo(() => {
        if (!trendsData) return [];
        return currentTopic.getData(trendsData);
    }, [trendsData, currentTopic]);

    if (isError) return <ErrorState message={error?.message || 'Erreur de chargement'} onRetry={refetch} />;

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-50 to-slate-100/50 pb-24"
        >
            {/* ─── Sticky Header ─────────────────────────────────────── */}
            <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-slate-200/80">
                <div className="max-w-[1680px] mx-auto px-6 py-3 lg:px-10 flex items-center justify-between gap-4">
                    {/* Brand */}
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl shadow-lg shadow-emerald-200/60 flex items-center justify-center rotate-3 hover:rotate-0 transition-transform">
                            <LayoutDashboard className="text-white w-5 h-5" strokeWidth={2.5} />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-lg font-black text-slate-900 tracking-tight">Executive Dashboard</h1>
                                <span className="bg-emerald-100 text-emerald-700 text-[9px] font-black uppercase px-2 py-0.5 rounded-full tracking-widest border border-emerald-200">Unité</span>
                            </div>
                            <p className="text-xs text-slate-400 font-medium flex items-center gap-1 mt-0.5">
                                <Activity className="w-3 h-3 text-emerald-400" />
                                Monitoring en temps réel
                            </p>
                        </div>
                    </div>

                    {/* Compact Period Picker + Actions */}
                    <div className="flex items-center gap-2">
                        {/* Month select */}
                        <div className="relative">
                            <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                            <select
                                value={filters.month}
                                onChange={e => updateFilters({ month: parseInt(e.target.value) })}
                                className="pl-7 pr-2 py-2 text-sm font-bold text-slate-700 bg-slate-100/80 border border-slate-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 outline-none appearance-none cursor-pointer hover:bg-slate-200/60 transition-colors"
                            >
                                {['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'].map((m, i) => (
                                    <option key={i + 1} value={i + 1}>{m}</option>
                                ))}
                            </select>
                        </div>
                        {/* Year select */}
                        <div className="relative">
                            <select
                                value={filters.year}
                                onChange={e => updateFilters({ year: parseInt(e.target.value) })}
                                className="px-3 py-2 text-sm font-bold text-slate-700 bg-slate-100/80 border border-slate-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 outline-none appearance-none cursor-pointer hover:bg-slate-200/60 transition-colors"
                            >
                                {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(y => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                        </div>
                        <div className="w-px h-6 bg-slate-200 mx-1" />
                        <RefreshButton onClick={() => refetch()} loading={loading} />
                        <ExportActions
                            stats={stats}
                            disabled={loading}
                            onGenerateBilan={() => setShowBilanExplorer(true)}
                        />
                    </div>
                </div>
            </header>

            <AnimatePresence>
                {showBilanExplorer && (
                    <BilanExplorer
                        onClose={() => setShowBilanExplorer(false)}
                        initialFilters={{ month: filters.month, year: filters.year }}
                    />
                )}
            </AnimatePresence>

            <main className="max-w-[1680px] mx-auto p-6 lg:p-10 space-y-8">


                {/* ─── 6 KPI Cards ───────────────────────────────────── */}
                <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                    {loading || !stats ? (
                        [...Array(6)].map((_, i) => <KpiCardSkeleton key={i} />)
                    ) : (<>
                        <KpiCard
                            title="Coût Total"
                            value={`${((stats?.summary?.total_operating_cost || 0) / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 0 })}K DA`}
                            subtitle="STEP + SR + Centres"
                            icon={DollarSign} color="emerald" trend={trends.cost}
                        />
                        <KpiCard
                            title="Coût STEP"
                            value={`${((stats?.costs?.by_source?.step || 0) / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 0 })}K DA`}
                            subtitle="Stations d'épuration"
                            icon={Cpu} color="blue"
                        />
                        <KpiCard
                            title="Coût SR"
                            value={`${((stats?.costs?.by_source?.sr || 0) / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 0 })}K DA`}
                            subtitle="Stations de relevage"
                            icon={Zap} color="amber"
                        />
                        <KpiCard
                            title="Coût Centres"
                            value={`${((stats?.costs?.by_source?.centres || 0) / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 0 })}K DA`}
                            subtitle="Frais centres opérationnels"
                            icon={Building2} color="indigo"
                        />
                        <KpiCard
                            title="Effectif Total"
                            value={stats?.summary?.staff_total || 0}
                            subtitle="CDI + DAIP + CTA"
                            icon={Users} color="violet" trend={trends.staff}
                        />
                        <KpiCard
                            title="Disponibilité"
                            value={`${stats?.summary?.equipment_availability || 0}%`}
                            subtitle="Moyens d'intervention"
                            icon={Wrench} color="rose" trend={trends.equip}
                        />
                    </>)}
                </section>

                {/* ─── Interactive Comparison Zone ───────────────────── */}
                <motion.section variants={slideUp(0.1)} className="bg-white rounded-[2rem] border border-slate-200/60 shadow-sm overflow-hidden">
                    {/* Topic Selector Header */}
                    <div className="p-6 lg:p-8 border-b border-slate-100">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-100">
                                    <GitCompare className="w-5 h-5 text-indigo-600" strokeWidth={2.5} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-black text-slate-900">Comparaison Interactive</h2>
                                    <p className="text-sm text-slate-500">Choisissez ce que vous voulez comparer sur les 6 derniers mois</p>
                                </div>
                            </div>
                        </div>

                        {/* Topic Tabs */}
                        <div className="flex flex-wrap gap-2">
                            {COMPARISON_TOPICS.map(topic => {
                                const Icon = topic.icon;
                                const isActive = activeTopic === topic.id;
                                const colorMap = {
                                    emerald: 'bg-emerald-500 border-emerald-500 text-white shadow-emerald-200',
                                    blue: 'bg-blue-500 border-blue-500 text-white shadow-blue-200',
                                    indigo: 'bg-indigo-500 border-indigo-500 text-white shadow-indigo-200',
                                    amber: 'bg-amber-500 border-amber-500 text-white shadow-amber-200',
                                };
                                return (
                                    <button
                                        key={topic.id}
                                        onClick={() => setActiveTopic(topic.id)}
                                        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-bold border transition-all duration-200 ${isActive
                                            ? `${colorMap[topic.color]} shadow-lg`
                                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-100'
                                            }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {topic.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* ── Series Toggle Pills ─────────────────────── */}
                        {allBars.length > 1 && (
                            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mr-1">
                                    Comparer :
                                </span>
                                {allBars.map(bar => {
                                    const isOn = selectedSeries.includes(bar.dataKey);
                                    const isLast = selectedSeries.length === 1 && isOn;
                                    return (
                                        <button
                                            key={bar.dataKey}
                                            onClick={() => toggleSeries(bar.dataKey)}
                                            title={isLast ? 'Au moins une série doit rester active' : (isOn ? 'Masquer' : 'Afficher')}
                                            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black border-2 transition-all duration-150 select-none
                                                ${isOn ? 'border-transparent text-white shadow-md scale-105' : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'}
                                                ${isLast ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                                            style={isOn ? { backgroundColor: bar.fill, boxShadow: `0 4px 14px ${bar.fill}55` } : {}}
                                        >
                                            <span
                                                className="w-2 h-2 rounded-full flex-shrink-0"
                                                style={{ backgroundColor: isOn ? 'rgba(255,255,255,0.75)' : bar.fill }}
                                            />
                                            <span className={!isOn ? 'line-through' : ''}>{bar.name}</span>
                                        </button>
                                    );
                                })}
                                <span className="ml-auto text-[10px] text-slate-300 font-bold tabular-nums">
                                    {selectedSeries.length}/{allBars.length} affiché{selectedSeries.length > 1 ? 'es' : 'e'}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Chart Area */}
                    <div className="p-6 lg:p-8 h-[420px]">
                        {loadingTrendsChart ? (
                            <div className="h-full flex items-center justify-center gap-3">
                                <RefreshCcw className="w-5 h-5 text-slate-300 animate-spin" />
                                <span className="text-slate-400 text-sm font-medium">Chargement des données...</span>
                            </div>
                        ) : (
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeTopic + selectedSeries.join(',')}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ duration: 0.18 }}
                                    className="h-full"
                                >
                                    <ComparisonChart
                                        data={comparisonData}
                                        bars={activeBars}
                                        xKey={currentTopic.xKey}
                                        title={currentTopic.label}
                                        subtitle={`${selectedSeries.length} série${selectedSeries.length > 1 ? 's' : ''} sur ${allBars.length}`}
                                        allowTypeSwitch={true}
                                    />
                                </motion.div>
                            </AnimatePresence>
                        )}
                    </div>
                </motion.section>

                {/* ─── Financial Breakdown + Operational Ratios ──────── */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                    {/* Pie: Cost by Category */}
                    <motion.div variants={slideUp(0.15)} className="lg:col-span-5 bg-white rounded-[2rem] p-8 border border-slate-200/60 shadow-sm">
                        <SectionHeader icon={Layers} title="Répartition des Coûts" subtitle="Distribution par catégorie" />
                        {loading || !stats ? <ChartSkeleton /> : (
                            costByCategoryData.length > 0 ? (
                                <div className="h-[280px]">
                                    <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                                        <PieChart>
                                            <Pie data={costByCategoryData} cx="50%" cy="50%" innerRadius={65} outerRadius={100} paddingAngle={3} dataKey="value">
                                                {costByCategoryData.map((entry, i) => (
                                                    <Cell key={i} fill={entry.color} stroke="none" />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                formatter={(v) => [`${v.toLocaleString()} DA`, '']}
                                                contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, fontWeight: 700, fontSize: 12 }}
                                            />
                                            <Legend wrapperStyle={{ fontSize: 12, fontWeight: 700, paddingTop: 12 }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex items-center justify-center h-[280px] text-slate-300 text-sm font-medium">Aucune donnée de coûts</div>
                            )
                        )}
                    </motion.div>

                    {/* Operational Efficiency Ratios */}
                    <motion.div variants={slideUp(0.2)} className="lg:col-span-7 bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2rem] p-8 text-white shadow-xl">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="text-lg font-black opacity-90">Ratios d'Efficience</h2>
                                <p className="text-sm text-slate-400 mt-0.5">Coût de traitement par m³ produit</p>
                            </div>
                            <div className="bg-white/10 p-2.5 rounded-xl border border-white/10">
                                <TrendingUp className="w-5 h-5 text-emerald-400" />
                            </div>
                        </div>

                        <div className="space-y-5">
                            {[
                                { label: 'R1 — STEP / Volume Épuré', key: 'r1', icon: Cpu, color: 'emerald' },
                                { label: 'R2 — SR / Volume Relevé', key: 'r2', icon: Zap, color: 'amber' },
                                { label: 'R3 — Centres / Vol. Collecté', key: 'r3', icon: Network, color: 'blue' },
                            ].map(({ label, key, icon: Icon, color }) => {
                                const val = stats?.ratios?.[key] || 0;
                                const max = 500;
                                const pct = Math.min((val / max) * 100, 100);
                                const colorMap = {
                                    emerald: { bar: 'bg-emerald-400', text: 'text-emerald-400', icon: 'bg-emerald-400/20' },
                                    amber: { bar: 'bg-amber-400', text: 'text-amber-400', icon: 'bg-amber-400/20' },
                                    blue: { bar: 'bg-blue-400', text: 'text-blue-400', icon: 'bg-blue-400/20' },
                                };
                                const c = colorMap[color];
                                return (
                                    <div key={key} className="group">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-xl ${c.icon} flex items-center justify-center`}>
                                                    <Icon className={`w-4 h-4 ${c.text}`} />
                                                </div>
                                                <span className="text-sm font-semibold text-slate-300">{label}</span>
                                            </div>
                                            <span className={`text-xl font-black ${c.text}`}>
                                                {val} <span className="text-xs font-normal text-slate-400">DA/m³</span>
                                            </span>
                                        </div>
                                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${pct}%` }}
                                                transition={{ duration: 1.2, ease: 'easeOut' }}
                                                className={`h-full rounded-full ${c.bar}`}
                                            />
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Volume Summary */}
                            <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-3 gap-3">
                                {[
                                    { label: 'Vol. Épuré', val: stats?.ratios ? null : 0, key: 'epure' },
                                    { label: 'Vol. Relevé', val: null, key: 'releve' },
                                    { label: 'Vol. Collecté', val: null, key: 'collecte' },
                                ].map(({ label }) => (
                                    <div key={label} className="bg-white/5 rounded-xl p-3 text-center border border-white/5">
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{label}</p>
                                        <p className="text-lg font-black text-white mt-1">—</p>
                                        <p className="text-[10px] text-slate-500">m³</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* ─── Workflow + Resources ───────────────────────────── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Validation Workflow */}
                    <motion.div variants={slideUp(0.25)} className="bg-white rounded-[2rem] p-8 border border-slate-200/60 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <SectionHeader icon={CheckCircle} title="Workflow de Validation" subtitle="Avancement des signatures par module" />
                            {!loading && stats && (
                                <div className="text-right flex-shrink-0">
                                    <p className="text-4xl font-black text-emerald-600">{stats?.workflow?.global_completion ?? '—'}%</p>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Complétion</p>
                                </div>
                            )}
                        </div>
                        {loading || !stats ? (
                            <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="h-10 bg-slate-100 rounded-xl animate-pulse" />)}</div>
                        ) : (
                            <div className="space-y-5">
                                {stats?.workflow?.modules?.map((mod, idx) => (
                                    <WorkflowBar key={mod.module} mod={mod} idx={idx} />
                                ))}
                            </div>
                        )}
                    </motion.div>

                    {/* Resources & Operations */}
                    <motion.div variants={slideUp(0.3)} className="bg-white rounded-[2rem] p-8 border border-slate-200/60 shadow-sm">
                        <SectionHeader icon={Users} title="Ressources & Opérations" subtitle="Effectifs, équipements et activité terrain" />
                        {loading || !stats ? (
                            <div className="grid grid-cols-2 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="h-24 bg-slate-100 rounded-2xl animate-pulse" />)}</div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { label: 'CDI (Permanents)', val: stats?.resources?.staff?.permanent || 0, icon: Users, bg: 'bg-indigo-50', text: 'text-indigo-600' },
                                    { label: 'DAIP / CTA', val: (stats?.resources?.staff?.daip || 0) + (stats?.resources?.staff?.cta || 0), icon: FileText, bg: 'bg-violet-50', text: 'text-violet-600' },
                                    { label: 'Équipements Total', val: stats?.resources?.equipment?.total || 0, icon: Wrench, bg: 'bg-blue-50', text: 'text-blue-600' },
                                    { label: 'En Panne', val: stats?.resources?.equipment?.panne || 0, icon: AlertCircle, bg: 'bg-rose-50', text: 'text-rose-600' },
                                    { label: 'Stations SR', val: stats?.operations?.sr_count || 0, icon: Zap, bg: 'bg-amber-50', text: 'text-amber-600' },
                                    { label: 'Points Noirs', val: stats?.operations?.points_noirs?.total || 0, icon: AlertCircle, bg: 'bg-slate-100', text: 'text-slate-600' },
                                ].map(({ label, val, icon: Icon, bg, text }) => (
                                    <div key={label} className={`${bg} rounded-2xl p-4 flex items-center gap-3 border border-white/80 transition-transform hover:-translate-y-0.5`}>
                                        <div className={`${text} p-2 rounded-xl bg-white/60`}>
                                            <Icon className="w-4 h-4" strokeWidth={2.5} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
                                            <p className={`text-2xl font-black ${text}`}>{val}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </div>

            </main>
        </motion.div>
    );
};

export default UniteDashboard;
