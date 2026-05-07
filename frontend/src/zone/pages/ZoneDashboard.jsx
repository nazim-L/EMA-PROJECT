import React, { useState, useEffect, useMemo } from 'react';
import { 
    Activity, Droplet, AlertTriangle, CheckCircle, 
    TrendingUp, RefreshCw, ShieldAlert, FileText,
    Zap, MousePointer2, BarChart3, PieChart as PieChartIcon,
    LayoutDashboard, Users, MapPin, Gauge
} from "lucide-react";
import { 
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
    CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell,
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { getZoneKpis, getZoneBilanStatus, submitZoneBilanToDG, getZoneComparison } from '../services/zoneDashboardService';
import { useNavigate } from 'react-router-dom';
import PremiumStatCard from '../../unite/components/dashboard/PremiumStatCard';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function ZoneDashboard() {
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [kpis, setKpis] = useState(null);
    const [comparison, setComparison] = useState(null);
    const [statusData, setStatusData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const navigate = useNavigate();

    const loadData = async () => {
        setLoading(true);
        setError(null);
        setSuccessMessage(null);
        try {
            const [kpiRes, statusRes, compareRes] = await Promise.all([
                getZoneKpis(month, year),
                getZoneBilanStatus(month, year),
                getZoneComparison(month, year)
            ]);
            setKpis(kpiRes);
            setStatusData(statusRes);
            setComparison(compareRes.data || []);
        } catch (err) {
            console.error('Erreur chargement Zone Dashboard', err);
            setError('Impossible de charger les données du tableau de bord. Vérifiez que la période est valide.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [month, year]);

    const handleSubmitToDG = async () => {
        if (!window.confirm(`Êtes-vous sûr de vouloir soumettre le bilan de la Zone pour le mois ${month}/${year} à la Direction Générale ? Cette action est définitive.`)) {
            return;
        }

        setSubmitting(true);
        setError(null);
        try {
            await submitZoneBilanToDG(month, year);
            setSuccessMessage("Bilan envoyé à la Direction Générale avec succès !");
            await loadData();
        } catch (err) {
            console.error("Erreur de soumission", err);
            setError(err.response?.data?.message || "Erreur lors de la soumission du bilan.");
        } finally {
            setSubmitting(false);
        }
    };

    // --- Prepare data for charts ---
    const volumeData = useMemo(() => {
        if (!comparison) return [];
        return comparison.map(u => ({
            name: u.unite_name,
            volume: u.metrics.volume_collecte,
            sr_volume: u.metrics.volume_sr
        }));
    }, [comparison]);

    const radarData = useMemo(() => {
        if (!comparison || comparison.length === 0) return [];
        return comparison.map(u => ({
            subject: u.unite_name,
            reclamations: u.metrics.reclamations,
            points_noirs: u.metrics.points_noirs * 10,
            performance: u.metrics.taux_traitement,
            sr_energy: u.metrics.energie_sr / 1000
        }));
    }, [comparison]);

    return (
        <div className="min-h-screen bg-slate-50/50 p-6 md:p-8 space-y-8 pb-20">
            {/* Header Glass Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white/70 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50 sticky top-4 z-50">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                        <LayoutDashboard className="text-white w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Supervision Stratégique Zone</h1>
                        <p className="text-slate-500 text-sm font-medium flex items-center gap-2">
                            <MapPin className="w-3 h-3" /> Consolidation Regionale • {month}/{year}
                        </p>
                    </div>
                </div>

                <div className="mt-4 md:mt-0 flex items-center gap-3">
                    <div className="flex bg-slate-100 rounded-xl p-1 shadow-inner">
                        <select
                            value={month}
                            onChange={(e) => setMonth(parseInt(e.target.value))}
                            className="bg-transparent px-3 py-1.5 font-bold text-slate-700 text-sm outline-none cursor-pointer"
                        >
                            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                                <option key={m} value={m}>{new Date(2000, m - 1).toLocaleString('fr-FR', { month: 'long' })}</option>
                            ))}
                        </select>
                        <select
                            value={year}
                            onChange={(e) => setYear(parseInt(e.target.value))}
                            className="bg-transparent px-3 py-1.5 font-bold text-slate-700 text-sm outline-none cursor-pointer border-l border-slate-200"
                        >
                            {[2024, 2025, 2026, 2027].map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>
                    <button 
                         onClick={() => navigate('/zone/bilan')}
                         className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-700 transition-colors shadow-lg shadow-slate-200"
                    >
                        <FileText className="w-4 h-4" /> Bilan Détaillé
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-40 bg-white rounded-3xl border border-slate-100 shadow-sm">
                    <RefreshCw className="animate-spin text-indigo-500 w-12 h-12 mb-4" />
                    <p className="text-slate-400 font-bold animate-pulse">Synchronisation des données zone...</p>
                </div>
            ) : (
                <div className="space-y-8">
                    {/* Status Banner */}
                    <div className={`p-6 rounded-2xl border flex flex-col lg:flex-row justify-between items-center transition-all ${statusData?.isSubmitted ? 'bg-emerald-900 text-white border-emerald-800' : 'bg-slate-900 text-white border-slate-800'} shadow-2xl relative overflow-hidden`}>
                        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                        
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-2">
                                {statusData?.isSubmitted ? <CheckCircle className="text-emerald-400" /> : <Activity className="text-amber-400" />}
                                <h2 className="text-lg font-black uppercase tracking-widest">{statusData?.isSubmitted ? 'Bilan Consolidé & Signé' : 'Consolidation en Cours'}</h2>
                            </div>
                            <p className="text-slate-400 text-sm max-w-lg font-medium italic">
                                {statusData?.isSubmitted 
                                    ? `Le bilan de la zone a été transmis avec succès à la Direction Générale le ${new Date(statusData?.statusData?.submitted_at).toLocaleDateString()}.`
                                    : `Les Unités de la zone finalisent leurs données. ${kpis?.signedUnites || 0} sur ${kpis?.totalUnites || 0} ont déjà signé.`
                                }
                            </p>
                        </div>

                        {!statusData?.isSubmitted && (
                            <button
                                onClick={handleSubmitToDG}
                                disabled={submitting || kpis?.validationCompleteness < 100}
                                className="mt-6 lg:mt-0 relative z-10 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white px-8 py-4 rounded-2xl font-black shadow-xl transition-all flex items-center gap-3 active:scale-95 group"
                            >
                                {submitting ? <RefreshCw className="animate-spin w-5 h-5" /> : <ShieldAlert className="w-5 h-5 group-hover:rotate-12 transition-transform" />}
                                {kpis?.validationCompleteness < 100 ? `Attente Signatures (${kpis?.validationCompleteness}%)` : 'Envoyer à la DG'}
                            </button>
                        )}
                    </div>

                    {/* KPI Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <PremiumStatCard
                            label="Volumes Collectés"
                            value={kpis?.totalCollecte}
                            icon={<Droplet />}
                            color="blue"
                            suffix="Mètres Cubes (m³)"
                            delay={100}
                        />
                        <PremiumStatCard
                            label="Traitement Réclamations"
                            value={kpis?.avgTreatmentRate}
                            icon={<CheckCircle />}
                            color="emerald"
                            suffix="Taux de Réussite (%)"
                            delay={200}
                        />
                        <PremiumStatCard
                            label="Énergie Stations"
                            value={kpis?.totalEnergyKwh}
                            icon={<Zap />}
                            color="amber"
                            suffix="Consommation (kWh)"
                            delay={300}
                        />
                        <PremiumStatCard
                            label="Points Noirs Zone"
                            value={kpis?.totalPointsNoirs}
                            icon={<AlertTriangle />}
                            color="indigo"
                            suffix="Alertes Actives"
                            delay={400}
                        />
                    </div>

                    {/* Charts Row 1 */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Bar Chart: Unit Performance */}
                        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                                        <BarChart3 className="text-indigo-500 w-5 h-5" /> PERFORMANCE VOLUME PAR UNITÉ
                                    </h3>
                                    <p className="text-xs text-slate-400 font-bold tracking-wider mt-1 uppercase">Comparaison Collecte vs Relèvement</p>
                                </div>
                            </div>
                            <div className="h-[350px] w-full">
                                <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                                    <BarChart data={volumeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 700 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 700 }} />
                                        <Tooltip 
                                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 800 }}
                                        />
                                        <Legend />
                                        <Bar name="Vol. Collecté (m³)" dataKey="volume" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={24} />
                                        <Bar name="Vol. Relèvement (m³)" dataKey="sr_volume" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={24} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Radar Chart: Balanced Scorecard */}
                        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col">
                            <div>
                                <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                                    <PieChartIcon className="text-pink-500 w-5 h-5" /> ÉQUILIBRE UNITÉS
                                </h3>
                                <p className="text-xs text-slate-400 font-bold tracking-wider mt-1 uppercase">Indicateurs consolidés</p>
                            </div>
                            <div className="h-[350px] w-full mt-4">
                                <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                                    <RadarChart outerRadius="80%" data={radarData}>
                                        <PolarGrid stroke="#f1f5f9" />
                                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} />
                                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                        <Radar name="Performance" dataKey="performance" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                                        <Tooltip />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="mt-8 space-y-3">
                                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle className="text-emerald-500 w-4 h-4" />
                                        <span className="text-xs font-bold text-emerald-800">Taux Moyen Zone</span>
                                    </div>
                                    <span className="text-lg font-black text-emerald-700">{kpis?.avgTreatmentRate}%</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Units Ranking & Progress */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                            <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
                                <Gauge className="text-amber-500 w-5 h-5" /> CLASSEMENT PERFORMANCE UNITÉS
                            </h3>
                            <div className="space-y-4">
                                {(comparison || []).sort((a,b) => b.metrics.taux_traitement - a.metrics.taux_traitement).map((u, i) => (
                                    <div key={u.unite_id} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 group hover:bg-white hover:border-indigo-100 transition-all">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm ${i === 0 ? 'bg-amber-100 text-amber-600' : 'bg-slate-200 text-slate-500'}`}>
                                            {i + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="font-black text-slate-700 text-sm group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{u.unite_name}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-black text-slate-800 text-lg">{u.metrics.taux_traitement}%</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden group">
                             <Users className="absolute -bottom-10 -right-10 w-40 h-40 text-white/5" />
                             <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2 text-indigo-400">
                                <Users className="w-5 h-5" /> COORDINATION & SOUMISSIONS
                             </h3>
                             <div className="flex flex-col items-center py-6">
                                 <div className="text-5xl font-black text-white mb-2">{kpis?.validationCompleteness}%</div>
                                 <div className="text-slate-400 text-sm font-bold uppercase tracking-widest text-center">
                                     {kpis?.signedUnites} Unités signées sur {kpis?.totalUnites}
                                 </div>
                                 <button 
                                    onClick={() => navigate('/zone/flux')}
                                    className="mt-8 w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
                                 >
                                     <MousePointer2 className="w-4 h-4" /> Superviser le Flux
                                 </button>
                             </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
