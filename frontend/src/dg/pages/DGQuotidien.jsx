import React, { useState, useEffect } from 'react';
import { 
    Activity, 
    Send, 
    CheckCircle, 
    XCircle, 
    Building2, 
    Map, 
    ShieldCheck, 
    Search, 
    Filter, 
    Clock,
    ArrowRight,
    Droplets,
    Zap,
    Database,
    Calendar,
    List,
    Table as TableIcon
} from 'lucide-react';

// Simulated Live Feed
const generateMockFeed = () => [
    {
        id: 'ev_100',
        type: 'data_gsr',
        timestamp: new Date(Date.now() - 1000 * 60 * 1).toISOString(), // 1 min ago
        title: 'Exploitation G. SR Reçue',
        message: 'La Station de Relevage (SR) Baraki a mis à jour et transmis ses indicateurs de pompage journaliers.',
        user: 'Chef SR Baraki',
        status: 'info',
        metrics: [
            { label: 'Pompes à l\'arrêt', value: '2', alert: true },
            { label: 'Débit Moyen', value: '250 l/s' },
            { label: 'Énergie', value: '1,450 kWh' }
        ]
    },
    {
        id: 'ev_101',
        type: 'data_collecte',
        timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        title: 'Données Collecte Reçues',
        message: 'Le Centre de Sidi Bel Abbes a soumis ses données de collecte d\'assainissement (Curage & Points Noirs).',
        user: 'Opérateur Réseau SBA',
        status: 'default',
        metrics: [
            { label: 'Volume Relevé', value: '45,230 m³' },
            { label: 'Points Noirs Actifs', value: '3 signalés', alert: true },
            { label: 'Curage Réalisé', value: '1,200 ml' }
        ]
    },
    {
        id: 'ev_102',
        type: 'zone_to_dg',
        timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
        title: 'Validation Zonal Nationale',
        message: 'La Zone Constantine a clôturé et certifié la conformité de son bilan mensuel. Données transmises à la Direction Générale.',
        user: 'Directeur Zone Constantine',
        status: 'success'
    }
];

// Mock Data for Tables
const mockCollecteData = [
    { id: 1, centre: 'Sidi Bel Abbes', zone: 'Zone Oran', volume: '45,230', curage: '1,200', pn: 3, dco: '45', status: 'Soumis' },
    { id: 2, centre: 'Ouargla Centre', zone: 'Zone Ouargla', volume: '12,400', curage: '0', pn: 0, dco: '50', status: 'Validé Unité' },
    { id: 3, centre: 'Batna Ville', zone: 'Zone Batna', volume: '33,100', curage: '400', pn: 1, dco: '38', status: 'En Attente' },
    { id: 4, centre: 'Skikda', zone: 'Zone Annaba', volume: '58,000', curage: '2,500', pn: 5, dco: '80', status: 'Rejeté' },
];

const mockGsrData = [
    { id: 1, sr: 'SR Baraki', centre: 'Alger Est', zone: 'Zone Alger', debit: '250 l/s', pompesOut: 2, energie: '1,450 kWh', status: 'Alert' },
    { id: 2, sr: 'SR El Hadjar', centre: 'Annaba', zone: 'Zone Annaba', debit: '120 l/s', pompesOut: 0, energie: '890 kWh', status: 'Validé' },
    { id: 3, sr: 'SR Boumerdes', centre: 'Boumerdes', zone: 'Zone Alger', debit: '310 l/s', pompesOut: 1, energie: '2,100 kWh', status: 'Soumis' },
];

const EventIcon = ({ type }) => {
    switch(type) {
        case 'zone_to_dg': return <ShieldCheck className="w-5 h-5 text-amber-500" />;
        case 'unite_to_zone': return <Map className="w-5 h-5 text-indigo-500" />;
        case 'unite_validated': return <CheckCircle className="w-5 h-5 text-emerald-500" />;
        case 'unite_rejected': return <XCircle className="w-5 h-5 text-rose-500" />;
        case 'data_collecte': return <Droplets className="w-5 h-5 text-cyan-600" />;
        case 'data_gsr': return <Zap className="w-5 h-5 text-fuchsia-600" />;
        default: return <Activity className="w-5 h-5 text-slate-400" />;
    }
};

const getEventColorCode = (type) => {
    switch(type) {
        case 'zone_to_dg': return 'bg-amber-100 border-amber-200';
        case 'unite_to_zone': return 'bg-indigo-100 border-indigo-200';
        case 'unite_validated': return 'bg-emerald-100 border-emerald-200';
        case 'unite_rejected': return 'bg-rose-100 border-rose-200';
        case 'data_collecte': return 'bg-cyan-50 border-cyan-200';
        case 'data_gsr': return 'bg-fuchsia-100 border-fuchsia-200';
        default: return 'bg-slate-100 border-slate-200';
    }
};

export default function DGQuotidien() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    
    // UI States
    const [viewMode, setViewMode] = useState('feed'); // 'feed' | 'tables'
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        const load = () => {
            setLoading(true);
            setTimeout(() => {
                setEvents(generateMockFeed());
                setLoading(false);
            }, 600);
        };
        load();
        
        const interval = setInterval(() => {
            if (viewMode === 'feed') {
                setEvents(prev => {
                    const newEv = {
                        id: Math.random().toString(36).substring(7),
                        type: 'data_collecte',
                        timestamp: new Date().toISOString(),
                        title: 'Nouvelle Synchro Réseau',
                        message: 'Un capteur IoT vient de synchroniser de nouvelles mesures.',
                        user: 'Centrale SCADA',
                        status: 'default',
                        metrics: [{ label: 'Débit Crête', value: '412 l/s' }]
                    };
                    return [newEv, ...prev];
                });
            }
        }, 30000);
        
        return () => clearInterval(interval);
    }, [viewMode]);

    const filteredEvents = events.filter(ev => {
        if (filter === 'all') return true;
        if (filter === 'dg' && ev.type === 'zone_to_dg') return true;
        if (filter === 'zone' && ev.type === 'unite_to_zone') return true;
        if (filter === 'alerts' && ev.type === 'unite_rejected') return true;
        if (filter === 'operations' && (ev.type === 'data_collecte' || ev.type === 'data_gsr')) return true;
        return false;
    });

    const formatRelativeTime = (isoString) => {
        const diffInMinutes = Math.floor((new Date() - new Date(isoString)) / 60000);
        if (diffInMinutes < 1) return "À L'instant";
        if (diffInMinutes < 60) return `Il y a ${diffInMinutes} min`;
        return new Date(isoString).toLocaleTimeString('fr-FR', { hour: '2-digit', minute:'2-digit' });
    };

    return (
        <div className="bg-[#f4f7fc] min-h-screen font-sans relative pb-10">
            <div className="p-6 lg:p-10 max-w-[1400px] mx-auto">
                
                {/* Header Section */}
                <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white p-6 rounded-[2rem] shadow-[0_10px_30px_rgba(15,23,42,0.03)] border border-slate-100">
                    <div>
                        <h1 className="text-4xl font-black tracking-tighter text-slate-900 flex items-center gap-4">
                            <div className="p-3 bg-gradient-to-br from-[#0055A4] to-[#8DC63F] rounded-2xl shadow-lg shadow-blue-500/30 text-white">
                                <Database className="w-8 h-8" />
                            </div>
                            Le Quotidien
                        </h1>
                        <p className="text-slate-500 mt-2 font-medium text-lg ml-2">Registre et Suivi Opérationnel Jour par Jour (Collecte & G.SR)</p>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
                            <button 
                                onClick={() => setViewMode('tables')}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${viewMode === 'tables' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <TableIcon className="w-4 h-4" /> Données Détaillées
                            </button>
                            <button 
                                onClick={() => setViewMode('feed')}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${viewMode === 'feed' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <Activity className="w-4 h-4" /> Journal Temps Réel
                            </button>
                        </div>
                        
                        {viewMode === 'tables' ? (
                            <div className="flex items-center gap-3 bg-white border border-slate-200 pl-4 pr-2 py-1.5 rounded-xl shadow-sm">
                                <Calendar className="w-5 h-5 text-slate-400" />
                                <input 
                                    type="date" 
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="outline-none font-bold text-slate-700 text-sm bg-transparent"
                                />
                            </div>
                        ) : (
                            <select 
                                className="bg-white border border-slate-200 px-4 py-2.5 rounded-xl font-bold text-[#0055A4] shadow-sm outline-none focus:ring-2 appearance-none pr-10"
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                            >
                                <option value="all">Toutes les opérations</option>
                                <option value="operations">Données G.SR & Collecte</option>
                                <option value="dg">Transmissions à la DG</option>
                                <option value="alerts">Rejets / Alertes</option>
                            </select>
                        )}
                    </div>
                </div>

                {/* Content Area */}
                {viewMode === 'tables' ? (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Collecte Table */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-[0_15px_40px_rgba(15,23,42,0.04)] overflow-hidden">
                            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                                <div className="p-2 bg-cyan-100 text-cyan-600 rounded-lg"><Droplets className="w-5 h-5" /></div>
                                <h2 className="font-black text-slate-800 text-xl tracking-tight">Données de Collecte & Épuration</h2>
                                <span className="ml-auto bg-white px-3 py-1 rounded-full text-xs font-bold text-slate-500 border border-slate-200">{selectedDate}</span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm whitespace-nowrap">
                                    <thead className="bg-[#f8f9fa] text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                        <tr>
                                            <th className="px-6 py-4">Centre/STEP</th>
                                            <th className="px-6 py-4">Zone ONA</th>
                                            <th className="px-6 py-4">Vol. Relevé (m³)</th>
                                            <th className="px-6 py-4">Curage (ml)</th>
                                            <th className="px-6 py-4">Point Noirs</th>
                                            <th className="px-6 py-4">DCO Moyen</th>
                                            <th className="px-6 py-4">Validation</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {mockCollecteData.map(row => (
                                            <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4 font-bold text-slate-800">{row.centre}</td>
                                                <td className="px-6 py-4 font-medium text-slate-500">{row.zone}</td>
                                                <td className="px-6 py-4 font-black text-cyan-600 bg-cyan-50/30">{row.volume}</td>
                                                <td className="px-6 py-4 font-medium">{row.curage}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${row.pn > 0 ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-500'}`}>{row.pn}</span>
                                                </td>
                                                <td className="px-6 py-4 font-medium">{row.dco}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-1 rounded-full text-[10px] uppercase tracking-widest font-black ${
                                                        row.status === 'Soumis' ? 'bg-amber-100 text-amber-600' : 
                                                        row.status === 'Rejeté' ? 'bg-rose-100 text-rose-600' : 
                                                        'bg-emerald-100 text-emerald-600'
                                                    }`}>{row.status}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* G.SR Table */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-[0_15px_40px_rgba(15,23,42,0.04)] overflow-hidden">
                            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                                <div className="p-2 bg-fuchsia-100 text-fuchsia-600 rounded-lg"><Zap className="w-5 h-5" /></div>
                                <h2 className="font-black text-slate-800 text-xl tracking-tight">Gestion des Stations de Relevage (G.SR)</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm whitespace-nowrap">
                                    <thead className="bg-[#f8f9fa] text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                        <tr>
                                            <th className="px-6 py-4">Station Relevage</th>
                                            <th className="px-6 py-4">Centre / Unité</th>
                                            <th className="px-6 py-4">Débit Moyen (l/s)</th>
                                            <th className="px-6 py-4">Pompes HS</th>
                                            <th className="px-6 py-4">Énergie (kWh)</th>
                                            <th className="px-6 py-4">Statut G.SR</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {mockGsrData.map(row => (
                                            <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4 font-bold text-slate-800 flex items-center gap-2">
                                                    {row.sr}
                                                </td>
                                                <td className="px-6 py-4 font-medium text-slate-500">{row.centre} ({row.zone})</td>
                                                <td className="px-6 py-4 font-black text-fuchsia-600 bg-fuchsia-50/30">{row.debit}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${row.pompesOut > 0 ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>{row.pompesOut}</span>
                                                </td>
                                                <td className="px-6 py-4 font-medium text-slate-600">{row.energie}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-1 rounded-full text-[10px] uppercase tracking-widest font-black ${
                                                        row.status === 'Alert' ? 'bg-rose-500 text-white' : 
                                                        'bg-slate-100 text-slate-600'
                                                    }`}>{row.status}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                ) : (
                    // Existing Timeline view
                    <div className="bg-white rounded-[2.5rem] p-8 border border-white shadow-[0_20px_50px_rgba(15,23,42,0.06)] relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2"></div>
                        
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <div className="animate-spin w-10 h-10 border-4 border-[#8DC63F] border-t-[#0055A4] rounded-full mb-4"></div>
                                <p className="text-[#0055A4]/60 font-bold uppercase tracking-widest text-xs">Synchronisation du Journal...</p>
                            </div>
                        ) : (
                            <div className="relative z-10 space-y-8 before:absolute before:inset-0 before:ml-[1.25rem] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                                
                                {filteredEvents.map((ev, index) => (
                                    <div key={ev.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                        
                                        <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white shadow-md shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 ${getEventColorCode(ev.type)} transition-transform duration-300 group-hover:scale-110 relative z-20`}>
                                            <EventIcon type={ev.type} />
                                        </div>
                                        
                                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-5 rounded-2xl bg-white border border-slate-100 shadow-sm group-hover:shadow-[0_10px_30px_rgba(0,85,164,0.08)] transition-all group-hover:-translate-y-1 group-hover:border-[#0055A4]/20 relative overflow-hidden">
                                            
                                            {(ev.type === 'data_collecte' || ev.type === 'data_gsr') && (
                                                <div className={`absolute top-0 bottom-0 left-0 w-1 ${ev.type === 'data_collecte' ? 'bg-cyan-500' : 'bg-fuchsia-500'}`}></div>
                                            )}

                                            <div className="flex items-center justify-between mb-3 border-b border-slate-50 pb-3">
                                                <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">{ev.title}</h3>
                                                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase font-bold tracking-widest bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-full shadow-sm">
                                                    <Clock className="w-3 h-3" />
                                                    {formatRelativeTime(ev.timestamp)}
                                                </div>
                                            </div>
                                            
                                            <p className="text-slate-600 font-medium text-sm leading-relaxed mb-4">
                                                {ev.message}
                                            </p>

                                            {ev.metrics && ev.metrics.length > 0 && (
                                                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 mb-4 flex flex-col gap-2">
                                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1 border-b border-slate-200 pb-1">Bilan / Données d'Exploitation</p>
                                                    <div className="grid grid-cols-2 gap-2">
                                                        {ev.metrics.map((m, i) => (
                                                            <div key={i} className="flex flex-col bg-white p-2 rounded-lg border border-slate-100 shadow-sm">
                                                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{m.label}</span>
                                                                <span className={`text-xs font-black tracking-tight ${m.alert ? 'text-rose-500' : 'text-[#0055A4]'}`}>
                                                                    {m.value}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            
                                            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 border-t border-slate-100 pt-3">
                                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white uppercase text-[10px] ${ev.status === 'error' ? 'bg-rose-500' : 'bg-slate-800'}`}>
                                                    {ev.user.charAt(0)}
                                                </div>
                                                Auteur: <span className="text-slate-600">{ev.user}</span>
                                            </div>

                                        </div>
                                    </div>
                                ))}

                                {filteredEvents.length === 0 && (
                                    <div className="text-center py-10 relative z-20">
                                        <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">Aucun événement ne correspond à ce filtre.</p>
                                    </div>
                                )}

                            </div>
                        )}
                    </div>
                )}

            </div>
        </div>
    );
}
