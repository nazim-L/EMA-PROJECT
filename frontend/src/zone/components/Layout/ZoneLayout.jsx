import React, { useState, useEffect, useRef } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { 
    LayoutDashboard, FileSpreadsheet, LogOut, ShieldAlert, 
    GitBranch, BarChart3, Bell, Clock, X, FileText, AlertTriangle, MessageSquare, Send 
} from 'lucide-react';
import { useAuth } from '../../../auth/AuthProvider';

// Live Clock Component
const LiveClock = () => {
    const [time, setTime] = useState(new Date());
    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);
    return (
        <div className="hidden md:flex items-center gap-3 bg-slate-100 border border-slate-200 px-4 py-1.5 rounded-xl">
            <div className="text-right">
                <p className="font-black text-slate-800 text-sm tracking-tighter leading-none">
                    {time.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </p>
                <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest mt-0.5">
                    {time.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
            </div>
            <Clock className="w-4 h-4 text-slate-400 animate-pulse" />
        </div>
    );
};

// Mock DG Notifications (in real app these come from the API)
const DG_NOTIFICATIONS = [
    {
        id: 1,
        type: 'critical',
        title: 'Alerte Critique DG',
        message: 'Vérifier d\'urgence les volumes d\'assainissement reportés pour la région.',
        time: 'Il y a 15 min',
        read: false
    },
    {
        id: 2,
        type: 'directive',
        title: 'Directive Officielle',
        message: 'À partir de ce mois, les arrêts de pompe > 4h doivent être encodés avec la référence de la pièce.',
        time: 'Il y a 3 heures',
        read: false
    },
    {
        id: 3,
        type: 'report',
        title: 'Demande de Rapport',
        message: 'Les coûts d\'énergie déclarés en Janvier semblent anormalement élevés (+40%). Fournir la note de calcul.',
        time: 'Hier, 14:30',
        read: true
    }
];

const notifTypeConfig = {
    critical: { icon: AlertTriangle, color: 'text-rose-500', bg: 'bg-rose-50', border: 'border-rose-100', label: 'Alerte DG' },
    directive: { icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100', label: 'Directive' },
    report: { icon: MessageSquare, color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-100', label: 'Demande' }
};

// Notifications Bell Dropdown
const NotificationsPanel = () => {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState(DG_NOTIFICATIONS);
    const panelRef = useRef(null);
    const unread = notifications.filter(n => !n.read).length;

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));

    return (
        <div className="relative" ref={panelRef}>
            <button
                onClick={() => setOpen(!open)}
                className="relative p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all"
            >
                <Bell className="w-5 h-5" />
                {unread > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white">
                        {unread}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 top-full mt-3 w-96 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
                    {/* Header */}
                    <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
                        <div>
                            <h3 className="font-black text-slate-800 text-sm tracking-tight">Directives de la DG</h3>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                                {unread > 0 ? `${unread} non lu(s)` : 'Tout est lu ✓'}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            {unread > 0 && (
                                <button
                                    onClick={markAllRead}
                                    className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors"
                                >
                                    Tout marquer lu
                                </button>
                            )}
                            <button onClick={() => setOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Notification List */}
                    <div className="divide-y divide-slate-50 max-h-[360px] overflow-y-auto">
                        {notifications.map(notif => {
                            const cfg = notifTypeConfig[notif.type];
                            const Icon = cfg.icon;
                            return (
                                <div
                                    key={notif.id}
                                    onClick={() => setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n))}
                                    className={`px-5 py-4 flex gap-3 cursor-pointer transition-colors ${notif.read ? 'bg-white hover:bg-slate-50' : 'bg-blue-50/40 hover:bg-blue-50/60'}`}
                                >
                                    <div className={`p-2 rounded-xl ${cfg.bg} border ${cfg.border} shrink-0 mt-0.5`}>
                                        <Icon className={`w-4 h-4 ${cfg.color}`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${cfg.bg} ${cfg.color} border ${cfg.border}`}>
                                                {cfg.label}
                                            </span>
                                            {!notif.read && (
                                                <span className="w-2 h-2 bg-rose-500 rounded-full shrink-0"></span>
                                            )}
                                        </div>
                                        <h4 className="font-bold text-slate-800 text-xs mb-1">{notif.title}</h4>
                                        <p className="text-slate-500 text-[11px] leading-relaxed line-clamp-2">{notif.message}</p>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-2 block">{notif.time}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50">
                        <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            Émis par la Direction Générale ONA
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

// ========================
// ZONE LAYOUT
// ========================
const ZoneLayout = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navLink = ({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-blue-600/20 text-blue-400 font-medium' : 'hover:bg-slate-800 hover:text-white'}`;

    return (
        <div className="flex h-screen bg-slate-50">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shadow-xl shrink-0">
                <div className="p-6 border-b border-slate-800">
                    <h1 className="text-xl font-bold text-white flex items-center gap-2">
                        <ShieldAlert className="text-blue-500" />
                        EMA - ZONE
                    </h1>
                    <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider">{user?.name || 'Direction Zone'}</p>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-2">
                    <NavLink to="/zone/dashboard" className={navLink}>
                        <LayoutDashboard size={20} />
                        <span>Tableau de Bord</span>
                    </NavLink>
                    <NavLink to="/zone/bilan" className={navLink}>
                        <FileSpreadsheet size={20} />
                        <span>Explorateur Bilan</span>
                    </NavLink>
                    <NavLink to="/zone/flux" className={navLink}>
                        <GitBranch size={20} />
                        <span>Suivi du Flux</span>
                    </NavLink>
                    <NavLink to="/zone/compare" className={navLink}>
                        <BarChart3 size={20} />
                        <span>Comparaison Unités</span>
                    </NavLink>
                    <NavLink to="/zone/rapports" className={navLink}>
                        <Send size={20} />
                        <span>Rapports & Alertes</span>
                    </NavLink>
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 w-full text-left rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors">
                        <LogOut size={20} />
                        <span>Déconnexion</span>
                    </button>
                </div>
            </aside>

            {/* Main view */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Sticky Top Header */}
                <header className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 z-20 sticky top-0 shrink-0 shadow-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                            En ligne — Direction Régionale ONA
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <LiveClock />
                        <NotificationsPanel />
                        <div className="flex items-center gap-2.5 pl-4 border-l border-slate-200">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                                {(user?.name || 'Z').charAt(0).toUpperCase()}
                            </div>
                            <div className="hidden sm:block text-right">
                                <p className="text-xs font-black text-slate-800 uppercase">{user?.name || 'Dir. Zone'}</p>
                                <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest">Direction de Zone</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-auto bg-slate-50">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default ZoneLayout;

