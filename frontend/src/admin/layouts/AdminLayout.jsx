import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider';
import AdminSidebar from './AdminSidebar';
import { 
  Bell, 
  Search, 
  User as UserIcon, 
  Menu, 
  X,
  LogOut,
  ChevronDown,
  Globe,
  Settings,
  Clock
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
                <p className="text-[9px] font-bold text-blue-700 uppercase tracking-widest mt-0.5">
                    {time.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
            </div>
            <Clock className="w-4 h-4 text-blue-600 animate-pulse" />
        </div>
    );
};

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 ml-64 overflow-hidden relative">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-40 shadow-sm shadow-slate-200/50">
          <div className="flex items-center gap-6 flex-1 max-w-xl">
            <div className="relative group w-full hidden md:block">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                <Search size={18} />
              </span>
              <input 
                type="text" 
                placeholder="Rechercher (Utilisateurs, Zones, Codes...)" 
                className="w-full bg-slate-100 border-none rounded-2xl py-2.5 pl-12 pr-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all outline-none text-slate-700"
              />
            </div>
            <div className="md:hidden">
               <Globe className="text-blue-600" size={24} />
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Live Clock */}
            <div className="hidden lg:block pr-6 border-r border-slate-200">
              <LiveClock />
            </div>

            {/* Notifications */}
            <button className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-blue-50 hover:text-blue-600 transition-all">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
            </button>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-3 p-1.5 pr-3 rounded-2xl border border-transparent hover:border-slate-200 hover:bg-slate-50 transition-all active:scale-95"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                  <UserIcon size={20} />
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-bold text-slate-900 leading-none mb-0.5">{user?.name || "Administrateur"}</p>
                  <p className="text-[10px] text-slate-500 font-medium uppercase tracking-tight leading-none">{user?.role?.name || "Admin"}</p>
                </div>
                <ChevronDown size={14} className={`text-slate-400 transition-transform duration-300 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-3 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-200/60 z-50 py-2 animate-in fade-in slide-in-from-top-4 duration-200">
                  <div className="px-4 py-2 border-b border-slate-100 mb-1">
                    <p className="text-xs text-slate-500">Connecté en tant que</p>
                    <p className="text-sm font-bold truncate text-slate-800">{user?.email}</p>
                  </div>
                  <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                    <UserIcon size={16} /> Profil Système
                  </button>
                  <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                    <Settings size={16} /> Paramètres
                  </button>
                  <div className="h-px bg-slate-100 my-1 mx-2" />
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={16} /> Déconnexion
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 overflow-y-auto p-8 scrollbar-hide">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
