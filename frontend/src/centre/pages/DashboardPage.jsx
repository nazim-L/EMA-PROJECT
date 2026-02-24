import React, { useState, useEffect } from 'react';
import { useAuth } from '../../auth/AuthProvider';
import { useNavigate } from 'react-router-dom';
import {
    Building2,
    MapPin,
    TrendingUp,
    Wallet,
    Hammer,
    ArrowUpRight,
    FileText,
    ChevronDown,
    Calendar,
    CalendarRange
} from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart as RechartsBarChart,
    Bar,
    Cell,
    Legend,
    ComposedChart,
    Line,
    LineChart
} from 'recharts';
import ReadinessScoreCard from '../components/ReadinessScoreCard';
import OnboardingWizard from '../components/OnboardingWizard';
import useOnboarding from '../hooks/useOnboarding';
import RealTimeClock from '../components/RealTimeClock';
import NotificationBell from '../components/NotificationBell';

const DashboardPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { isOnboardingComplete, loading: onboardingLoading } = useOnboarding();
    const [showOnboarding, setShowOnboarding] = useState(false);

    useEffect(() => {
        if (!onboardingLoading && !isOnboardingComplete) {
            setShowOnboarding(true);
        }
    }, [onboardingLoading, isOnboardingComplete]);

    const [isLayoutReady, setIsLayoutReady] = useState(false);

    // Force re-render charts once mount/anims finish to avoid width -1 warnings
    useEffect(() => {
        const timer = setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
            setIsLayoutReady(true);
        }, 500);
        return () => clearTimeout(timer);
    }, []);

    const centre = user?.centre;
    const unite = centre?.unite;
    const zone = unite?.zone;

    const [showBilanDropdown, setShowBilanDropdown] = useState(false);

    // --- CHART 1: INTERVENTIONS DYNAMIC ---
    const [intMetrics, setIntMetrics] = useState(['total', 'traitees']);
    const interventionData = [
        { name: 'Lun', total: 45, traitees: 38, prev: 30, cur: 15, curage: 450 },
        { name: 'Mar', total: 52, traitees: 45, prev: 35, cur: 17, curage: 520 },
        { name: 'Mer', total: 38, traitees: 38, prev: 25, cur: 13, curage: 380 },
        { name: 'Jeu', total: 61, traitees: 55, prev: 40, cur: 21, curage: 610 },
        { name: 'Ven', total: 59, traitees: 50, prev: 38, cur: 21, curage: 590 },
        { name: 'Sam', total: 42, traitees: 40, prev: 28, cur: 14, curage: 420 },
        { name: 'Dim', total: 30, traitees: 25, prev: 20, cur: 10, curage: 300 },
    ];
    const intOptions = [
        { key: 'total', label: 'Total Récl.', color: '#10b981' },
        { key: 'traitees', label: 'Traité Récl.', color: '#3b82f6' },
        { key: 'prev', label: 'Préventives', color: '#6366f1' },
        { key: 'cur', label: 'Curatives', color: '#f43f5e' },
        { key: 'curage', label: 'Curage (ml)', color: '#8b5cf6' },
    ];

    // --- CHART 2: TRAVAUX DYNAMIC ---
    const [travMetrics, setTravMetrics] = useState(['conduites', 'regards']);
    const travauxData = [
        { name: 'S01', conduites: 120, regards: 45, branch: 30 },
        { name: 'S02', conduites: 150, regards: 38, branch: 42 },
        { name: 'S03', conduites: 90, regards: 55, branch: 25 },
        { name: 'S04', conduites: 210, regards: 40, branch: 35 },
    ];
    const travOptions = [
        { key: 'conduites', label: 'Conduites (ml)', color: '#f59e0b' },
        { key: 'regards', label: 'Regards (nb)', color: '#0ea5e9' },
        { key: 'branch', label: 'Branchements (nb)', color: '#84cc16' },
    ];

    // --- CHART 3: FRAIS EVOLUTION BY MONTH ---
    const monthlyFraisData = [
        { month: 'Jan', total: 2150000 },
        { month: 'Fév', total: 1890000 },
        { month: 'Mar', total: 2450000 },
        { month: 'Avr', total: 2100000 },
        { month: 'Mai', total: 2780000 },
        { month: 'Juin', total: 3100000 },
    ];

    const toggleMetric = (metrics, setMetrics, key) => {
        if (metrics.includes(key)) {
            if (metrics.length > 1) setMetrics(metrics.filter(m => m !== key));
        } else {
            setMetrics([...metrics, key]);
        }
    };

    return (
        <div className="space-y-10 animate-in fade-in zoom-in-95 duration-500">
            {/* Header Section */}
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-8 bg-white/40 backdrop-blur-xl p-8 rounded-[3rem] border border-white/40 shadow-sm transition-all hover:shadow-md group relative z-50">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                    <div className="w-16 h-16 bg-ona-black rounded-[1.5rem] flex items-center justify-center shadow-2xl transform transition-transform group-hover:rotate-6 group-hover:scale-110">
                        <TrendingUp className="w-8 h-8 text-ona-green" />
                    </div>

                    <div className="space-y-1">
                        <div className="flex items-center gap-3">
                            <h1 className="text-4xl font-black text-ona-black tracking-tighter uppercase ona-title">
                                Tableau de Bord
                            </h1>
                            <div className="h-4 w-1 bg-ona-green rounded-full hidden md:block" />
                            <span className="text-ona-green font-black text-4xl leading-none">.</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2 bg-slate-100/50 px-4 py-1.5 rounded-full border border-slate-200/50">
                                <Building2 className="w-4 h-4 text-ona-gray" />
                                <span className="text-ona-black font-black text-[13px] uppercase tracking-wider">
                                    {centre?.name}
                                </span>
                            </div>

                            <div className="flex items-center gap-2 bg-ona-green/5 px-4 py-1.5 rounded-full border border-ona-green/10">
                                <MapPin className="w-3.5 h-3.5 text-ona-green" />
                                <span className="text-ona-green font-bold text-[12px] uppercase tracking-widest">
                                    {centre?.wilaya_name}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-6">
                    {/* Clock & Notifications */}
                    <div className="hidden lg:block">
                        <RealTimeClock />
                    </div>
                    <div className="border-r border-gray-200 h-8 hidden lg:block mx-2" />
                    <NotificationBell />

                    {/* Bilan Dropdown Button */}
                    <div className="relative" onMouseLeave={() => setShowBilanDropdown(false)}>
                        <button
                            onMouseEnter={() => setShowBilanDropdown(true)}
                            className="bg-ona-green hover:bg-green-700 text-white px-8 py-4 rounded-[2rem] font-black uppercase tracking-widest text-sm shadow-lg shadow-green-700/20 transform transition-all hover:scale-105 flex items-center gap-3"
                        >
                            <FileText className="w-5 h-5" />
                            <span>Générer Bilan</span>
                            <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showBilanDropdown ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Dropdown Menu */}
                        <div
                            className={`absolute top-full right-0 mt-2 w-64 bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden transition-all duration-300 origin-top z-50 ${showBilanDropdown ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible'}`}
                        >
                            <div className="p-2 space-y-1">
                                <button
                                    onClick={() => navigate('/daily')}
                                    className="w-full p-4 flex items-center gap-4 hover:bg-slate-50 rounded-xl transition-colors group"
                                >
                                    <div className="bg-blue-50 p-3 rounded-xl group-hover:bg-blue-100 transition-colors">
                                        <Calendar className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div className="text-left flex-1">
                                        <div className="text-sm font-black text-ona-black uppercase tracking-tight ona-title">Bilan Quotidien</div>
                                        <div className="text-[10px] font-bold text-ona-gray uppercase tracking-widest">Interv / Travaux / Frais</div>
                                    </div>
                                    <ArrowUpRight className="w-5 h-5 text-ona-gray opacity-0 group-hover:opacity-100 transition-opacity" />
                                </button>

                                <button
                                    onClick={() => navigate('/weekly')}
                                    className="w-full p-4 flex items-center gap-4 hover:bg-slate-50 rounded-xl transition-colors group"
                                >
                                    <div className="bg-ona-green/10 p-3 rounded-xl group-hover:bg-ona-green/20 transition-all">
                                        <CalendarRange className="w-5 h-5 text-ona-green" />
                                    </div>
                                    <div className="text-left flex-1">
                                        <div className="text-sm font-black text-ona-black uppercase tracking-tight ona-title">Bilan Hebdomadaire</div>
                                        <div className="text-[10px] font-bold text-ona-gray uppercase tracking-widest">Préventif / Curatif</div>
                                    </div>
                                    <ArrowUpRight className="w-5 h-5 text-ona-gray opacity-0 group-hover:opacity-100 transition-opacity" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- READINESS SCORE CARD --- */}
            <ReadinessScoreCard />

            {/* --- THREE MAIN CHARTS --- */}
            <div className="grid grid-cols-1 gap-10">

                {/* 1. INTERVENTIONS DYNAMIC CHART */}
                <div className="bg-white rounded-[3.5rem] p-12 border border-slate-100 shadow-xl relative group overflow-hidden">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-12">
                        <div className="space-y-2">
                            <div className="flex items-center gap-4">
                                <div className="bg-ona-green/10 p-3 rounded-2xl">
                                    <TrendingUp className="w-7 h-7 text-ona-green" />
                                </div>
                                <h3 className="text-2xl font-black text-ona-black uppercase tracking-tight ona-title">Analyse des Interventions</h3>
                            </div>
                            <p className="text-ona-gray font-bold text-sm ml-14 uppercase tracking-widest">Comparez vos indicateurs quotidiens</p>
                        </div>

                        <div className="flex flex-wrap gap-2 p-2 bg-slate-50 rounded-[2rem] border border-slate-100">
                            {intOptions.map(opt => (
                                <button
                                    key={opt.key}
                                    onClick={() => toggleMetric(intMetrics, setIntMetrics, opt.key)}
                                    className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${intMetrics.includes(opt.key)
                                        ? 'bg-white shadow-md scale-105 z-10'
                                        : 'text-ona-gray hover:text-ona-black'
                                        }`}
                                    style={intMetrics.includes(opt.key) ? { borderLeft: `4px solid ${opt.color}`, color: opt.color } : {}}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="h-[450px] min-h-[450px]">
                        {isLayoutReady && (
                            <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                                <AreaChart data={interventionData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                    <defs>
                                        {intOptions.map(opt => (
                                            <linearGradient key={opt.key} id={`grad-${opt.key}`} x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor={opt.color} stopOpacity={0.2} />
                                                <stop offset="95%" stopColor={opt.color} stopOpacity={0} />
                                            </linearGradient>
                                        ))}
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: '900' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: '900' }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '2rem', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', padding: '20px' }}
                                        itemStyle={{ fontWeight: '900', textTransform: 'uppercase', fontSize: '10px' }}
                                    />
                                    {intMetrics.map(key => (
                                        <Area
                                            key={key}
                                            type="monotone"
                                            dataKey={key}
                                            stroke={intOptions.find(o => o.key === key).color}
                                            strokeWidth={4}
                                            fillOpacity={1}
                                            fill={`url(#grad-${key})`}
                                            name={intOptions.find(o => o.key === key).label}
                                        />
                                    ))}
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* 2. TRAVAUX DYNAMIC CHART */}
                <div className="bg-white rounded-[3.5rem] p-12 border border-slate-100 shadow-xl">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-12">
                        <div className="space-y-2">
                            <div className="flex items-center gap-4">
                                <div className="bg-blue-50 p-3 rounded-2xl">
                                    <Hammer className="w-7 h-7 text-blue-600" />
                                </div>
                                <h3 className="text-2xl font-black text-ona-black uppercase tracking-tight ona-title">Production Travaux</h3>
                            </div>
                            <p className="text-ona-gray font-bold text-sm ml-14 uppercase tracking-widest">Suivi des réalisations hebdomadaires</p>
                        </div>

                        <div className="flex flex-wrap gap-2 p-2 bg-slate-50 rounded-[2rem] border border-slate-100">
                            {travOptions.map(opt => (
                                <button
                                    key={opt.key}
                                    onClick={() => toggleMetric(travMetrics, setTravMetrics, opt.key)}
                                    className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${travMetrics.includes(opt.key)
                                        ? 'bg-white shadow-md scale-105 z-10'
                                        : 'text-ona-gray hover:text-ona-black'
                                        }`}
                                    style={travMetrics.includes(opt.key) ? { borderLeft: `4px solid ${opt.color}`, color: opt.color } : {}}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="h-[400px] min-h-[400px]">
                        {isLayoutReady && (
                            <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                                <RechartsBarChart data={travauxData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: '900' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: '900' }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '2rem', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)' }}
                                    />
                                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                    {travMetrics.map(key => (
                                        <Bar
                                            key={key}
                                            dataKey={key}
                                            fill={travOptions.find(o => o.key === key).color}
                                            radius={[10, 10, 0, 0]}
                                            name={travOptions.find(o => o.key === key).label}
                                            barSize={40}
                                        />
                                    ))}
                                </RechartsBarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* 3. FRAIS EVOLUTION LINE CHART */}
                <div className="bg-white rounded-[3.5rem] p-12 border border-slate-100 shadow-xl overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-12 opacity-5">
                        <Wallet className="w-64 h-64 text-ona-green" />
                    </div>

                    <div className="space-y-2 mb-12 relative z-10">
                        <div className="flex items-center gap-4">
                            <div className="bg-amber-50 p-3 rounded-2xl">
                                <Wallet className="w-7 h-7 text-amber-600" />
                            </div>
                            <h3 className="text-2xl font-black text-ona-black uppercase tracking-tight ona-title">Évolution des Frais</h3>
                        </div>
                        <p className="text-ona-gray font-bold text-sm ml-14 uppercase tracking-widest">Dépenses totales cumulées par mois (DA)</p>
                    </div>

                    <div className="h-[400px] min-h-[400px] relative z-10">
                        {isLayoutReady && (
                            <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                                <LineChart data={monthlyFraisData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: '900' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: '900' }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '2rem', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', background: '#1e293b', color: '#fff' }}
                                        itemStyle={{ color: '#fff', fontWeight: '900' }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="total"
                                        stroke="#008000"
                                        strokeWidth={6}
                                        dot={{ r: 8, fill: '#008000', strokeWidth: 4, stroke: '#fff' }}
                                        activeDot={{ r: 12, fill: '#008000', shadow: '0 0 20px rgba(0,128,0,0.5)' }}
                                        name="Frais Totaux (DA)"
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        )}
                    </div>

                    <div className="mt-12 flex items-center justify-between p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
                        <div className="flex items-center gap-6">
                            <div className="bg-white p-4 rounded-2xl shadow-sm">
                                <ArrowUpRight className="w-8 h-8 text-ona-green" />
                            </div>
                            <div>
                                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-ona-gray mb-1">Total du mois en cours</div>
                                <div className="text-3xl font-black text-ona-black tracking-tighter">3,100,000 <span className="text-sm font-bold text-ona-gray">DA</span></div>
                            </div>
                        </div>
                        <div className="bg-ona-green/10 px-6 py-3 rounded-full text-ona-green text-xs font-black uppercase tracking-widest">+12% vs mois dernier</div>
                    </div>
                </div>
            </div>

            {/* Footer Hierarchy */}
            <div className="flex justify-center mt-10">
                <div className="bg-white px-12 py-6 rounded-full border border-slate-100 shadow-lg flex items-center gap-8 text-xs font-black uppercase tracking-widest text-ona-gray">
                    <span>{zone?.name}</span>
                    <div className="w-1.5 h-1.5 bg-slate-200 rounded-full"></div>
                    <span>{unite?.name}</span>
                    <div className="w-1.5 h-1.5 bg-ona-green rounded-full"></div>
                    <span className="text-ona-black">{centre?.name}</span>
                </div>
            </div>

            {/* Onboarding Wizard Modal */}
            {showOnboarding && (
                <OnboardingWizard onClose={() => setShowOnboarding(false)} />
            )}
        </div>
    );
};

export default DashboardPage;
