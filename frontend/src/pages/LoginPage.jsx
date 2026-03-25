import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { AuthService } from '../services/auth.service';
import {
    Lock,
    Mail,
    Eye,
    EyeOff,
    LogIn,
    AlertCircle,
    Loader2,
    ShieldCheck
} from 'lucide-react';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await AuthService.login(email, password);
            if (response.access_token) {
                login(response.access_token);

                // Redirect based on Role
                const role = response.user?.role?.slug || response.user?.role?.name;
                if (role === 'admin') {
                    navigate('/admin/dashboard');
                } else if (role === 'dg_admin') {
                    navigate('/dg/dashboard');
                } else if (role === 'centre_sr_admin' || role === 'centre_sr_user') {
                    navigate('/centre-sr/dashboard');
                } else if (role === 'unite_admin') {
                    navigate('/unite/dashboard');
                } else if (role === 'zone_admin') {
                    navigate('/zone/dashboard');
                } else {
                    navigate('/communes');
                }
            } else {
                setError('Identifiants invalides. Veuillez réessayer.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Une erreur est survenue lors de la connexion.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-ona-green/5 rounded-full blur-3xl"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-ona-green/5 rounded-full blur-3xl"></div>
            </div>

            <div className="w-full max-w-[1100px] grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[3rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] overflow-hidden relative z-10 border border-slate-100">

                {/* Visual Side */}
                <div className="hidden lg:flex flex-col justify-between p-16 bg-gradient-to-br from-ona-green to-[#006400] text-white relative overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>

                    <div className="relative z-10">
                        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-2xl mb-10 transform -rotate-6">
                            <span className="text-ona-green font-black text-3xl ona-title">ONA</span>
                        </div>
                        <h1 className="text-5xl font-black ona-title leading-tight mb-6">
                            Système de <br /> <span className="text-white/70">Gestion EMA</span>
                        </h1>
                        <p className="text-white/60 text-lg leading-relaxed max-w-sm font-medium">
                            Plateforme centralisée pour le pilotage et le suivi des opérations d'exploitation.
                        </p>
                    </div>

                    <div className="relative z-10 space-y-8">
                        <div className="flex items-center gap-6 group">
                            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-white/20 transition-all">
                                <ShieldCheck className="w-7 h-7" />
                            </div>
                            <div>
                                <h4 className="font-bold text-xl ona-title">Sécurité Accrue</h4>
                                <p className="text-white/50 text-sm">Accès sécurisé par authentification multi-facteurs.</p>
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 text-white/30 text-xs font-bold uppercase tracking-[0.3em]">
                        &copy; 2026 Office National de l'Assainissement
                    </div>
                </div>

                {/* Form Side */}
                <div className="p-12 lg:p-20 flex flex-col justify-center">
                    <div className="mb-12">
                        <h2 className="text-3xl font-black text-ona-black ona-title mb-3">Connexion</h2>
                        <p className="text-ona-gray font-medium">Renseignez vos identifiants pour accéder à votre espace.</p>
                    </div>

                    {error && (
                        <div className="bg-ona-red/5 border-l-4 border-ona-red p-5 rounded-2xl mb-8 flex items-center gap-4 animate-in fade-in slide-in-from-top-2">
                            <AlertCircle className="w-6 h-6 text-ona-red shrink-0" />
                            <p className="text-ona-red font-bold text-sm tracking-tight">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-2">
                            <label className="text-[11px] font-black uppercase tracking-[0.2em] text-ona-gray px-1 ona-title">Adresse Email</label>
                            <div className="relative group">
                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-ona-gray group-focus-within:text-ona-green transition-colors" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="nom@ona.dz"
                                    autoComplete="username"
                                    required
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-14 pr-6 py-5 focus:ring-4 focus:ring-ona-green/10 focus:border-ona-green outline-none font-bold text-ona-black transition-all placeholder:text-ona-gray/40 text-lg"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center px-1">
                                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-ona-gray ona-title">Mot de Passe</label>
                                <button type="button" className="text-[10px] font-black uppercase tracking-widest text-ona-green hover:underline">Oublié ?</button>
                            </div>
                            <div className="relative group">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-ona-gray group-focus-within:text-ona-green transition-colors" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••••••"
                                    autoComplete="current-password"
                                    required
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-14 pr-14 py-5 focus:ring-4 focus:ring-ona-green/10 focus:border-ona-green outline-none font-bold text-ona-black transition-all placeholder:text-ona-gray/40 text-lg"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-5 top-1/2 -translate-y-1/2 text-ona-gray hover:text-ona-green transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <div className="pt-6">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-ona-green to-green-700 text-white font-black py-6 rounded-2xl shadow-[0_20px_40px_rgba(0,128,0,0.3)] hover:shadow-[0_25px_50px_rgba(0,128,0,0.4)] transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-4 text-xl ona-title uppercase tracking-widest disabled:opacity-70 disabled:grayscale"
                            >
                                {loading ? (
                                    <Loader2 className="w-7 h-7 animate-spin" />
                                ) : (
                                    <>
                                        <LogIn className="w-7 h-7" />
                                        Se Connecter
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    <div className="mt-16 text-center">
                        <p className="text-ona-gray text-xs font-bold uppercase tracking-widest">
                            Besoin d'assistance ? <span className="text-ona-green cursor-pointer hover:underline">Contactez le support IT</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
