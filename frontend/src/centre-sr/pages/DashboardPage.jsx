import React, { useState, useEffect } from 'react';
import {
    Droplets, Zap, Activity, AlertTriangle,
    Loader2, Calendar, TrendingUp, DollarSign,
    FileText, ArrowLeft
} from 'lucide-react';
import apiSr from '../../api/axios-sr';
import { format } from 'date-fns';
import { KPICard, PerformanceChart, CostDistribution } from '../components/Dashboard/SrDashboardComponents';
import ConsolidatedView from '../components/Reporting/ConsolidatedView';

const DashboardPage = () => {
    const [showConsolidated, setShowConsolidated] = useState(false);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [filterDate, setFilterDate] = useState(''); // New full date filter
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalVolume: 0,
        totalEnergy: 0,
        totalDechets: 0,
        activeSrs: 0,
        totalSrs: 0,
        totalCosts: 0
    });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, [month, year, filterDate]);

    const fetchDashboardData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [reportRes, srsRes] = await Promise.all([
                apiSr.get(`/monthly-report?month=${month}&year=${year}`),
                apiSr.get('/srs')
            ]);

            const report = reportRes.data.data;
            const srs = srsRes.data.data || srsRes.data;

            if (!report) throw new Error("Données du rapport non disponibles");

            setData(report);

            // Filter logic for full date
            const filterDataByDay = (arr) => {
                if (!filterDate) return arr || [];
                return (arr || []).filter(item =>
                    (item.submission_date && item.submission_date.startsWith(filterDate)) ||
                    (item.start_date && item.start_date.startsWith(filterDate))
                );
            };

            const filteredExploitations = filterDataByDay(report.exploitations);
            const filteredCosts = filterDataByDay(report.costs);
            const filteredShutdowns = filterDataByDay(report.shutdowns);

            const volume = filteredExploitations.reduce((acc, curr) => acc + (parseFloat(curr.volume_releve_m3) || 0), 0);
            const energy = filteredExploitations.reduce((acc, curr) => acc + (parseFloat(curr.energie_kwh) || 0), 0);
            const dechets = filteredExploitations.reduce((acc, curr) => acc + (parseFloat(curr.dechets_extraits_m3) || 0), 0);
            const costs = filteredCosts.reduce((acc, curr) =>
                acc + (parseFloat(curr.cost_energy_da) || 0) +
                (parseFloat(curr.cost_maintenance_da) || 0) +
                (parseFloat(curr.cost_other_da) || 0), 0
            );

            setStats({
                totalVolume: volume,
                totalEnergy: energy,
                totalDechets: dechets,
                totalSrs: srs.length,
                activeSrs: srs.length - filteredShutdowns.length,
                totalCosts: costs
            });

        } catch (error) {
            console.error("Error fetching dashboard data", error);
            setError("Impossible de charger les données. Veuillez réessayer.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center h-[60vh] gap-4">
                <Loader2 className="w-12 h-12 animate-spin text-[#004d40]" />
                <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] animate-pulse">Synchronisation des données opérationnelles...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col justify-center items-center h-[60vh] gap-4">
                <AlertTriangle className="w-12 h-12 text-rose-500" />
                <p className="text-slate-600 font-bold">{error}</p>
                <button
                    onClick={fetchDashboardData}
                    className="px-6 py-2 bg-[#004d40] text-white rounded-xl font-black text-xs uppercase"
                >
                    Réessayer
                </button>
            </div>
        );
    }

    if (!data) return null;

    // Filter logic helper
    const filterDataByDay = (arr) => {
        if (!filterDate) return arr || [];
        return (arr || []).filter(item =>
            (item.submission_date && item.submission_date.startsWith(filterDate)) ||
            (item.start_date && item.start_date.startsWith(filterDate))
        );
    };

    const safeFormatDate = (dateStr) => {
        try {
            if (!dateStr) return '--/--/----';
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return '--/--/----';
            return format(d, 'dd/MM/yyyy');
        } catch (e) {
            return '--/--/----';
        }
    };

    const displayExploitations = filterDataByDay(data?.exploitations);
    const displayCosts = filterDataByDay(data?.costs);
    const displayShutdowns = filterDataByDay(data?.shutdowns);

    // Chart Data Preparation - Safer implementation
    const costDistributionData = data && displayCosts ? [
        { name: 'Énergie', value: displayCosts.reduce((acc, curr) => acc + (parseFloat(curr.cost_energy_da) || 0), 0) },
        { name: 'Maintenance', value: displayCosts.reduce((acc, curr) => acc + (parseFloat(curr.cost_maintenance_da) || 0), 0) },
        { name: 'Autres', value: displayCosts.reduce((acc, curr) => acc + (parseFloat(curr.cost_other_da) || 0), 0) },
    ].filter(i => i.value > 0) : [];

    const COLORS = ['#004d40', '#0ea5e9', '#f59e0b'];

    const topStations = data && displayExploitations ? displayExploitations
        .sort((a, b) => (parseFloat(b.volume_releve_m3) || 0) - (parseFloat(a.volume_releve_m3) || 0))
        .slice(0, 5)
        .map(item => ({
            name: item.sr?.name?.split(' ').pop() || 'SR',
            volume: parseFloat(item.volume_releve_m3) || 0,
            energy: parseFloat(item.energie_kwh) || 0
        })) : [];

    const efficiency = stats.totalVolume > 0 ? (stats.totalEnergy / stats.totalVolume).toFixed(3) : 0;

    return (
        <div className="space-y-8 animate-in fade-in duration-1000 pb-16">
            {/* Professional Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => setShowConsolidated(!showConsolidated)}
                    className="flex items-center gap-2 px-6 py-3 bg-[#004d40] text-white font-black rounded-2xl hover:bg-[#003d33] transition-all shadow-lg hover:shadow-[#004d40]/20 hover:-translate-y-0.5"
                >
                    {showConsolidated ? (
                        <>
                            <ArrowLeft className="w-5 h-5" />
                            <span>Tableau de Bord</span>
                        </>
                    ) : (
                        <>
                            <FileText className="w-5 h-5" />
                            <span>Générer Bilan</span>
                        </>
                    )}
                </button>
                <div className="flex bg-white/50 backdrop-blur-md p-1.5 rounded-2xl border border-white/50 shadow-sm items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400 ml-2" />
                    <input
                        type="date"
                        value={filterDate}
                        onChange={(e) => {
                            const dateValue = e.target.value;
                            setFilterDate(dateValue);
                            if (dateValue) {
                                const d = new Date(dateValue);
                                setMonth(d.getMonth() + 1);
                                setYear(d.getFullYear());
                            }
                        }}
                        className="bg-transparent border-none outline-none font-black text-[#004d40] px-2 py-1 text-xs"
                    />
                    {!filterDate && (
                        <>
                            <div className="h-6 w-px bg-slate-200" />
                            <select
                                value={month}
                                onChange={(e) => setMonth(parseInt(e.target.value))}
                                className="bg-transparent border-none outline-none font-black text-[#004d40] px-2 py-1 text-xs uppercase"
                            >
                                {Array.from({ length: 12 }, (_, i) => (
                                    <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('fr-FR', { month: 'long' })}</option>
                                ))}
                            </select>
                            <div className="h-6 w-px bg-slate-200" />
                            <select
                                value={year}
                                onChange={(e) => setYear(parseInt(e.target.value))}
                                className="bg-transparent border-none outline-none font-black text-slate-400 px-2 py-1 text-xs"
                            >
                                {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </>
                    )}
                </div>
            </div>

            {showConsolidated ? (
                <ConsolidatedView
                    month={month}
                    year={year}
                    onBack={() => setShowConsolidated(false)}
                />
            ) : (
                <>
                    {/* KPI Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <KPICard label="Volume Total Relevé" value={stats.totalVolume.toLocaleString()} unit="m³" icon={Droplets} color="text-sky-500" bg="bg-sky-50" trend="+4.2%" />
                        <KPICard label="Consommation Énergie" value={stats.totalEnergy.toLocaleString()} unit="kWh" icon={Zap} color="text-amber-500" bg="bg-amber-50" trend="-1.8%" />
                        <KPICard label="Total Coûts SR" value={stats.totalCosts.toLocaleString()} unit="DA" icon={DollarSign} color="text-emerald-500" bg="bg-emerald-50" trend="ANALYSÉ" />
                        <KPICard label="Santé Infrastructure" value={`${stats.activeSrs}/${stats.totalSrs}`} unit="OK" icon={Activity} color="text-indigo-500" bg="bg-indigo-50" trend="OPÉRATIONNEL" />
                    </div>

                    {/* Main Analytical Content */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2">
                            <PerformanceChart
                                data={topStations}
                                title="Top 5 Performance Stations"
                                subtitle={filterDate ? `Données du ${safeFormatDate(filterDate)}` : `Répartition Volume (m³) vs Énergie (kWh) - ${new Date(year, month - 1).toLocaleString('fr-FR', { month: 'long' })}`}
                            />
                        </div>
                        <CostDistribution
                            data={costDistributionData}
                            colors={COLORS}
                            total={stats.totalCosts}
                        />
                    </div>

                    {/* Bottom Insight Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Real-time Shutdown Monitor */}
                        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-2xl flex flex-col">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="bg-rose-50 p-3 rounded-2xl">
                                        <AlertTriangle className="w-5 h-5 text-rose-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Status Monitoring</h3>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Alertes en temps réel</p>
                                    </div>
                                </div>
                                <span className="px-5 py-2 bg-rose-500 text-white rounded-full text-[10px] font-black uppercase shadow-lg shadow-rose-200">
                                    {displayShutdowns.length} Points Critiques
                                </span>
                            </div>

                            <div className="space-y-4 flex-1 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
                                {data && displayShutdowns && displayShutdowns.length > 0 ? displayShutdowns.map((sh, idx) => (
                                    <div key={idx} className="flex p-5 rounded-3xl border border-slate-100 hover:border-rose-200 hover:bg-rose-50 transition-all duration-300 group">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-extrabold text-slate-800 tracking-tight">{sh.sr?.name}</span>
                                                <span className="text-[9px] font-black bg-slate-100 text-slate-400 px-2 py-0.5 rounded uppercase">{sh.sr?.code}</span>
                                            </div>
                                            <p className="text-xs text-slate-500 font-medium italic group-hover:text-rose-600 transition-colors">{sh.reason}</p>
                                        </div>
                                        <div className="text-right flex flex-col justify-center">
                                            <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest mb-1">Reprise</span>
                                            <span className="text-xs font-black text-slate-800">{sh.estimated_restart_date || '-- / --'}</span>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="h-full flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-100 rounded-[2.5rem]">
                                        <Activity className="w-12 h-12 text-emerald-100 mb-4" />
                                        <p className="text-slate-300 font-bold uppercase tracking-widest text-xs">Infrastructure optimale (0 alertes)</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Efficiency Insight Engine */}
                        <div className="bg-[#004d40] p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-150 transition-transform duration-1000">
                                <Zap className="w-32 h-32 text-white" />
                            </div>

                            <div className="relative z-10 h-full flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="px-3 py-1 bg-amber-400 text-[#004d40] text-[10px] font-black rounded-lg uppercase tracking-widest">Efficiency AI</div>
                                        <span className="text-white/40 text-[10px] font-black uppercase tracking-widest">Operational Insights</span>
                                    </div>
                                    <h3 className="text-4xl font-black text-white leading-[0.9] tracking-tighter mb-8 italic">
                                        Analyse du <br /> Rendement Énergétique
                                    </h3>
                                </div>

                                <div className="grid grid-cols-2 gap-10 border-t border-white/10 pt-8 mt-8">
                                    <div className="space-y-1">
                                        <span className="text-[10px] font-black uppercase text-white/40 tracking-widest">Ratio Énergie</span>
                                        <div className="flex items-baseline gap-1 text-white">
                                            <span className="text-4xl font-black tracking-tighter">{efficiency}</span>
                                            <span className="text-[10px] font-bold text-amber-400">kWh / m³</span>
                                        </div>
                                    </div>
                                    <div className="space-y-1 text-right">
                                        <span className="text-[10px] font-black uppercase text-white/40 tracking-widest">Status du Mois</span>
                                        <div className="flex items-center justify-end gap-2 text-white mt-2">
                                            <div className={`w-3 h-3 rounded-full ${efficiency < 0.3 ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]' : 'bg-amber-400 shadow-[0_0_10px_#fbbf24]'}`} />
                                            <span className="text-lg font-black tracking-tighter uppercase">{efficiency < 0.3 ? 'Excellent' : 'À Surveiller'}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-10 bg-black/20 p-6 rounded-3xl border border-white/5">
                                    <p className="text-xs font-bold leading-relaxed text-slate-100/70">
                                        <span className="text-white">Note :</span> يظهر تحليل البيانات أن محطات الرفع تعمل بكفاءة {(100 - (efficiency * 100)).toFixed(0)}%.
                                        يوصى بمراجعة المحطات التي تتجاوز استهلاك 0.5 kWh لكل متر مكعب لتقليل تكاليف الطاقة.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default DashboardPage;
