import React, { useMemo } from 'react';
import {
    LayoutDashboard,
    Database,
    DollarSign,
    FileText,
    CheckCircle,
    TrendingUp,
    TrendingDown,
    Zap,
    Wrench,
    Users,
    AlertCircle,
    Activity,
    Filter,
    Calendar,
    ChevronRight,
    PieChart as PieChartIcon,
    BarChart as BarChartIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUnite } from '../../context/UniteContext';
import { useUniteDashboardQuery, useUniteTrendsQuery } from '../../hooks/useUniteQueries';
import GlobalFilters from '../../components/dashboard/GlobalFilters';
import BarChartComponent from '../../components/charts/BarChartComponent';
import PieChartComponent from '../../components/charts/PieChartComponent';
import ErrorState from '../../components/dashboard/ErrorState';
import RefreshButton from '../../components/dashboard/RefreshButton';
import ExportActions from '../../components/dashboard/ExportActions';
import { KpiCardSkeleton, ChartSkeleton } from '../../components/ui/DashboardSkeletons';
import { fadeIn, containerVariants, hoverScale, slideUp } from '../../utils/animations';

const UniteDashboard = () => {
    const { filters, updateFilters } = useUnite();

    const {
        data: stats,
        isLoading: loading,
        isError,
        error,
        refetch
    } = useUniteDashboardQuery(filters);

    const {
        data: prevStats,
        isLoading: loadingTrends
    } = useUniteTrendsQuery(filters);

    const calculateTrend = (current, previous) => {
        if (!previous || previous === 0) return null;
        return parseFloat(((current - previous) / previous * 100).toFixed(1));
    };

    const trends = useMemo(() => {
        if (!stats?.summary || !prevStats?.summary) return {};
        return {
            cost: calculateTrend(stats.summary.total_operating_cost, prevStats.summary.total_operating_cost),
            vol: calculateTrend(stats.summary.collection_volume, prevStats.summary.collection_volume),
            staff: calculateTrend(stats.summary.staff_total, prevStats.summary.staff_total),
            equip: calculateTrend(stats.summary.equipment_availability, prevStats.summary.equipment_availability)
        };
    }, [stats, prevStats]);

    const costByCategoryData = useMemo(() => {
        if (!stats?.costs?.by_category) return [];
        const cat = stats.costs.by_category;
        return [
            { name: 'Personnel', value: cat.personnel, color: '#6366f1' },
            { name: 'Énergie', value: cat.energy, color: '#f59e0b' },
            { name: 'Maintenance', value: cat.maintenance, color: '#3b82f6' },
            { name: 'Produits Chimiques', value: cat.chemicals, color: '#10b981' },
            { name: 'Autres', value: cat.other, color: '#94a3b8' }
        ].filter(i => (i.value || 0) > 0);
    }, [stats]);

    const costBySourceData = useMemo(() => {
        if (!stats?.costs?.by_source) return [];
        const src = stats.costs.by_source;
        return [
            { name: 'STEP', total: src.step || 0 },
            { name: 'SR', total: src.sr || 0 },
            { name: 'Centres', total: src.centres || 0 }
        ];
    }, [stats]);

    const ratioData = useMemo(() => {
        if (!stats?.ratios) return [];
        const r = stats.ratios;
        return [
            { name: 'R1 (STEP)', value: r.r1 || 0 },
            { name: 'R2 (SR)', value: r.r2 || 0 },
            { name: 'R3 (Centres)', value: r.r3 || 0 }
        ];
    }, [stats]);

    if (isError) return <ErrorState message={error?.message || "Erreur de chargement des données"} onRetry={refetch} />;

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="min-h-screen bg-slate-50/50 pb-20"
        >
            {/* Header section with Glassmorphism */}
            <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
                <div className="max-w-[1600px] mx-auto px-6 py-6 lg:px-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <div className="bg-emerald-600 p-3.5 rounded-2xl shadow-xl shadow-emerald-200/50 rotate-3 transition-transform hover:rotate-0">
                            <LayoutDashboard className="text-white w-7 h-7" strokeWidth={2.5} />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-0.5">
                                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Executive Dashboard</h1>
                                <span className="bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase px-2 py-0.5 rounded-full tracking-widest border border-emerald-200">Unité</span>
                            </div>
                            <p className="text-slate-500 font-medium text-sm flex items-center gap-2">
                                <Activity className="w-4 h-4 text-emerald-500" />
                                Monitoring en temps réel des performances opérationnelles
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 backdrop-blur-sm bg-slate-100/50 p-2 rounded-2xl border border-slate-200">
                        <RefreshButton onClick={() => refetch()} loading={loading} />
                        <div className="w-px h-8 bg-slate-200 mx-1"></div>
                        <ExportActions disabled={loading} />
                    </div>
                </div>
            </header>

            <main className="max-w-[1600px] mx-auto p-6 lg:p-10 space-y-10">
                {/* Filters Section */}
                <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/60 transition-all hover:shadow-md">
                    <div className="flex items-center gap-3 mb-6 text-slate-900 font-black text-lg">
                        <Filter className="w-5 h-5 text-emerald-500" />
                        <span>Filtres de Période</span>
                    </div>
                    <GlobalFilters filters={filters} onFilterChange={updateFilters} />
                </section>

                {/* Executive Summary Cards */}
                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {loading || !stats ? (
                        [...Array(4)].map((_, i) => <KpiCardSkeleton key={i} />)
                    ) : (
                        <>
                            <DashboardCard
                                title="Coût Total Exploitation"
                                value={`${(stats?.summary?.total_operating_cost || 0).toLocaleString()} DA`}
                                trend={trends.cost}
                                icon={DollarSign}
                                color="emerald"
                                subtitle="Total consolidé (STEP+SR+Centres)"
                            />
                            <DashboardCard
                                title="Volume Total Traité"
                                value={`${(stats?.summary?.collection_volume || 0).toLocaleString()} m³`}
                                trend={trends.vol}
                                icon={Database}
                                color="blue"
                                subtitle="Épuré, relevé et collecté"
                            />
                            <DashboardCard
                                title="Effectif Opérationnel"
                                value={stats?.summary?.staff_total || 0}
                                trend={trends.staff}
                                icon={Users}
                                color="indigo"
                                subtitle="CDI, DAIP & CTA"
                            />
                            <DashboardCard
                                title="Disponibilité Équipement"
                                value={`${stats?.summary?.equipment_availability || 0}%`}
                                trend={trends.equip}
                                icon={Wrench}
                                color="amber"
                                subtitle="Moyens d'intervention en service"
                                isPercentage
                            />
                        </>
                    )}
                </section>

                {/* Second Level: Financial and Operational Analysis */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Financial Breakdown */}
                    <motion.div variants={slideUp(0.1)} className="lg:col-span-8 bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200/60">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                                    <TrendingUp className="w-6 h-6 text-blue-500" />
                                    Analyse Financière
                                </h3>
                                <p className="text-slate-500 text-sm mt-1">Répartition des coûts par source et catégorie</p>
                            </div>
                            <div className="bg-blue-50 p-2 rounded-xl border border-blue-100">
                                <BarChartIcon className="w-5 h-5 text-blue-600" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                            <div className="h-[350px]">
                                <BarChartComponent
                                    title=""
                                    data={costBySourceData}
                                    xKey="name"
                                    bars={[{ dataKey: 'total', fill: '#3b82f6', name: 'Total (DA)' }]}
                                />
                            </div>
                            <div className="h-[350px]">
                                <PieChartComponent
                                    title=""
                                    data={costByCategoryData}
                                    colors={costByCategoryData.map(i => i.color)}
                                />
                            </div>
                        </div>
                    </motion.div>

                    {/* Operational Highlights */}
                    <motion.div variants={slideUp(0.2)} className="lg:col-span-4 space-y-6">
                        <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-[2rem] p-8 text-white shadow-xl shadow-emerald-100 flex flex-col justify-between h-full min-h-[400px]">
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-bold opacity-80">Efficacité Opérationnelle</h3>
                                    <Zap className="w-6 h-6 text-emerald-200 animate-pulse" />
                                </div>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between group cursor-default">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 transition-transform group-hover:scale-110">
                                                <TrendingUp className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium opacity-70">R1 (Cout STEP/m³)</p>
                                                <p className="text-2xl font-black">{stats?.ratios.r1 || 0} <span className="text-sm font-normal">DA/m³</span></p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between group cursor-default">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 transition-transform group-hover:scale-110">
                                                <Activity className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium opacity-70">R2 (Cout SR/m³)</p>
                                                <p className="text-2xl font-black">{stats?.ratios.r2 || 0} <span className="text-sm font-normal">DA/m³</span></p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between group cursor-default">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 transition-transform group-hover:scale-110">
                                                <Database className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium opacity-70">R3 (Cout Réseau/m³)</p>
                                                <p className="text-2xl font-black">{stats?.ratios.r3 || 0} <span className="text-sm font-normal">DA/m³</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-8 pt-6 border-t border-white/10">
                                <button className="w-full py-4 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-2xl font-bold flex items-center justify-center gap-3 transition-all border border-white/20 text-sm">
                                    Voir les rapports détaillés
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Third Level: Workflow & Resources */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Validation Workflow Tracking */}
                    <motion.div variants={fadeIn(3)} className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200/60 overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50/50 rounded-full blur-[80px] -mr-32 -mt-32"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                                        <CheckCircle className="w-6 h-6 text-emerald-500" />
                                        Workflow & Validation
                                    </h3>
                                    <p className="text-slate-500 text-sm mt-1">Avancement de la signature des modules</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-3xl font-black text-emerald-600">{stats?.workflow.global_completion}%</p>
                                    <p className="text-[10px] font-black uppercase tracking-tighter text-slate-400">Completion globale</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {stats?.workflow.modules.map((mod, idx) => (
                                    <div key={mod.module} className="group">
                                        <div className="flex justify-between items-center mb-1.5 px-1">
                                            <span className="text-sm font-bold text-slate-700">{mod.module}</span>
                                            <span className="text-sm font-black text-slate-900">{mod.signed}/{mod.total} <span className="text-slate-400 font-medium">( {mod.percentage}% )</span></span>
                                        </div>
                                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${mod.percentage}%` }}
                                                transition={{ duration: 1, delay: idx * 0.1 }}
                                                className={`h-full rounded-full ${mod.percentage === 100 ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'bg-emerald-400'}`}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    {/* Resources Summary (Staff & Equipment) */}
                    <motion.div variants={fadeIn(4)} className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200/60 flex flex-col justify-between">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-3 mb-8">
                                <Users className="w-6 h-6 text-indigo-500" />
                                Ressources & Moyens
                            </h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 transition-colors hover:bg-slate-100/50">
                                    <p className="text-xs font-bold text-slate-400 uppercase mb-3 tracking-widest">Effectifs (CDI)</p>
                                    <div className="flex items-center justify-between">
                                        <div className="text-3xl font-black text-indigo-600">{stats?.resources.staff.permanent || 0}</div>
                                        <div className="bg-indigo-100 p-2 rounded-xl">
                                            <Users className="w-5 h-5 text-indigo-600" />
                                        </div>
                                    </div>
                                </div>
                                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 transition-colors hover:bg-slate-100/50">
                                    <p className="text-xs font-bold text-slate-400 uppercase mb-3 tracking-widest">Contrats (DAIP/CTA)</p>
                                    <div className="flex items-center justify-between">
                                        <div className="text-3xl font-black text-violet-600">{(stats?.resources.staff.daip || 0) + (stats?.resources.staff.cta || 0)}</div>
                                        <div className="bg-violet-100 p-2 rounded-xl">
                                            <FileText className="w-5 h-5 text-violet-600" />
                                        </div>
                                    </div>
                                </div>
                                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 transition-colors hover:bg-slate-100/50">
                                    <p className="text-xs font-bold text-slate-400 uppercase mb-3 tracking-widest">Points Noirs Éliminés</p>
                                    <div className="flex items-center justify-between text-amber-600 font-bold">
                                        <div className="text-3xl font-black">{stats?.operations.points_noirs.eliminated || 0} <span className="text-sm font-medium text-slate-400">/ {stats?.operations.points_noirs.total || 0}</span></div>
                                        <div className="bg-amber-100 p-2 rounded-xl">
                                            <AlertCircle className="w-5 h-5" />
                                        </div>
                                    </div>
                                </div>
                                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 transition-colors hover:bg-slate-100/50">
                                    <p className="text-xs font-bold text-slate-400 uppercase mb-3 tracking-widest">Taux Disponibilité</p>
                                    <div className="flex items-center justify-between text-blue-600 font-bold">
                                        <div className="text-3xl font-black">{stats?.resources.equipment.availability_rate}%</div>
                                        <div className="bg-blue-100 p-2 rounded-xl">
                                            <Wrench className="w-5 h-5" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </main>
        </motion.div>
    );
};

const DashboardCard = ({ title, value, trend, icon: Icon, color, subtitle, isPercentage }) => {
    const colorClasses = {
        emerald: 'bg-emerald-500 shadow-emerald-100 border-emerald-200 text-emerald-600',
        blue: 'bg-blue-500 shadow-blue-100 border-blue-200 text-blue-600',
        indigo: 'bg-indigo-500 shadow-indigo-100 border-indigo-200 text-indigo-600',
        amber: 'bg-amber-500 shadow-amber-100 border-amber-200 text-amber-600'
    };

    return (
        <motion.div
            {...hoverScale}
            className="bg-white rounded-[2rem] p-7 border border-slate-200/60 shadow-sm relative overflow-hidden group"
        >
            <div className={`absolute top-0 right-0 w-32 h-32 opacity-5 rounded-full -mr-16 -mt-16 blur-2xl ${colorClasses[color].split(' ')[0]}`}></div>

            <div className="flex items-start justify-between mb-6">
                <div className={`p-3.5 rounded-2xl ${colorClasses[color]} bg-opacity-10 border transition-all group-hover:scale-110 group-hover:rotate-3`}>
                    <Icon className="w-6 h-6" strokeWidth={2.5} />
                </div>
                {trend !== null && (
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black tracking-tight border ${trend >= 0 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                        {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {Math.abs(trend)}%
                    </div>
                )}
            </div>

            <div className="space-y-1">
                <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-400">{title}</h3>
                <p className="text-3xl font-black text-slate-900 tracking-tight">{value}</p>
                <div className="flex items-center gap-2 pt-1">
                    <p className="text-xs font-medium text-slate-500 leading-tight">{subtitle}</p>
                </div>
            </div>
        </motion.div>
    );
};

export default UniteDashboard;
