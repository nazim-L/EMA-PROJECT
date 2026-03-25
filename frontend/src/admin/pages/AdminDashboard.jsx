import React, { useState, useEffect } from 'react';
import apiAdmin from '../../api/axios-admin';
import { 
  Globe, 
  Map, 
  Layers, 
  Activity, 
  Users, 
  TrendingUp, 
  ArrowUpRight,
  Database,
  ShieldAlert
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    zones: 0,
    unites: 0,
    centres: 0,
    centres_sr: 0,
    users: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiAdmin.get('/dashboard/stats');
        setStats(response.data);
      } catch (error) {
        console.error("Error fetching admin stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Zones Gérées', value: stats.zones, icon: <Map size={24} />, color: 'bg-blue-600', shadow: 'shadow-blue-200' },
    { label: 'Unités Opérationnelles', value: stats.unites, icon: <Layers size={24} />, color: 'bg-indigo-600', shadow: 'shadow-indigo-200' },
    { label: 'Centres de Travail', value: stats.centres, icon: <Activity size={24} />, color: 'bg-emerald-600', shadow: 'shadow-emerald-200' },
    { label: 'Stations de Relevage', value: stats.centres_sr, icon: <Database size={24} />, color: 'bg-amber-600', shadow: 'shadow-amber-200' },
    { label: 'Utilisateurs Système', value: stats.users, icon: <Users size={24} />, color: 'bg-slate-800', shadow: 'shadow-slate-200' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Centre de Contrôle</h2>
        <p className="text-slate-500 font-medium">Gestion globale de la hiérarchie et de l'infrastructure ONA EMA.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {statCards.map((card, index) => (
          <div key={index} className={`bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl ${card.shadow} transition-all hover:-translate-y-1 duration-300 group`}>
            <div className={`w-12 h-12 ${card.color} text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-inherit transition-transform group-hover:scale-110 duration-300`}>
              {card.icon}
            </div>
            <div className="flex flex-col">
               <span className="text-4xl font-black text-slate-900 mb-1">{loading ? '...' : card.value}</span>
               <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{card.label}</span>
            </div>
            <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-50">
               <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 uppercase">
                  <TrendingUp size={12} />
                  <span>Actif</span>
               </div>
               <ArrowUpRight size={14} className="text-slate-300 group-hover:text-blue-500 transition-colors" />
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions / System Status */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 p-8 overflow-hidden relative">
           <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50 blur-3xl pointer-events-none"></div>
           <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Activity className="text-blue-600" size={20} />
              État du Système
           </h3>
           
           <div className="space-y-6 relative">
              <div className="flex items-center gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:bg-white hover:shadow-lg hover:shadow-slate-200/40 cursor-default group">
                 <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                    <ShieldAlert size={20} />
                 </div>
                 <div className="flex-1">
                    <p className="font-bold text-slate-800">Serveurs API</p>
                    <p className="text-xs text-slate-500 font-medium">Tous les services sont opérationnels (v1.2.0)</p>
                 </div>
                 <span className="px-3 py-1 bg-emerald-500 text-white text-[10px] font-bold rounded-full uppercase tracking-tighter">Online</span>
              </div>

              <div className="flex items-center gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:bg-white hover:shadow-lg hover:shadow-slate-200/40 cursor-default group">
                 <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                    <Database size={20} />
                 </div>
                 <div className="flex-1">
                    <p className="font-bold text-slate-800">Base de Données</p>
                    <p className="text-xs text-slate-500 font-medium">Maintenances hebdomadaires effectuées hier.</p>
                 </div>
                 <span className="px-3 py-1 bg-blue-500 text-white text-[10px] font-bold rounded-full uppercase tracking-tighter">Healthy</span>
              </div>
           </div>
        </div>

        {/* Global Access Link */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-slate-900/40">
           <div className="absolute top-0 right-0 p-4 opacity-10">
              <Globe size={180} />
           </div>
           <div className="relative z-10 h-full flex flex-col">
              <h3 className="text-xl font-bold mb-4">Vue National</h3>
              <p className="text-slate-400 text-sm font-medium mb-8 leading-relaxed">
                 Accédez à la cartographie complète de l'ONA et gérez l'infrastructure critiques depuis une interface centralisée.
              </p>
              <div className="mt-auto">
                 <button className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-blue-600/20 active:scale-95 flex items-center justify-center gap-2">
                    <Map size={18} />
                    Ouvrir la Carte
                 </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
