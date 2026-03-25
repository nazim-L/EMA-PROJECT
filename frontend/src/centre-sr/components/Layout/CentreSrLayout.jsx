import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../auth/AuthProvider';
import {
    Activity,
    LayoutDashboard,
    Droplets,
    Zap,
    AlertTriangle,
    LogOut,
    UserCircle2,
    ChevronRight,
    Settings,
    FileText,
    DollarSign,
    Clock,
    Bell,
    X,
    MessageSquare
} from 'lucide-react';

// Live Clock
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
                <p className="text-[9px] font-bold text-teal-700 uppercase tracking-widest mt-0.5">
                    {time.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
            </div>
            <Clock className="w-4 h-4 text-teal-600 animate-pulse" />
        </div>
    );
};

// Notifications from Unite (Centre SR only receives)
const UNITE_NOTIFICATIONS = [
    {
        id: 1, type: 'critical', read: false,
        title: 'Alerte Urgente — Responsable Unité',
        message: 'Vérifier l\'état de la station SR et signaler tout incident dans l\'heure.',
        time: 'Il y a 5 min'
    },
    {
        id: 2, type: 'directive', read: false,
        title: 'Directive — Unité',
        message: 'Toutes les données d\'exploitation doivent être saisies et soumises avant 17h00.',
        time: 'Il y a 2 heures'
    },
    {
        id: 3, type: 'report', read: true,
        title: 'Demande de Rapport — Unité',
        message: 'Fournir le rapport détaillé sur la consommation énergétique de la SR ce mois.',
        time: 'Hier, 08:30'
    }
];

const notifTypeConfig = {
    critical: { icon: AlertTriangle, color: 'text-rose-500', bg: 'bg-rose-50', border: 'border-rose-100', label: 'Alerte Unité' },
    directive: { icon: FileText, color: 'text-teal-700', bg: 'bg-teal-50', border: 'border-teal-100', label: 'Directive' },
    report: { icon: MessageSquare, color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-100', label: 'Demande' }
};

const NotificationsPanel = () => {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState(UNITE_NOTIFICATIONS);
    const panelRef = useRef(null);
    const unread = notifications.filter(n => !n.read).length;

    useEffect(() => {
        const handler = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));

    return (
        <div className="relative" ref={panelRef}>
            <button onClick={() => setOpen(!open)}
                className="relative p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 hover:text-teal-700 hover:border-teal-200 hover:bg-teal-50 transition-all">
                <Bell className="w-5 h-5" />
                {unread > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white">
                        {unread}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 top-full mt-3 w-96 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
                        <div>
                            <h3 className="font-black text-slate-800 text-sm">Directives de l'Unité</h3>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                                {unread > 0 ? `${unread} non lu(s)` : 'Tout est lu ✓'}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            {unread > 0 && (
                                <button onClick={markAllRead}
                                    className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-100 hover:bg-teal-100 transition-colors">
                                    Tout marquer lu
                                </button>
                            )}
                            <button onClick={() => setOpen(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <div className="divide-y divide-slate-50 max-h-[340px] overflow-y-auto">
                        {notifications.map(notif => {
                            const cfg = notifTypeConfig[notif.type];
                            const Icon = cfg.icon;
                            return (
                                <div key={notif.id}
                                    onClick={() => setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n))}
                                    className={`px-5 py-4 flex gap-3 cursor-pointer transition-colors ${notif.read ? 'bg-white hover:bg-slate-50' : 'bg-teal-50/30 hover:bg-teal-50/50'}`}>
                                    <div className={`p-2 rounded-xl ${cfg.bg} border ${cfg.border} shrink-0 mt-0.5`}>
                                        <Icon className={`w-4 h-4 ${cfg.color}`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${cfg.bg} ${cfg.color} border ${cfg.border}`}>
                                                {cfg.label}
                                            </span>
                                            {!notif.read && <span className="w-2 h-2 bg-rose-500 rounded-full shrink-0"></span>}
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
                            Émis par l'Unité ONA
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

const CentreSrLayout = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        { path: '/centre-sr/dashboard', label: 'T.BORD', icon: LayoutDashboard },
        { path: '/centre-sr/infrastructure', label: 'Station de relevage', icon: Settings },
        { path: '/centre-sr/exploitation', label: 'G.SR', icon: Droplets },
        { path: '/centre-sr/costs', label: "Coûts SR", icon: DollarSign },
    ];

    return (
        <div className="flex h-screen bg-slate-50 text-black font-sans overflow-hidden">
            {/* Sidebar */}
            <aside className="w-72 bg-gradient-to-b from-[#004d40] to-[#00251a] text-white flex flex-col sticky top-0 h-screen shadow-2xl z-50 shrink-0">
                <div className="p-8 border-b border-white/10">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-inner group transition-transform hover:scale-110">
                            <span className="text-[#004d40] font-black text-2xl ona-title">SR</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xl font-extrabold tracking-tight ona-title">ONA</span>
                            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/60">Centre SR</span>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 p-6 space-y-2 overflow-y-auto">
                    {menuItems.map(item => {
                        const Icon = item.icon;
                        const searchParams = new URLSearchParams(location.search);
                        const currentTab = searchParams.get('tab');

                        let isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));

                        if (item.path === '/centre-sr/costs') {
                            isActive = currentTab === 'costs';
                        } else if (item.path === '/centre-sr/exploitation') {
                            isActive = location.pathname.startsWith('/centre-sr/exploitation') && currentTab !== 'costs';
                        }

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center justify-between px-5 py-4 rounded-2xl font-bold transition-all duration-300 group ${isActive
                                    ? 'bg-white text-[#004d40] shadow-xl translate-x-2'
                                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-[#004d40]' : 'text-white/60 group-hover:text-white'}`} strokeWidth={2.5} />
                                    <span className="tracking-tight">{item.label}</span>
                                </div>
                                {isActive && <ChevronRight className="w-4 h-4" strokeWidth={3} />}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-6 border-t border-white/10 bg-black/10">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-4 w-full px-5 py-4 rounded-2xl text-white/80 hover:bg-red-600 hover:text-white font-black transition-all duration-300 group uppercase text-xs tracking-widest"
                    >
                        <LogOut className="w-5 h-5 text-white/60 group-hover:text-white" strokeWidth={2.5} />
                        Déconnexion
                    </button>
                    <div className="mt-6 px-5 py-4 bg-black/20 rounded-2xl border border-white/5 flex items-center gap-3">
                        <UserCircle2 className="w-8 h-8 text-white/40" strokeWidth={1.5} />
                        <div>
                            <p className="text-[10px] uppercase font-black text-white/40 mb-0.5 tracking-tighter">Utilisateur</p>
                            <p className="text-sm font-extrabold text-white tracking-tight">{user?.name || 'Responsable SR'}</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Sticky Top Header */}
                <header className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 z-20 sticky top-0 shrink-0 shadow-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-teal-600 animate-pulse"></div>
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                            En ligne — Centre SR
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <LiveClock />
                        <NotificationsPanel />
                        <div className="flex items-center gap-2.5 pl-4 border-l border-slate-200">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#004d40] to-[#00251a] flex items-center justify-center text-white font-bold text-sm shadow-sm">
                                {(user?.name || 'S').charAt(0).toUpperCase()}
                            </div>
                            <div className="hidden sm:block text-right">
                                <p className="text-xs font-black text-slate-800 uppercase">{user?.name || 'Resp. SR'}</p>
                                <p className="text-[9px] font-bold text-teal-700 uppercase tracking-widest">Centre SR</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-auto">
                    <div className="container mx-auto max-w-screen-2xl p-8">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default CentreSrLayout;

