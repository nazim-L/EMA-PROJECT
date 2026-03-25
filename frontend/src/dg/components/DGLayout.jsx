import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider';
import { 
    LayoutDashboard, 
    Map as MapIcon, 
    Database, 
    Bell, 
    User, 
    LogOut,
    Menu,
    X,
    Building2,
    ShieldCheck,
    Clock,
    Activity,
    FileText
} from 'lucide-react';

// Shared Live Clock for the entire DG Interface
const LiveClock = () => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-4 py-1.5 rounded-2xl shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] hidden md:flex">
            <div className="text-right">
                <p className="font-black text-slate-800 text-sm tracking-tighter leading-none">
                    {time.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </p>
                <p className="text-[9px] font-bold text-[#0055A4] uppercase tracking-widest mt-0.5">
                    {time.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}
                </p>
            </div>
            <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                <Clock className="w-4 h-4 text-[#8DC63F] animate-pulse" />
            </div>
        </div>
    );
};

const DGLayout = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const NAVIGATION = [
        { name: 'Dashboard', path: '/dg/dashboard', icon: LayoutDashboard },
        { name: 'Quotidien', path: '/dg/quotidien', icon: Activity },
        { name: 'Zones', path: '/dg/zones', icon: MapIcon },
        { name: 'Bilan National', path: '/dg/bilan', icon: Database },
        { name: 'Rapports & Alertes', path: '/dg/rapports', icon: FileText },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
            {/* Sidebar with ONA Brand Gradient */}
            <aside className={`${isSidebarOpen ? 'w-72' : 'w-20'} bg-gradient-to-b from-[#003B73] via-[#0055A4] to-[#8DC63F] shadow-2xl transition-all duration-500 flex flex-col z-30 relative overflow-hidden`}>
                {/* Decorative Overlay */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay pointer-events-none"></div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2"></div>
                
                <div className="p-6 flex items-center gap-4 relative z-10 border-b border-white/10">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-black/20">
                        <ShieldCheck className="text-[#0055A4] w-7 h-7" />
                    </div>
                    {isSidebarOpen && (
                        <div className="overflow-hidden whitespace-nowrap">
                            <h1 className="text-white font-black text-2xl tracking-tighter drop-shadow-md">ONA <span className="text-[#8DC63F]">DG</span></h1>
                            <p className="text-[10px] text-white/80 font-bold uppercase tracking-[0.2em]">Pilotage National</p>
                        </div>
                    )}
                </div>

                <nav className="mt-8 flex-1 px-4 space-y-3 relative z-10">
                    {NAVIGATION.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                className={`flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 group ${
                                    isActive(item.path) 
                                    ? 'bg-white/20 text-white shadow-xl shadow-black/10 backdrop-blur-md border border-white/20' 
                                    : 'text-white/70 hover:bg-white/10 hover:text-white border border-transparent hover:border-white/10'
                                }`}
                            >
                                <Icon className={`w-6 h-6 shrink-0 ${isActive(item.path) ? 'text-white' : 'group-hover:scale-110 transition-transform'}`} />
                                {isSidebarOpen && <span className="font-bold text-sm tracking-wide">{item.name}</span>}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-white/10 relative z-10">
                    <button 
                        onClick={handleLogout}
                        className="flex items-center gap-4 w-full p-4 rounded-2xl text-white/90 hover:bg-rose-500/20 hover:text-white transition-all duration-300 group border border-transparent hover:border-rose-500/30"
                    >
                        <LogOut className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                        {isSidebarOpen && <span className="font-bold text-sm tracking-wide">Déconnexion</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
                {/* Navbar */}
                <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 z-20 sticky top-0">
                    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors">
                        {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>

                    <div className="flex items-center gap-6">
                        <LiveClock />
                        <div className="p-2.5 rounded-full bg-slate-50 text-slate-400 relative hover:text-[#0055A4] transition-colors cursor-pointer border border-transparent hover:border-slate-200 hidden sm:block">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
                        </div>
                        
                        <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-black text-slate-800 uppercase">{user?.name || 'Administrateur DG'}</p>
                                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest leading-none">Direction Générale</p>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-bold overflow-hidden shadow-sm">
                                <User className="w-6 h-6" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-y-auto scroll-smooth">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default DGLayout;
