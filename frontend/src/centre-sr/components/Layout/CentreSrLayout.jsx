import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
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
    DollarSign
} from 'lucide-react';

const CentreSrLayout = () => {
    const { user, logout } = useAuth();
    const location = useLocation();

    const menuItems = [
        { path: '/centre-sr/dashboard', label: 'T.BORD', icon: LayoutDashboard },
        { path: '/centre-sr/infrastructure', label: 'Station de relevage', icon: Settings },
        { path: '/centre-sr/exploitation', label: 'G.SR', icon: Droplets },
        { path: '/centre-sr/costs', label: "Coûts SR", icon: DollarSign },
    ];

    return (
        <div className="flex min-h-screen bg-slate-50 text-black font-sans">
            {/* Sidebar */}
            <aside className="w-72 bg-gradient-to-b from-[#004d40] to-[#00251a] text-white flex flex-col sticky top-0 h-screen shadow-2xl z-50">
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

                        // Special handling for Coûts SR vs G.SR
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
                        onClick={logout}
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
            <main className="flex-1 overflow-x-hidden">
                <div className="container mx-auto max-w-screen-2xl p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default CentreSrLayout;
