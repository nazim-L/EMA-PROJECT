import React, { useState, useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import UniteSidebar from './components/layout/UniteSidebar';
import { UniteProvider } from './context/UniteContext';
import { useAuth } from '../auth/AuthProvider';
import { Clock, Bell, X, FileText, AlertTriangle, MessageSquare } from 'lucide-react';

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
                <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest mt-0.5">
                    {time.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
            </div>
            <Clock className="w-4 h-4 text-emerald-500 animate-pulse" />
        </div>
    );
};

// Notifications from Zone Director
const ZONE_NOTIFICATIONS = [
    {
        id: 1, type: 'critical', read: false,
        title: 'Alerte Critique — Direction Zone',
        message: 'Vérifier d\'urgence les volumes d\'assainissement reportés. Rapport avant 16h.',
        time: 'Il y a 25 min'
    },
    {
        id: 2, type: 'directive', read: false,
        title: 'Directive Officielle — Zone',
        message: 'Les saisies quotidiennes doivent être confirmées avant 18h chaque jour ouvrable.',
        time: 'Il y a 4 heures'
    },
    {
        id: 3, type: 'report', read: true,
        title: 'Demande de Rapport — Zone',
        message: 'Fournir la note de calcul détaillée des coûts d\'énergie janvier (+40% signalé).',
        time: 'Hier, 11:00'
    }
];

const notifTypeConfig = {
    critical: { icon: AlertTriangle, color: 'text-rose-500', bg: 'bg-rose-50', border: 'border-rose-100', label: 'Alerte Zone' },
    directive: { icon: FileText, color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-100', label: 'Directive' },
    report: { icon: MessageSquare, color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-100', label: 'Demande' }
};

const NotificationsPanel = () => {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState(ZONE_NOTIFICATIONS);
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
                className="relative p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-all">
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
                            <h3 className="font-black text-slate-800 text-sm">Directives de la Zone</h3>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                                {unread > 0 ? `${unread} non lu(s)` : 'Tout est lu ✓'}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            {unread > 0 && (
                                <button onClick={markAllRead}
                                    className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 hover:bg-emerald-100 transition-colors">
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
                                    className={`px-5 py-4 flex gap-3 cursor-pointer transition-colors ${notif.read ? 'bg-white hover:bg-slate-50' : 'bg-emerald-50/30 hover:bg-emerald-50/50'}`}>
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
                            Émis par la Direction de Zone ONA
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

const UniteLayout = () => {
    const { user } = useAuth();

    return (
        <UniteProvider>
            <div className="flex h-screen bg-slate-50 overflow-hidden">
                <UniteSidebar />
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Sticky Top Header */}
                    <header className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 z-20 sticky top-0 shrink-0 shadow-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                                En ligne — Niveau Unité
                            </span>
                        </div>
                        <div className="flex items-center gap-4">
                            <LiveClock />
                            <NotificationsPanel />
                            <div className="flex items-center gap-2.5 pl-4 border-l border-slate-200">
                                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                                    {(user?.name || 'U').charAt(0).toUpperCase()}
                                </div>
                                <div className="hidden sm:block text-right">
                                    <p className="text-xs font-black text-slate-800 uppercase">{user?.name || 'Admin Unité'}</p>
                                    <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">Responsable Unité</p>
                                </div>
                            </div>
                        </div>
                    </header>
                    {/* Page content */}
                    <main className="flex-1 overflow-auto">
                        <Outlet />
                    </main>
                </div>
            </div>
        </UniteProvider>
    );
};

export default UniteLayout;

