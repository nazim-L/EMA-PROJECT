import React from 'react';
import {
    MapPin,
    Calendar,
    CheckCircle2,
    Send,
    Lock,
    Plus,
    Activity
} from 'lucide-react';

const DailyDataHeader = ({
    communes,
    selectedCommuneId,
    selectedDate,
    onCommuneChange,
    onDateChange,
    dailyHeader,
    onSubmit,
    onCreate,
    loading,
    isSigned
}) => {
    return (
        <div className="bg-white border-b border-slate-200 p-10 py-12 shadow-md">
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-10">
                <div className="flex flex-wrap items-end gap-10">
                    <div className="flex flex-col gap-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-ona-gray px-1 ona-title flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-ona-green" /> Commune
                        </label>
                        <select
                            value={selectedCommuneId || ''}
                            onChange={(e) => onCommuneChange(e.target.value)}
                            className="bg-slate-50 border-2 border-slate-100 rounded-[1.2rem] px-6 py-4 focus:ring-4 focus:ring-ona-green/10 focus:border-ona-green transition-all outline-none min-w-[350px] font-bold text-ona-black text-lg appearance-none cursor-pointer"
                        >
                            <option value="">Sélectionner une commune</option>
                            {communes.map(c => (
                                <option key={c?.id} value={c?.id}>{(c?.name || 'SANS NOM')?.toString()?.toUpperCase()}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-ona-gray px-1 ona-title flex items-center gap-2">
                            <Calendar className="w-3 h-3 text-ona-green" /> Date d'exploitation
                        </label>
                        <input
                            type="date"
                            value={selectedDate || ''}
                            onChange={(e) => onDateChange(e.target.value)}
                            className="bg-slate-50 border-2 border-slate-100 rounded-[1.2rem] px-6 py-4 focus:ring-4 focus:ring-ona-green/10 focus:border-ona-green transition-all outline-none font-bold text-ona-black text-lg cursor-pointer"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-8">
                    {dailyHeader ? (
                        <div className="flex items-center gap-10 bg-slate-50 p-6 px-10 rounded-[2rem] border-2 border-slate-100 shadow-inner">
                            <div className="text-right border-r-2 border-slate-200 pr-10">
                                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-ona-gray mb-2 ona-title">État du Rapport</div>
                                {isSigned ? (
                                    <div className="text-lg font-black flex items-center gap-3 ona-title text-ona-green">
                                        <CheckCircle2 className="w-5 h-5" />
                                        SIGNÉ NUMÉRIQUEMENT
                                    </div>
                                ) : (
                                    <div className={`text-lg font-black flex items-center gap-3 ona-title ${dailyHeader?.status === 'draft' ? 'text-blue-600' :
                                        dailyHeader?.status === 'submitted' ? 'text-ona-success' : 'text-ona-red'
                                        }`}>
                                        <div className="relative flex h-3 w-3">
                                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dailyHeader?.status === 'draft' ? 'bg-blue-600' :
                                                dailyHeader?.status === 'submitted' ? 'bg-ona-success' : 'bg-ona-red'
                                                }`}></span>
                                            <span className={`relative inline-flex rounded-full h-3 w-3 ${dailyHeader?.status === 'draft' ? 'bg-blue-600' :
                                                dailyHeader?.status === 'submitted' ? 'bg-ona-success' : 'bg-ona-red'
                                                }`}></span>
                                        </div>
                                        {(dailyHeader?.status?.toString() || 'INCONNU').toUpperCase()}
                                    </div>
                                )}
                            </div>

                            {!isSigned && dailyHeader?.status === 'draft' && (
                                <button
                                    onClick={() => onSubmit(dailyHeader.id)}
                                    disabled={loading}
                                    className="bg-ona-green hover:bg-green-700 disabled:opacity-50 text-white px-10 py-5 rounded-[1.5rem] font-black shadow-2xl shadow-green-700/25 transition-all transform hover:scale-105 active:scale-95 text-sm uppercase tracking-widest ona-title flex items-center gap-3"
                                >
                                    {loading ? <Activity className="animate-spin w-5 h-5" /> : <Send className="w-5 h-5" />}
                                    Soumettre le Rapport
                                </button>
                            )}

                            {isSigned && (
                                <div className="flex items-center gap-4 text-xs font-bold text-ona-gray uppercase tracking-widest">
                                    <div className="bg-green-100/50 p-3 rounded-full">
                                        <Lock className="w-4 h-4 text-ona-green" />
                                    </div>
                                    <div>
                                        <div>Signé le {dailyHeader?.submitted_at ? new Date(dailyHeader.submitted_at).toLocaleDateString() : 'Date inconnue'}</div>
                                        <div className="text-[10px] opacity-70">Hash: {dailyHeader?.signature_hash?.substring?.(0, 10) || 'N/A'}...</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        selectedCommuneId && selectedDate && (
                            <button
                                onClick={onCreate}
                                disabled={loading}
                                className="bg-gradient-to-r from-ona-green to-green-700 hover:shadow-green-700/40 disabled:opacity-50 text-white px-14 py-6 rounded-[2rem] font-black shadow-[0_15px_35px_rgba(0,128,0,0.35)] transition-all transform hover:scale-105 active:scale-95 text-lg uppercase tracking-widest ona-title flex items-center gap-4"
                            >
                                {loading ? <Activity className="animate-spin w-6 h-6" /> : <Plus className="w-7 h-7" strokeWidth={3} />}
                                Initialiser maintenant
                            </button>
                        )
                    )}
                </div>
            </div>

            {dailyHeader && (dailyHeader.is_locked || isSigned) && (
                <div className="mt-10 p-6 bg-slate-50 border-2 border-slate-200 rounded-[1.5rem] text-slate-600 text-sm font-extrabold flex items-center gap-5 transition-all">
                    <div className="bg-slate-200 p-2 rounded-xl text-slate-600">
                        <Lock className="w-6 h-6" strokeWidth={2.5} />
                    </div>
                    <span className="uppercase tracking-wide">
                        {isSigned ? 'Rapport signé numériquement et verrouillé.' : 'Rapport Verrouillé : Modification impossible.'}
                    </span>
                </div>
            )}
        </div>
    );
};

export default DailyDataHeader;
