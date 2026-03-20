import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileSpreadsheet, LogOut, ShieldAlert, GitBranch, BarChart3 } from 'lucide-react';
import { useAuth } from '../../../auth/AuthProvider';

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
            {/* Nav / Sidebar */}
            <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shadow-xl">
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
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 w-full text-left rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors">
                        <LogOut size={20} />
                        <span>Déconnexion</span>
                    </button>
                </div>
            </aside>

            {/* Main view */}
            <main className="flex-1 overflow-auto bg-slate-50">
                <Outlet />
            </main>
        </div>
    );
};

export default ZoneLayout;
