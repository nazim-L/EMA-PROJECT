import React from 'react';
import {
    Building2,
    CalendarDays,
    RefreshCw,
    CheckCircle2,
    ChevronRight,
    History,
    Info,
    Warehouse,
    FileSpreadsheet,
    FileText
} from 'lucide-react';

const WeeklyDataHeader = ({
    selectedDate,
    onDateChange,
    weeklyData,
    onGenerate,
    onSubmit,
    onExportExcel,
    onExportPDF,
    loading,
    centreName,
    isSigned
}) => {
    const getSaturday = (d) => {
        const date = new Date(d);
        const day = date.getDay();
        const diff = (day + 1) % 7;
        const sat = new Date(date);
        sat.setDate(date.getDate() - diff);
        return sat.toISOString().split('T')[0];
    };

    const weekStart = selectedDate ? getSaturday(selectedDate) : '';
    const weekEnd = weekStart ? new Date(new Date(weekStart).getTime() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : '';

    return (
        <div className="bg-white border-b border-slate-200 p-6 md:p-10 shadow-sm relative z-20">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                {/* Left Side: Identification & Date */}
                <div className="flex flex-wrap items-center gap-6 md:gap-10">
                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-ona-gray px-1 ona-title flex items-center gap-2">
                            <Warehouse className="w-3 h-3 text-ona-green" /> Centre d'exploitation
                        </label>
                        <div className="bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-3 min-w-[240px] font-black text-ona-black text-lg uppercase tracking-tight flex items-center gap-4">
                            <div className="w-2.5 h-2.5 bg-ona-green rounded-full animate-pulse"></div>
                            {centreName || "CHARGEMENT..."}
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-ona-gray px-1 ona-title flex items-center gap-2">
                            <CalendarDays className="w-3 h-3 text-ona-green" /> Semaine du rapport
                        </label>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => onDateChange(e.target.value)}
                            className="bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-3 focus:ring-4 focus:ring-ona-green/10 focus:border-ona-green transition-all outline-none font-bold text-ona-black text-lg cursor-pointer shadow-sm"
                        />
                    </div>

                    {selectedDate && (
                        <div className="flex flex-col gap-2 hidden sm:flex">
                            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-ona-gray px-1 ona-title flex items-center gap-2">
                                <Info className="w-3 h-3 text-ona-green" /> Période calculée
                            </label>
                            <div className="bg-ona-green/5 text-ona-green px-6 py-3 rounded-2xl border-2 border-ona-green/10 text-sm font-black tracking-tight ona-title flex items-center gap-3">
                                <span>{weekStart}</span>
                                <ChevronRight className="w-4 h-4 opacity-50" />
                                <span>{weekEnd}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Side: Status & Actions */}
                <div className="flex items-center gap-6">
                    {weeklyData ? (
                        <div className="bg-slate-50 p-4 md:p-6 rounded-[2rem] border-2 border-slate-100 shadow-sm flex flex-col sm:flex-row items-center gap-6">
                            <div className="text-center sm:text-right sm:border-r-2 sm:border-slate-200 sm:pr-8 pr-0 border-r-0 border-b-2 sm:border-b-0 pb-4 sm:pb-0">
                                <span className="text-[10px] uppercase font-black text-ona-gray tracking-[0.2em] block mb-1 ona-title">État Agrégation</span>
                                <div className="flex items-center justify-center sm:justify-end gap-2 text-ona-success font-black text-base ona-title">
                                    <CheckCircle2 className="w-5 h-5" strokeWidth={3} />
                                    CONSOLIDÉ
                                </div>
                            </div>

                            {isSigned ? (
                                <div className="flex flex-wrap justify-center sm:justify-start items-center gap-4">
                                    <div className="flex items-center gap-3 text-[10px] font-bold text-ona-gray uppercase tracking-widest bg-green-50 px-4 py-3 rounded-xl border border-green-100">
                                        <div className="bg-ona-green p-1.5 rounded-full text-white">
                                            <CheckCircle2 className="w-3 h-3" />
                                        </div>
                                        <div>
                                            <div className="text-ona-green font-black">SIGNÉ</div>
                                            <div className="text-[8px] opacity-60">
                                                {new Date(weeklyData.submitted_at).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={onExportExcel}
                                            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-xl font-black shadow-md transition-all transform hover:scale-105 active:scale-95 text-[10px] uppercase tracking-widest ona-title"
                                        >
                                            <FileSpreadsheet className="w-4 h-4" />
                                            EXCEL
                                        </button>
                                        <button
                                            onClick={onExportPDF}
                                            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-xl font-black shadow-md transition-all transform hover:scale-105 active:scale-95 text-[10px] uppercase tracking-widest ona-title"
                                        >
                                            <FileText className="w-4 h-4" />
                                            PDF
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    onClick={() => onSubmit(weeklyData.id)}
                                    disabled={loading}
                                    className="bg-ona-green hover:bg-green-700 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-black shadow-md transition-all transform hover:scale-105 active:scale-95 text-[10px] uppercase tracking-widest ona-title flex items-center gap-2"
                                >
                                    {loading ? <RefreshCw className="animate-spin w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                                    Valider & Signer
                                </button>
                            )}
                        </div>
                    ) : (
                        selectedDate && (
                            <button
                                onClick={() => onGenerate(selectedDate)}
                                disabled={loading}
                                className="bg-ona-green hover:bg-green-800 text-white px-10 py-5 rounded-2xl font-black shadow-xl shadow-green-700/20 transition-all transform hover:scale-105 active:scale-95 uppercase tracking-widest ona-title flex items-center gap-3 text-base"
                            >
                                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                                {loading ? 'AGRÉGATION...' : 'LANCER BILAN'}
                            </button>
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default WeeklyDataHeader;
