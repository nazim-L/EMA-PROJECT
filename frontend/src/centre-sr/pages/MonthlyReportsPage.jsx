import React, { useState } from 'react';
import { Calendar, ChevronRight, CheckCircle2, Circle, AlertCircle, Lock } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const MonthlyReportsPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const currentYear = new Date().getFullYear();
    const [year, setYear] = useState(currentYear);

    // Determine base path (e.g., /centre-sr/exploitation or /centre-sr/costs)
    // Remove query params if any
    const basePath = location.pathname;

    const months = [
        { id: 1, name: 'Janvier', status: 'completed', completion: 100 },
        { id: 2, name: 'Février', status: 'completed', completion: 100 },
        { id: 3, name: 'Mars', status: 'completed', completion: 100 },
        { id: 4, name: 'Avril', status: 'in_progress', completion: 45 },
        { id: 5, name: 'Mai', status: 'pending', completion: 0 },
        { id: 6, name: 'Juin', status: 'locked', completion: 0 },
        { id: 7, name: 'Juillet', status: 'locked', completion: 0 },
        { id: 8, name: 'Août', status: 'locked', completion: 0 },
        { id: 9, name: 'Septembre', status: 'locked', completion: 0 },
        { id: 10, name: 'Octobre', status: 'locked', completion: 0 },
        { id: 11, name: 'Novembre', status: 'locked', completion: 0 },
        { id: 12, name: 'Décembre', status: 'locked', completion: 0 },
    ];

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-500 text-white border-green-500';
            case 'in_progress': return 'bg-amber-500 text-white border-amber-500';
            case 'locked': return 'bg-slate-100 text-slate-300 border-slate-200';
            default: return 'bg-white text-slate-400 border-slate-200';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'completed': return <CheckCircle2 className="w-6 h-6" />;
            case 'in_progress': return <AlertCircle className="w-6 h-6" />;
            case 'locked': return <Lock className="w-5 h-5" />;
            default: return <Circle className="w-6 h-6" />;
        }
    };

    return (
        <div className="space-y-10 animate-in fade-in zoom-in-95 duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tighter uppercase mb-2">
                        Rapports Mensuels
                    </h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">
                        Suivi de l'exploitation et des coûts
                    </p>
                </div>
                <div className="bg-white px-6 py-2 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <button onClick={() => setYear(year - 1)} className="hover:bg-slate-100 p-2 rounded-lg transition-colors">
                        <ChevronRight className="w-5 h-5 rotate-180 text-slate-400" />
                    </button>
                    <span className="text-xl font-black text-[#004d40]">{year}</span>
                    <button onClick={() => setYear(year + 1)} className="hover:bg-slate-100 p-2 rounded-lg transition-colors">
                        <ChevronRight className="w-5 h-5 text-slate-400" />
                    </button>
                </div>
            </div>

            {/* Months Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {months.map(month => (
                    <button
                        key={month.id}
                        disabled={month.status === 'locked'}
                        onClick={() => navigate(`${basePath}/${month.id}?year=${year}`)}
                        className={`
                            relative h-48 rounded-[2rem] p-6 flex flex-col justify-between text-left transition-all duration-300 group
                            ${month.status === 'locked' ? 'bg-slate-50 opacity-90 cursor-not-allowed' : 'bg-white hover:scale-105 hover:shadow-xl border border-slate-100 shadow-lg'}
                        `}
                    >
                        {/* Background Pattern for specific states */}
                        {month.status === 'in_progress' && (
                            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-bl-[4rem] rounded-tr-[2rem] -z-0" />
                        )}
                        {month.status === 'completed' && (
                            <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/10 rounded-bl-[4rem] rounded-tr-[2rem] -z-0" />
                        )}

                        <div className="flex justify-between items-start z-10">
                            <span className={`text-4xl font-black tracking-tighter opacity-20 ${month.status === 'locked' ? 'text-slate-300' : 'text-slate-800'}`}>
                                {String(month.id).padStart(2, '0')}
                            </span>
                            <div className={`p-2 rounded-full border-2 ${getStatusColor(month.status)}`}>
                                {getStatusIcon(month.status)}
                            </div>
                        </div>

                        <div className="z-10">
                            <h3 className={`text-2xl font-black uppercase tracking-tight mb-2 ${month.status === 'locked' ? 'text-slate-300' : 'text-slate-800'}`}>
                                {month.name}
                            </h3>

                            {month.status !== 'locked' && (
                                <div className="space-y-1">
                                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                        <span>Complétude</span>
                                        <span>{month.completion}%</span>
                                    </div>
                                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-1000 ${month.status === 'completed' ? 'bg-green-500' : 'bg-amber-500'}`}
                                            style={{ width: `${month.completion}%` }}
                                        />
                                    </div>
                                </div>
                            )}

                            {month.status === 'locked' && (
                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">
                                    Verrouillé
                                </span>
                            )}
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default MonthlyReportsPage;
