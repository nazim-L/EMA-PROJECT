import React, { useMemo } from 'react';
import { LayoutDashboard, Database, DollarSign, FileText, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUnite } from '../../context/UniteContext';
import { useUniteDashboardQuery, useUniteTrendsQuery } from '../../hooks/useUniteQueries';
import useDashboardKPIs from '../../hooks/useDashboardKPIs';
import useReportData from '../../hooks/useReportData';
import KpiCard from '../../components/dashboard/KpiCard';
import GlobalFilters from '../../components/dashboard/GlobalFilters';
import BarChartComponent from '../../components/charts/BarChartComponent';
import PieChartComponent from '../../components/charts/PieChartComponent';
import ErrorState from '../../components/dashboard/ErrorState';
import RefreshButton from '../../components/dashboard/RefreshButton';
import ExportActions from '../../components/dashboard/ExportActions';
import { KpiCardSkeleton, ChartSkeleton } from '../../components/ui/DashboardSkeletons';
import UI_Skeleton from '../../components/ui/Skeleton';
import { fadeIn, containerVariants, hoverScale } from '../../utils/animations';

const UniteDashboard = () => {
    const { filters, updateFilters } = useUnite();

    // React Query for data fetching
    const {
        data: currentData,
        isLoading: isDashboardLoading,
        isError: isDashboardError,
        error: dashboardError,
        refetch
    } = useUniteDashboardQuery(filters);

    const {
        data: previousData,
        isLoading: isTrendsLoading
    } = useUniteTrendsQuery(filters);

    const loading = isDashboardLoading || isTrendsLoading;

    // Logic from useDashboardKPIs (needs minimal currentData for initialization)
    const { kpis, trends, filteredData } = useDashboardKPIs(
        currentData || { collecte: [], couts: [], pointsNoirs: [], sr: [] },
        previousData,
        filters
    );

    const reportData = useReportData(filteredData, kpis, trends, filters);

    // Charts data preparation (same but with memoization)
    const barChartData = useMemo(() => {
        if (!currentData) return [];
        return [
            { name: 'Collecte', records: filteredData.collecte.length, signed: filteredData.collecte.filter(r => r.status === 'signed').length },
            { name: 'Coûts', records: filteredData.couts.length, signed: filteredData.couts.filter(r => r.status === 'signed').length },
            { name: 'PN', records: filteredData.pointsNoirs.length, signed: filteredData.pointsNoirs.filter(r => r.status === 'signed').length },
            { name: 'SR', records: filteredData.sr.length, signed: filteredData.sr.filter(r => r.status === 'signed').length }
        ];
    }, [filteredData, currentData]);

    const pieChartData = useMemo(() => {
        if (!currentData) return [];
        const statusCounts = { draft: 0, submitted: 0, validated: 0, signed: 0, rejected: 0 };
        const allRecords = [...filteredData.collecte, ...filteredData.couts, ...filteredData.pointsNoirs, ...filteredData.sr];
        allRecords.forEach(r => statusCounts[r.status] !== undefined && statusCounts[r.status]++);
        return [
            { name: 'Brouillon', value: statusCounts.draft },
            { name: 'Soumis', value: statusCounts.submitted },
            { name: 'Validé', value: statusCounts.validated },
            { name: 'Signé', value: statusCounts.signed },
            { name: 'Rejeté', value: statusCounts.rejected }
        ].filter(item => item.value > 0);
    }, [filteredData, currentData]);

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="min-h-screen bg-slate-50"
        >
            <header className="bg-white p-10 border-b border-slate-200 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <motion.div variants={fadeIn(0)} className="flex items-center gap-5">
                        <div className="bg-emerald-500 p-3 rounded-2xl shadow-lg">
                            <LayoutDashboard className="text-white w-8 h-8" strokeWidth={2.5} />
                        </div>
                        <div>
                            <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                                Dashboard <span className="text-emerald-500">Unité</span>
                            </h1>
                            <p className="text-slate-600 font-medium text-lg mt-1">Vue d'ensemble des données consolidées</p>
                        </div>
                    </motion.div>

                    <motion.div variants={fadeIn(1)} className="flex items-center gap-4">
                        <ExportActions reportData={reportData} disabled={loading || isDashboardError} />
                        <div className="w-px h-10 bg-slate-200 mx-2 hidden md:block"></div>
                        <RefreshButton onClick={() => refetch()} loading={loading} />
                    </motion.div>
                </div>
            </header>

            <div className="p-10 space-y-8">
                <motion.div variants={fadeIn(2)}>
                    <GlobalFilters filters={filters} onFilterChange={updateFilters} />
                </motion.div>

                {isDashboardError && (
                    <motion.div variants={fadeIn(3)}>
                        <ErrorState message={dashboardError?.message || "Erreur de chargement"} onRetry={refetch} />
                    </motion.div>
                )}

                <motion.div
                    variants={containerVariants}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                >
                    {loading && !currentData ? (
                        [...Array(4)].map((_, i) => <KpiCardSkeleton key={i} />)
                    ) : (
                        <>
                            <motion.div variants={fadeIn(0)} {...hoverScale}>
                                <KpiCard title="Total Collecte" value={kpis.totalCollecte} subtitle="Enregistrements" icon={Database} color="emerald" trend={trends.collecteTrend} />
                            </motion.div>
                            <motion.div variants={fadeIn(1)} {...hoverScale}>
                                <KpiCard title="Total Coûts" value={`${kpis.totalCouts.toLocaleString()} DH`} subtitle="Montant total" icon={DollarSign} color="blue" trend={trends.coutsTrend} />
                            </motion.div>
                            <motion.div variants={fadeIn(2)} {...hoverScale}>
                                <KpiCard title="Total Rapports" value={kpis.totalRecords} subtitle="Tous modules" icon={FileText} color="amber" trend={trends.recordsTrend} />
                            </motion.div>
                            <motion.div variants={fadeIn(3)} {...hoverScale}>
                                <KpiCard title="Taux de Signature" value={`${kpis.signedPercentage}%`} subtitle={`${kpis.signedRecords} signés`} icon={CheckCircle} color="slate" trend={trends.signedTrend} />
                            </motion.div>
                        </>
                    )}
                </motion.div>

                {!loading || currentData ? (
                    <motion.div variants={fadeIn(4)} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <BarChartComponent
                            title="Rapports par Module"
                            data={barChartData}
                            xKey="name"
                            bars={[{ dataKey: 'records', fill: '#10b981', name: 'Total' }, { dataKey: 'signed', fill: '#3b82f6', name: 'Signés' }]}
                        />
                        <PieChartComponent
                            title="Distribution par Statut"
                            data={pieChartData}
                            colors={['#94a3b8', '#3b82f6', '#10b981', '#64748b', '#ef4444']}
                        />
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <ChartSkeleton />
                        <ChartSkeleton />
                    </div>
                )}

                {!loading || currentData ? (
                    <motion.div variants={fadeIn(5)} className="bg-white rounded-2xl p-6 border-2 border-slate-200 shadow-sm relative overflow-hidden">
                        {/* Micro-interaction: Subtle gradient overlay on quick stats */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                        <h3 className="text-lg font-black text-slate-900 mb-4">Statistiques Détaillées</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {[
                                { label: 'Collecte', val: kpis.totalCollecte, color: 'emerald' },
                                { label: 'Coûts', val: filteredData.couts.length, color: 'blue' },
                                { label: 'Points Noirs', val: filteredData.pointsNoirs.length, color: 'amber' },
                                { label: 'SR', val: filteredData.sr.length, color: 'slate' }
                            ].map((item, idx) => (
                                <motion.div
                                    key={item.label}
                                    whileHover={{ y: -5 }}
                                    className={`bg-${item.color}-50 p-4 rounded-xl border-2 border-${item.color}-200`}
                                >
                                    <p className={`text-xs font-bold text-${item.color}-700 uppercase mb-1`}>{item.label}</p>
                                    <p className={`text-2xl font-black text-${item.color}-900`}>{item.val}</p>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                ) : (
                    <UI_Skeleton className="h-40 w-full rounded-2xl" />
                )}
            </div>
        </motion.div>
    );
};

export default UniteDashboard;
