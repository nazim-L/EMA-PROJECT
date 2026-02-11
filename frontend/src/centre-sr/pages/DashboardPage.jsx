import React from 'react';
import { useAuth } from '../../auth/AuthProvider';
import { Activity, Droplets, Zap, AlertTriangle } from 'lucide-react';

const CentreSrDashboard = () => {
    const { user } = useAuth();

    return (
        <div className="space-y-10 animate-in fade-in zoom-in-95 duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tighter uppercase mb-2">
                        Tableau de Bord
                    </h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">
                        Vue d'ensemble des stations de relevage
                    </p>
                </div>
                <div className="bg-white px-6 py-3 rounded-full border border-slate-200 shadow-sm flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${user ? 'bg-green-500' : 'bg-gray-300'} animate-pulse`} />
                    <span className="text-xs font-black uppercase tracking-widest text-slate-600">Connecté</span>
                </div>
            </div>

            {/* KPIs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Volume Relevé', value: '0 m³', icon: Droplets, color: 'text-blue-500', bg: 'bg-blue-50' },
                    { label: 'Consommation', value: '0 kWh', icon: Zap, color: 'text-amber-500', bg: 'bg-amber-50' },
                    { label: 'Stations Actives', value: '0/0', icon: Activity, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                    { label: 'Arrêts en cours', value: '0', icon: AlertTriangle, color: 'text-rose-500', bg: 'bg-rose-50' },
                ].map((kpi, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg hover:shadow-xl transition-shadow group">
                        <div className="flex items-start justify-between mb-4">
                            <div className={`${kpi.bg} p-3 rounded-2xl group-hover:scale-110 transition-transform`}>
                                <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                            </div>
                        </div>
                        <div className="text-3xl font-black text-slate-800 tracking-tight mb-1">{kpi.value}</div>
                        <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400">{kpi.label}</div>
                    </div>
                ))}
            </div>

            {/* Empty State / Welcome */}
            <div className="bg-white rounded-[3rem] p-12 border border-slate-100 shadow-xl text-center">
                <div className="max-w-md mx-auto space-y-6">
                    <div className="italic text-slate-300 text-6xl font-black opacity-20">SR</div>
                    <h3 className="text-2xl font-black text-slate-800">Module Centre SR</h3>
                    <p className="text-slate-500 leading-relaxed">
                        Bienvenue dans le nouveau module de gestion des Stations de Relevage.
                        Commencez par déclarer votre infrastructure dans la section "Infrastructure".
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CentreSrDashboard;
