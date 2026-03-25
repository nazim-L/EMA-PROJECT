import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider';
import { 
  BarChart3, 
  Map, 
  Layers, 
  Home, 
  Activity, 
  Users, 
  Settings, 
  LogOut,
  ChevronRight,
  ShieldCheck,
  Link2
} from 'lucide-react';

const AdminSidebar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { icon: <Home size={20} />, label: 'Tableau de Bord', path: '/admin/dashboard' },
    { type: 'divider', label: 'SYSTEME' },
    { icon: <ShieldCheck size={20} />, label: 'Utilisateurs & Accès', path: '/admin/users-management' },
    { icon: <Layers size={20} />, label: 'Structure EMA', path: '/admin/structure' },
  ];

  return (
    <div className="w-64 h-screen bg-slate-900 text-white flex flex-col fixed left-0 top-0 z-50 shadow-2xl transition-all duration-300">
      {/* Brand Header */}
      <div className="p-6 flex items-center gap-3 border-b border-white/10">
        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Settings className="text-white" size={24} strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="font-bold text-xl tracking-tight">Admin <span className="text-blue-500">EMA</span></h1>
          <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Niveau 0 - Système</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto space-y-1 scrollbar-hide">
        {menuItems.map((item, index) => {
          if (item.type === 'divider') {
            return (
              <div key={index} className="pt-6 pb-2 px-4">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">{item.label}</p>
              </div>
            );
          }

          const isLinkActive = pathname.startsWith(item.path);

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                ${isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' 
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'}
              `}
            >
              <span className={`transition-transform duration-200 ${isLinkActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                {item.icon}
              </span>
              <span className="flex-1 font-medium text-sm">{item.label}</span>
              {isLinkActive && <ChevronRight size={14} className="opacity-60" />}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer / User Profile Brief */}
      <div className="p-4 mt-auto border-t border-white/10">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
        >
          <LogOut size={20} />
          <span className="font-medium text-sm">Déconnexion</span>
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;
