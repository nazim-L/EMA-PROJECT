import React, { useState, useEffect } from 'react';
import {
    Droplets, Zap, Activity, AlertTriangle,
    Loader2, Calendar, TrendingUp, DollarSign
} from 'lucide-react';
import apiSr from '../api/axios-sr';
import { KPICard, PerformanceChart, CostDistribution } from '../components/Dashboard/SrDashboardComponents';

const DashboardPage = () => {
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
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

    useEffect(() => {
        fetchDashboardData();
    }, [month, year]);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const [reportRes, srsRes] = await Promise.all([
                apiSr.get(`/monthly-report?month=${month}&year=${year}`),
                apiSr.get('/srs')
            ]);

            const report = reportRes.data.data;
            const srs = srsRes.data.data || srsRes.data;

            setData(report);

            const volume = (report.exploitations || []).reduce((acc, curr) => acc + (parseFloat(curr.volume_releve_m3) || 0), 0);
            const energy = (report.exploitations || []).reduce((acc, curr) => acc + (parseFloat(curr.energie_kwh) || 0), 0);
            const dechets = (report.exploitations || []).reduce((acc, curr) => acc + (parseFloat(curr.dechets_extraits_m3) || 0), 0);
            const costs = (report.costs || []).reduce((acc, curr) =>
                acc + (parseFloat(curr.cost_energy_da) || 0) +
                (parseFloat(curr.cost_maintenance_da) || 0) +
                (parseFloat(curr.cost_other_da) || 0), 0
            );

            setStats({
                totalVolume: volume,
                totalEnergy: energy,
                totalDechets: dechets,
                totalSrs: srs.length,
                activeSrs: srs.length - (report.shutdowns || []).length,
                totalCosts: costs
            });

        } catch (error) {
            console.error("Error fetching dashboard data", error);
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

    const costDistributionData = [
        { name: 'Énergie', value: (data.costs || []).reduce((acc, curr) => acc + (parseFloat(curr.cost_energy_da) || 0), 0) },
        { name: 'Maintenance', value: (data.costs || []).reduce((acc, curr) => acc + (parseFloat(curr.cost_maintenance_da) || 0), 0) },
        { name: 'Autres', value: (data.costs || []).reduce((acc, curr) => acc + (parseFloat(curr.cost_other_da) || 0), 0) },
    ].filter(i => i.value > 0);

    const COLORS = ['#004d40', '#0ea5e9', '#f59e0b'];

    const topStations = (data.exploitations || [])
        .sort((a, b) => (parseFloat(b.volume_releve_m3) || 0) - (parseFloat(a.volume_releve_m3) || 0))
        .slice(0, 5)
        .map(item => ({
            name: item.sr?.name?.split(' ').pop() || 'SR',
            volume: parseFloat(item.volume_releve_m3) || 0,
            energy: parseFloat(item.energie_kwh) || 0
        }));

    const efficiency = stats.totalVolume > 0 ? (stats.totalEnergy / stats.totalVolume).toFixed(3) : 0;

    return (
        <div className="space-y-8 animate-in fade-in duration-1000 pb-16">
            {/* Professional Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8 mt-4">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <span className="bg-[#004d40] text-white text-[10px] font-black px-3 py-1 rounded-full tracking-widest uppercase">Live Metrics</span>
                        <div className="flex gap-1">
                            <div className="w-1 h-1 bg-emerald-500 rounded-full animate-ping" />
                            <div className="w-1 h-1 bg-emerald-500 rounded-full" />
                        </div>
                    </div>
                    <h1 className="text-5xl font-black text-slate-800 tracking-tighter uppercase leading-none">
                        Stations Dashboard
                    </h1>
                </div>

                <div className="flex items-center gap-2 bg-white p-2 rounded-2xl shadow-2xl shadow-slate-200/50 border border-slate-100">
                    <Calendar className="w-4 h-4 text-slate-400 ml-4" />
                    <select
                        value={month}
                        onChange={(e) => setMonth(parseInt(e.target.value))}
                        className="bg-transparent border-none outline-none font-black text-[#004d40] px-3 py-2 text-sm uppercase tracking-tighter"
                    >
                        {Array.from({ length: 12 }, (_, i) => (
                            <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('fr-FR', { month: 'long' })}</option>
                        ))}
                    </select>
                    <div className="h-6 w-px bg-slate-200" />
                    <select
                        value={year}
                        onChange={(e) => setYear(parseInt(e.target.value))}
                        className="bg-transparent border-none outline-none font-black text-slate-400 px-4 py-2 text-sm tracking-tighter"
                    >
                        {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                </div>
            </div>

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
                        subtitle={`Répartition Volume (m³) vs Énergie (kWh) - ${new Date(0, month - 1).toLocaleString('fr-FR', { month: 'long' })}`}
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
                            {(data.shutdowns || []).length} Points Critiques
                        </span>
                    </div>

                    <div className="space-y-4 flex-1 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
                        {(data.shutdowns || []).length > 0 ? (data.shutdowns || []).map((sh, idx) => (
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
        </div>
    );
};

export default DashboardPage;
