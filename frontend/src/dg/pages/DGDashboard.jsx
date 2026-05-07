import React, { useState, useEffect } from 'react';
import { 
    Activity, Database, Coins, Trophy, CheckCircle2, 
    Skull, Target, Calendar, X, Download, 
    TrendingUp, TrendingDown, Eye, AlertTriangle, Zap, Wrench, Users,
    PieChart as PieChartIcon, ArrowUpRight, ArrowDownRight, Briefcase
} from 'lucide-react';
import { 
    ResponsiveContainer, AreaChart, Area, Cell, 
    Tooltip as RechartsTooltip, PieChart, Pie 
} from 'recharts';
import dgService from '../services/dgService';

// Premium KPI Card Component
const KPICard = ({ title, value, unit, trend, icon: Icon, colorClass, gradientClass, onClick, clickable, subtitle }) => {
    const isPositive = trend >= 0;
    const isCost = title.toLowerCase().includes('coût'); 
    const isGood = isCost ? !isPositive : isPositive;

    return (
        <div 
            onClick={onClick}
            className={`relative overflow-hidden bg-white/90 backdrop-blur-3xl p-6 rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl hover:shadow-${colorClass.replace('bg-', '')}/10 group hover:-translate-y-1 transition-all duration-500 ${clickable ? 'cursor-pointer ring-2 ring-transparent hover:ring-indigo-100' : ''}`}
        >
            <div className={`absolute -right-6 -top-6 w-32 h-32 ${gradientClass} opacity-[0.08] rounded-full blur-2xl group-hover:opacity-20 transition-opacity duration-700`}></div>
            
            <div className="flex justify-between items-start mb-4 relative z-10">
                <div className={`p-3 rounded-2xl ${colorClass} bg-opacity-10 backdrop-blur-sm border ${colorClass.replace('bg-', 'border-')}/20 text-${colorClass.replace('bg-', '')}`}>
                    <Icon className="w-6 h-6" />
                </div>
                {trend !== undefined && (
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isGood ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>
                        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {Math.abs(trend || 0).toFixed(1)}%
                    </div>
                )}
            </div>
            
            <div className="relative z-10">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center justify-between">
                    {title}
                    {clickable && <Eye className="w-3 h-3 text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />}
                </p>
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black tracking-tighter text-slate-800">
                        {value?.toLocaleString('fr-FR') || 0}
                    </span>
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">{unit}</span>
                </div>
                {subtitle && <p className="text-[10px] font-bold text-slate-400 mt-2">{subtitle}</p>}
            </div>
        </div>
    );
};

// Mini Sparkline Component
const Sparkline = ({ data, color }) => (
    <div className="h-10 w-24">
        <ResponsiveContainer width="100%" height="100%" minHeight={0}>
            <AreaChart data={data}>
                <defs>
                    <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={color} stopOpacity={0}/>
                    </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fillOpacity={1} fill={`url(#grad-${color})`} dot={false} isAnimationActive={false} />
            </AreaChart>
        </ResponsiveContainer>
    </div>
);


const DGDashboard = () => {
    const [period, setPeriod] = useState({ month: new Date().getMonth() + 1, year: new Date().getFullYear() });
    const [stats, setStats] = useState(null);
    const [ranking, setRanking] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showFinancials, setShowFinancials] = useState(false);

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 60000); // Live refresh every minute
        return () => clearInterval(interval);
    }, [period]);

    const fetchData = async () => {
        try {
            const [statsRes, rankingRes, alertsRes] = await Promise.all([
                dgService.getDashboardStats(period),
                dgService.getRanking(period),
                dgService.getAlerts(period).catch(() => ({ data: [] }))
            ]);
            
            setStats(statsRes.data?.kpis || null);
            setRanking(Array.isArray(rankingRes.data) ? rankingRes.data : []);
            setAlerts(Array.isArray(alertsRes.data) ? alertsRes.data : []);
        } catch (error) {
            console.error("Error fetching DG data", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading && !stats) return (
        <div className="flex flex-col items-center justify-center h-screen bg-slate-50 gap-4">
            <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-slate-200 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">Initialisation du Dashboard National...</p>
        </div>
    );

    const getMockSparkline = (score) => {
        return Array.from({length: 6}, (_, i) => ({ value: score - 15 + Math.random() * 30 }));
    };

    // Financial Data Simulation
    const financialData = [
        { name: 'Énergie', value: 45000000, icon: Zap, color: '#f59e0b' },
        { name: 'Personnel', value: 85000000, icon: Users, color: '#3b82f6' },
        { name: 'Maintenance', value: 32000000, icon: Wrench, color: '#10b981' }
    ];

    // Chart Data Generators
    const pnSeverityData = [
        { name: 'Critique', value: Math.floor((stats?.points_noirs?.value || 100) * 0.3), color: '#ef4444' }, // 30% Critical
        { name: 'Modéré', value: Math.floor((stats?.points_noirs?.value || 100) * 0.5), color: '#f59e0b' }, // 50% Moderate
        { name: 'Résolu (En veille)', value: Math.floor((stats?.points_noirs?.value || 100) * 0.2), color: '#10b981' } // 20% Resolved
    ];

    // Best and Worst
    const topZone = ranking[0];
    const worstZone = ranking[ranking.length - 1];
    
    // Calculate completeness (Submission rate)
    const submittedCount = ranking.filter(z => z.score > 0).length || 12; // Example
    const totalZones = 16;
    const completenessRate = Math.round((submittedCount / totalZones) * 100);

    return (
        <div className="bg-[#f4f7fc] min-h-screen font-sans relative overflow-x-hidden pb-10">
            <div className="p-6 lg:p-10 max-w-[1800px] mx-auto">
                
                {/* 1. Dashboard Header */}
                <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-4xl lg:text-5xl font-black tracking-tighter text-slate-900 flex items-center gap-4">
                            <div className="p-3 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-[0_10px_40px_rgba(15,23,42,0.2)] border border-slate-700">
                                <Activity className="w-8 h-8 text-indigo-400" />
                            </div>
                            Synthèse Nationale
                        </h1>
                        <p className="text-slate-500 mt-3 font-medium text-lg tracking-tight ml-2">Indicateurs Opérationnels et Financiers de l'ONA</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <button className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-2xl font-bold tracking-wide text-sm flex items-center gap-2 shadow-lg shadow-slate-900/20 transition-all active:scale-95 ml-2">
                            <Download className="w-4 h-4 text-indigo-400" /> Exporter le Rapport
                        </button>

                        <div className="flex items-center gap-2 bg-white/60 backdrop-blur-3xl p-2 rounded-2xl border border-white shadow-lg shadow-slate-200/50">
                            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-md shadow-indigo-600/30">
                                <Calendar className="w-4 h-4" />
                            </div>
                            <select 
                                value={period.month}
                                onChange={(e) => setPeriod({...period, month: parseInt(e.target.value)})}
                                className="bg-transparent border-none focus:ring-0 text-slate-800 font-black uppercase tracking-wider text-[11px] cursor-pointer outline-none"
                            >
                                {Array.from({ length: 12 }, (_, i) => (
                                    <option key={i + 1} value={i + 1}>
                                        {new Intl.DateTimeFormat('fr-FR', { month: 'short' }).format(new Date(2024, i))}
                                    </option>
                                ))}
                            </select>
                            <span className="text-slate-300 font-black">/</span>
                            <select 
                                value={period.year}
                                onChange={(e) => setPeriod({...period, year: parseInt(e.target.value)})}
                                className="bg-transparent border-none focus:ring-0 text-slate-800 font-black text-sm cursor-pointer outline-none pr-2"
                            >
                                {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                {/* 2. Primary KPI Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 relative z-10">
                    <KPICard 
                        title="Volume Épuré Total"
                        value={stats?.collecte?.value}
                        unit="m³"
                        trend={stats?.collecte?.trend}
                        icon={Database}
                        colorClass="bg-blue-600 text-blue-600"
                        gradientClass="bg-gradient-to-tr from-blue-500 to-cyan-400"
                        subtitle="Impact Environnemental Positif"
                    />
                    <KPICard 
                        title="Dépenses d'Exploitation"
                        value={stats?.costs?.value}
                        unit="DA"
                        trend={stats?.costs?.trend}
                        icon={Coins}
                        colorClass="bg-emerald-600 text-emerald-600"
                        gradientClass="bg-gradient-to-tr from-emerald-500 to-teal-400"
                        onClick={() => setShowFinancials(true)}
                        clickable={true}
                        subtitle="Cliquez pour la ventilation budgétaire"
                    />
                    <KPICard 
                        title="Réseau: Points Noirs"
                        value={stats?.points_noirs?.value}
                        unit="Déclarés"
                        trend={stats?.points_noirs?.trend}
                        icon={Skull}
                        colorClass="bg-rose-600 text-rose-600"
                        gradientClass="bg-gradient-to-tr from-rose-500 to-pink-500"
                        subtitle="Menaces à l'hygiène publique"
                    />
                    <KPICard 
                        title="Indice National de Performance"
                        value={stats?.performance?.value}
                        unit="%"
                        trend={stats?.performance?.trend}
                        icon={Target}
                        colorClass="bg-violet-600 text-violet-600"
                        gradientClass="bg-gradient-to-tr from-violet-600 to-purple-500"
                        subtitle="Moyenne de rendement des zones"
                    />
                </div>

                {/* 3. Operational Intelligence Grid (The Analytics Row) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 relative z-10 h-auto md:h-[320px]">
                    
                    {/* Widget A: Extremes Profile */}
                    <div className="bg-white rounded-[2.5rem] p-6 border border-white shadow-xl shadow-slate-200/50 flex flex-col relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl group-hover:bg-amber-500/10 transition-colors"></div>
                        <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-6">
                            <Briefcase className="w-4 h-4 text-amber-500" /> Bilan des Performances
                        </h2>
                        
                        <div className="flex-1 flex flex-col justify-center gap-4 relative z-10">
                            {/* Best Performer */}
                            {topZone && (
                                <div className="bg-gradient-to-r from-emerald-50 to-white border border-emerald-100 p-4 rounded-2xl flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl">
                                            <ArrowUpRight className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase font-bold text-emerald-600 tracking-widest">Pôle d'Excellence</p>
                                            <p className="text-lg font-black text-slate-800 tracking-tight">{topZone.name}</p>
                                        </div>
                                    </div>
                                    <p className="text-2xl font-black text-emerald-600">{topZone.score}%</p>
                                </div>
                            )}

                            {/* Worst Performer */}
                            {worstZone && (
                                <div className="bg-gradient-to-r from-rose-50 to-white border border-rose-100 p-4 rounded-2xl flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-rose-100 text-rose-600 rounded-xl">
                                            <ArrowDownRight className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase font-bold text-rose-600 tracking-widest">Action Requise</p>
                                            <p className="text-lg font-black text-slate-800 tracking-tight">{worstZone.name}</p>
                                        </div>
                                    </div>
                                    <p className="text-2xl font-black text-rose-600">{worstZone.score}%</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Widget B: Taux de Couverture (Submission Compliance) */}
                    <div className="bg-slate-900 rounded-[2.5rem] p-6 border border-slate-800 shadow-2xl shadow-slate-900/30 flex flex-col relative overflow-hidden group">
                        <div className="absolute inset-0 bg-blue-500/5 group-hover:bg-blue-500/10 transition-colors pointer-events-none"></div>
                        <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-2 relative z-10">
                            <CheckCircle2 className="w-4 h-4 text-blue-400" /> Complétude des Données
                        </h2>
                        
                        <div className="flex-1 flex flex-col items-center justify-center relative z-10">
                            <div className="relative w-40 h-40 flex items-center justify-center">
                                {/* SVG Circular Progress */}
                                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                                    <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.1)" strokeWidth="12" fill="none" />
                                    <circle cx="50" cy="50" r="40" stroke="#3b82f6" strokeWidth="12" fill="none" strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * completenessRate) / 100} className="transition-all duration-1000 ease-out" strokeLinecap="round" />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-3xl font-black text-white">{completenessRate}%</span>
                                    <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest mt-1">Soumis</span>
                                </div>
                            </div>
                            <p className="text-xs text-slate-400 mt-4 text-center px-4 leading-relaxed font-medium">
                                <strong className="text-white">{totalZones - submittedCount} Zones</strong> n'ont pas encore clôturé leur bilan mensuel officiel.
                            </p>
                        </div>
                    </div>

                    {/* Widget C: Network Health Breakdown (Donut) */}
                    <div className="bg-white rounded-[2.5rem] p-6 border border-white shadow-xl shadow-slate-200/50 flex flex-col relative overflow-hidden group">
                        <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-2 relative z-10">
                            <PieChartIcon className="w-4 h-4 text-indigo-500" /> Sévérité des Points Noirs
                        </h2>
                        
                        <div className="flex-1 flex flex-row items-center justify-center relative z-10 mt-2">
                            <div className="w-[140px] h-[140px] shrink-0">
                                <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                                    <PieChart>
                                        <Pie
                                            data={pnSeverityData}
                                            innerRadius={45}
                                            outerRadius={65}
                                            paddingAngle={8}
                                            dataKey="value"
                                            stroke="none"
                                            cornerRadius={8}
                                        >
                                            {pnSeverityData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip 
                                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold' }}
                                            itemStyle={{ color: '#1e293b' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            
                            <div className="flex flex-col gap-3 ml-4">
                                {pnSeverityData.map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{item.name}</p>
                                            <p className="text-sm font-black text-slate-800">{item.value} <span className="text-[10px] text-slate-400 font-normal">foyers</span></p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>

                {/* 4. Leaderboard & Alerts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 relative z-10">
                    
                    {/* LEADERBOARD (60%) */}
                    <div className="lg:col-span-3 bg-white rounded-[2.5rem] p-8 border border-white shadow-[0_10px_40px_rgba(15,23,42,0.06)] flex flex-col">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-black text-slate-800 tracking-tighter flex items-center gap-3">
                                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100 shadow-sm">
                                    <Trophy className="w-5 h-5" />
                                </div>
                                Classement National des Zones
                            </h2>
                            <p className="text-xs font-bold bg-slate-100 text-slate-500 px-3 py-1.5 rounded-full uppercase tracking-widest border border-slate-200">
                                {ranking.length} Zones Évaluées
                            </p>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto pr-4 space-y-4 max-h-[400px]">
                            {ranking.map((zone, i) => (
                                <div key={i} className="grid grid-cols-[auto_1fr_auto] gap-6 items-center bg-slate-50 rounded-[1.5rem] p-5 border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/40 hover:shadow-lg transition-all group">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shadow-sm border ${
                                        i === 0 ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-500/40 border-amber-400' : 
                                        i === 1 ? 'bg-gradient-to-br from-slate-300 to-slate-400 text-white border-slate-300' :
                                        i === 2 ? 'bg-gradient-to-br from-orange-300 to-orange-400 text-white border-orange-300' :
                                        'bg-white text-slate-400 border-slate-200 group-hover:bg-indigo-600 group-hover:text-white transition-colors'
                                    }`}>
                                        {i + 1}
                                    </div>
                                    <div>
                                        <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm mb-1">{zone.name}</h3>
                                        <div className="flex items-center gap-3 mt-2">
                                            <div className="h-2 w-full max-w-[200px] bg-slate-200 rounded-full overflow-hidden">
                                                <div className={`h-full rounded-full transition-all duration-1000 ${zone.score > 80 ? 'bg-emerald-500' : zone.score > 40 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${zone.score}%` }}></div>
                                            </div>
                                            <span className="text-xs font-black text-slate-600 w-10">{zone.score}%</span>
                                        </div>
                                    </div>
                                    <div className="ml-auto flex items-center gap-6">
                                        <div className="text-right hidden sm:block">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Tendance 6D</p>
                                            <Sparkline data={getMockSparkline(zone.score)} color={zone.score > 80 ? '#10b981' : zone.score > 40 ? '#f59e0b' : '#f43f5e'} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ALERTS (40%) */}
                    <div className="lg:col-span-2 bg-gradient-to-b from-slate-900 to-slate-800 rounded-[2.5rem] p-8 border border-slate-700 shadow-2xl shadow-slate-900/40 flex flex-col relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none"></div>
                        
                        <div className="flex items-center justify-between mb-8 relative z-10">
                            <h2 className="text-xl font-black text-white tracking-tighter flex items-center gap-3">
                                <div className="p-2.5 bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/30">
                                    <AlertTriangle className="w-5 h-5" />
                                </div>
                                Flux Opérationnel
                            </h2>
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span className="text-[10px] uppercase tracking-widest font-black text-slate-400">Live</span>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-4 relative z-10 pr-2">
                            {alerts.length === 0 ? (
                                <div className="flex flex-col items-center text-center justify-center py-10">
                                    <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4 border border-emerald-500/20">
                                        <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                                    </div>
                                    <p className="text-emerald-400 font-black tracking-widest uppercase text-sm">Zone Sécurisée</p>
                                    <p className="text-slate-400 text-xs mt-2 max-w-[200px] leading-relaxed">Aucun incident majeur n'est signalé sur le réseau national.</p>
                                </div>
                            ) : (
                                alerts.map((alert, idx) => (
                                    <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md hover:bg-white/10 transition-colors">
                                        <div className="flex items-start gap-4">
                                            <div className="w-2 h-2 rounded-full mt-1.5 shrink-0 bg-rose-500 animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.8)]"></div>
                                            <p className="text-white font-medium text-[13px] leading-relaxed tracking-wide opacity-90">{alert.message || alert}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                </div>
            </div>

            {/* FINANCIAL BUDGET MODAL */}
            {showFinancials && (
                <div className="fixed inset-0 z-[1000] flex">
                    <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md cursor-pointer transition-opacity" onClick={() => setShowFinancials(false)}></div>
                    <div className="absolute left-0 bottom-0 w-full h-[60vh] lg:h-[50vh] bg-white shadow-2xl rounded-t-[3rem] transform transition-transform duration-500 flex flex-col animate-slide-in-up">
                        
                        <div className="p-8 lg:px-16 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-[3rem]">
                            <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase flex items-center gap-4">
                                <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl">
                                    <Coins className="w-6 h-6" />
                                </div>
                                Structure des Coûts Nationaux
                            </h2>
                            <button onClick={() => setShowFinancials(false)} className="p-3 bg-white rounded-full hover:bg-slate-200 transition-colors shadow-sm border border-slate-200">
                                <X className="w-6 h-6 text-slate-600" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 lg:p-16 bg-white grid grid-cols-1 lg:grid-cols-2 gap-16">
                            <div>
                                <h3 className="text-xs font-black text-slate-400 tracking-widest uppercase mb-6">Ventilation des Dépenses (Ce Mois)</h3>
                                <div className="space-y-6">
                                    {financialData.map((item, i) => (
                                        <div key={i}>
                                            <div className="flex justify-between font-black text-sm mb-2 text-slate-700 uppercase tracking-widest">
                                                <span className="flex items-center gap-2">
                                                    <item.icon className="w-4 h-4" style={{color: item.color}} /> {item.name}
                                                </span>
                                                <span style={{color: item.color}}>{item.value.toLocaleString('fr-FR')} <span className="text-[10px] text-slate-400 ml-1">DA</span></span>
                                            </div>
                                            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                                                <div className="h-full rounded-full" style={{ width: `${(item.value / 162000000) * 100}%`, backgroundColor: item.color }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="flex flex-col items-center justify-center bg-slate-50 border border-slate-100 rounded-[2.5rem] p-8">
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Enveloppe Budgétaire Globale</p>
                                <p className="text-6xl font-black text-slate-900 tracking-tighter drop-shadow-sm flex items-end gap-2">
                                    162 <span className="text-2xl text-slate-500 mb-2">Millions DA</span>
                                </p>
                                <div className="mt-8 flex gap-4 w-full">
                                    <div className="flex-1 bg-white border border-emerald-100 rounded-2xl p-4 text-center shadow-sm">
                                        <TrendingDown className="w-5 h-5 text-emerald-500 mx-auto mb-2" />
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Évolution</p>
                                        <p className="text-lg font-black text-emerald-600">-2.4% vs M-1</p>
                                    </div>
                                    <div className="flex-1 bg-white border border-rose-100 rounded-2xl p-4 text-center shadow-sm">
                                        <TrendingUp className="w-5 h-5 text-rose-500 mx-auto mb-2" />
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Dépassement</p>
                                        <p className="text-lg font-black text-rose-600">+1.2% Énergie</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes slide-in-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
                .animate-slide-in-up { animation: slide-in-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
            `}</style>
            
        </div>
    );
};

export default DGDashboard;
