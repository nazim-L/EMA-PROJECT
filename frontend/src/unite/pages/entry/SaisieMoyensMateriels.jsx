import React, { useState, useEffect } from 'react';
import { Save, AlertCircle, CheckCircle, RefreshCw, Calendar, Truck, Wrench } from 'lucide-react';
import uniteApi from '../../services/unite.api';

const SaisieMoyensMateriels = () => {
    const [period, setPeriod] = useState({
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear()
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [data, setData] = useState([]);
    const [savedBilan, setSavedBilan] = useState([]);
    const [showSavedBilan, setShowSavedBilan] = useState(false);

    const months = [
        { value: 1, label: 'Janvier' }, { value: 2, label: 'Février' },
        { value: 3, label: 'Mars' }, { value: 4, label: 'Avril' },
        { value: 5, label: 'Mai' }, { value: 6, label: 'Juin' },
        { value: 7, label: 'Juillet' }, { value: 8, label: 'Août' },
        { value: 9, label: 'Septembre' }, { value: 10, label: 'Octobre' },
        { value: 11, label: 'Novembre' }, { value: 12, label: 'Décembre' }
    ];

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

    useEffect(() => {
        fetchData();
    }, [period.month, period.year]);

    const fetchData = async () => {
        try {
            setLoading(true);
            setMessage({ text: '', type: '' });
            const response = await uniteApi.fetchMoyensMateriels({
                month: period.month,
                year: period.year
            });

            if (response.success && response.data) {
                const fetchedRows = Array.isArray(response.data.data) ? response.data.data : [];
                setData(fetchedRows);
                setSavedBilan(fetchedRows);
                setShowSavedBilan(fetchedRows.length > 0);
            }
        } catch (error) {
            console.error("Error fetching means data:", error);
            setMessage({ text: 'Erreur lors du chargement des données.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (index, field, value) => {
        const newData = [...data];
        newData[index][field] = value === '' ? 0 : parseInt(value);
        setData(newData);
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            setMessage({ text: '', type: '' });

            const payload = {
                month: period.month,
                year: period.year,
                moyens: data
            };

            const response = await uniteApi.saveMoyensMateriels(payload);

            if (response.success) {
                setMessage({ text: 'Moyens matériels enregistrés avec succès.', type: 'success' });
                setSavedBilan(data);
                setShowSavedBilan(data.length > 0);
                await fetchData();
                setTimeout(() => setMessage({ text: '', type: '' }), 3000);
            } else {
                setMessage({ text: response.message || "Erreur lors de l'enregistrement.", type: 'error' });
            }
        } catch (error) {
            console.error("Save Error:", error);
            setMessage({
                text: error.response?.data?.message || "Une erreur est survenue lors de l'enregistrement.",
                type: 'error'
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="p-6 lg:p-10 max-w-7xl mx-auto min-h-screen font-sans bg-slate-50/30">
            {/* Page Header */}
            <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-5">
                    <div className="bg-blue-600 p-4 rounded-3xl shadow-xl shadow-blue-500/20">
                        <Truck className="w-8 h-8 text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                            Moyens <span className="text-blue-600">Matériels</span>
                        </h1>
                        <p className="text-slate-500 mt-1 font-medium italic">
                            Roulants d'intervention disponibles et fonctionnels de l'unité
                        </p>
                    </div>
                </div>

                {/* Period Selectors */}
                <div className="flex gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-200">
                    <select
                        value={period.month}
                        onChange={(e) => setPeriod({ ...period, month: parseInt(e.target.value) })}
                        className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                        {months.map(m => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                    </select>
                    <select
                        value={period.year}
                        onChange={(e) => setPeriod({ ...period, year: parseInt(e.target.value) })}
                        className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                        {years.map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Notification Bar */}
            {message.text && (
                <div className={`mb-6 p-4 rounded-2xl flex items-center gap-3 font-semibold text-sm border animate-in fade-in slide-in-from-top-4 duration-300
                    ${message.type === 'error' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'}`}
                >
                    {message.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
                    {message.text}
                </div>
            )}

            {/* Main Content Card */}
            <div className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-slate-50/80">
                                <th rowSpan="2" className="px-8 py-6 text-left text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 min-w-[300px]">
                                    Moyens d'Intervention
                                </th>
                                <th colSpan="2" className="px-6 py-4 text-center text-xs font-black text-blue-700 bg-blue-50/50 uppercase tracking-widest border-b border-l border-slate-100">
                                    Centre
                                </th>
                                <th colSpan="2" className="px-6 py-4 text-center text-xs font-black text-emerald-700 bg-emerald-50/50 uppercase tracking-widest border-b border-l border-slate-100">
                                    STEP
                                </th>
                                <th colSpan="2" className="px-6 py-4 text-center text-xs font-black text-amber-700 bg-amber-50/50 uppercase tracking-widest border-b border-l border-slate-100">
                                    SR
                                </th>
                            </tr>
                            <tr className="bg-slate-50/50 text-center">
                                <th className="px-4 py-3 text-[10px] font-bold text-slate-400 border-b border-l border-slate-100 uppercase">Total</th>
                                <th className="px-4 py-3 text-[10px] font-bold text-red-400 border-b border-slate-100 uppercase">Panne</th>
                                <th className="px-4 py-3 text-[10px] font-bold text-slate-400 border-b border-l border-slate-100 uppercase">Total</th>
                                <th className="px-4 py-3 text-[10px] font-bold text-red-400 border-b border-slate-100 uppercase">Panne</th>
                                <th className="px-4 py-3 text-[10px] font-bold text-slate-400 border-b border-l border-slate-100 uppercase">Total</th>
                                <th className="px-4 py-3 text-[10px] font-bold text-red-400 border-b border-slate-100 uppercase">Panne</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="px-8 py-20 text-center">
                                        <div className="flex flex-col items-center gap-4 text-slate-300">
                                            <RefreshCw className="w-10 h-10 animate-spin" />
                                            <span className="font-bold uppercase tracking-widest text-xs">Chargement...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : data.map((row, idx) => (
                                <tr key={idx} className="hover:bg-slate-50/80 transition-colors group">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-1.5 h-6 bg-slate-200 rounded-full group-hover:bg-blue-400 transition-colors"></div>
                                            <span className="text-sm font-bold text-slate-700">{row.moyen_type}</span>
                                        </div>
                                    </td>

                                    {/* Centre Inputs */}
                                    <td className="px-2 py-3 border-l border-slate-50">
                                        <input
                                            type="number"
                                            value={row.centre_total || ''}
                                            onChange={(e) => handleInputChange(idx, 'centre_total', e.target.value)}
                                            placeholder="0"
                                            className="w-full bg-slate-50/50 border border-slate-100 px-3 py-2 rounded-xl text-center text-sm font-bold text-slate-700 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-400/5 transition-all outline-none"
                                        />
                                    </td>
                                    <td className="px-2 py-3">
                                        <input
                                            type="number"
                                            value={row.centre_panne || ''}
                                            onChange={(e) => handleInputChange(idx, 'centre_panne', e.target.value)}
                                            placeholder="0"
                                            className="w-full bg-red-50/30 border border-red-50 px-3 py-2 rounded-xl text-center text-sm font-bold text-red-600 focus:bg-white focus:border-red-400 focus:ring-4 focus:ring-red-400/5 transition-all outline-none"
                                        />
                                    </td>

                                    {/* STEP Inputs */}
                                    <td className="px-2 py-3 border-l border-slate-50">
                                        <input
                                            type="number"
                                            value={row.step_total || ''}
                                            onChange={(e) => handleInputChange(idx, 'step_total', e.target.value)}
                                            placeholder="0"
                                            className="w-full bg-slate-50/50 border border-slate-100 px-3 py-2 rounded-xl text-center text-sm font-bold text-slate-700 focus:bg-white focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/5 transition-all outline-none"
                                        />
                                    </td>
                                    <td className="px-2 py-3">
                                        <input
                                            type="number"
                                            value={row.step_panne || ''}
                                            onChange={(e) => handleInputChange(idx, 'step_panne', e.target.value)}
                                            placeholder="0"
                                            className="w-full bg-red-50/30 border border-red-50 px-3 py-2 rounded-xl text-center text-sm font-bold text-red-600 focus:bg-white focus:border-red-400 focus:ring-4 focus:ring-red-400/5 transition-all outline-none"
                                        />
                                    </td>

                                    {/* SR Inputs */}
                                    <td className="px-2 py-3 border-l border-slate-50">
                                        <input
                                            type="number"
                                            value={row.sr_total || ''}
                                            onChange={(e) => handleInputChange(idx, 'sr_total', e.target.value)}
                                            placeholder="0"
                                            className="w-full bg-slate-50/50 border border-slate-100 px-3 py-2 rounded-xl text-center text-sm font-bold text-slate-700 focus:bg-white focus:border-amber-400 focus:ring-4 focus:ring-amber-400/5 transition-all outline-none"
                                        />
                                    </td>
                                    <td className="px-2 py-3">
                                        <input
                                            type="number"
                                            value={row.sr_panne || ''}
                                            onChange={(e) => handleInputChange(idx, 'sr_panne', e.target.value)}
                                            placeholder="0"
                                            className="w-full bg-red-50/30 border border-red-50 px-3 py-2 rounded-xl text-center text-sm font-bold text-red-600 focus:bg-white focus:border-red-400 focus:ring-4 focus:ring-red-400/5 transition-all outline-none"
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Footer / Save Action */}
                {!loading && (
                    <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex justify-end">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className={`flex items-center gap-3 px-10 py-5 rounded-3xl text-sm font-black uppercase tracking-widest shadow-2xl transition-all
                                ${saving
                                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                                    : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-600/30 active:scale-95'}`}
                        >
                            {saving ? <RefreshCw className="animate-spin" /> : <Save size={20} />}
                            {saving ? 'Enregistrement...' : 'Enregistrer le bilan'}
                        </button>
                    </div>
                )}
            </div>

            {/* Saved Bilan Table (filtered by selected month/year) */}
            {showSavedBilan && (
                <div className="mt-8 bg-white rounded-[2rem] shadow-[0_14px_35px_rgba(0,0,0,0.04)] border border-slate-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/60">
                        <h2 className="text-xl font-black text-slate-900">
                            Bilan Enregistré
                        </h2>
                        <p className="text-sm text-slate-500 mt-1 font-medium">
                            Données enregistrées pour {months.find(m => m.value === period.month)?.label} {period.year}
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80">
                                    <th rowSpan="2" className="px-8 py-6 text-left text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 min-w-[300px]">
                                        Moyens d'Intervention
                                    </th>
                                    <th colSpan="2" className="px-6 py-4 text-center text-xs font-black text-blue-700 bg-blue-50/50 uppercase tracking-widest border-b border-l border-slate-100">
                                        Centre
                                    </th>
                                    <th colSpan="2" className="px-6 py-4 text-center text-xs font-black text-emerald-700 bg-emerald-50/50 uppercase tracking-widest border-b border-l border-slate-100">
                                        STEP
                                    </th>
                                    <th colSpan="2" className="px-6 py-4 text-center text-xs font-black text-amber-700 bg-amber-50/50 uppercase tracking-widest border-b border-l border-slate-100">
                                        SR
                                    </th>
                                </tr>
                                <tr className="bg-slate-50/50 text-center">
                                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 border-b border-l border-slate-100 uppercase">Total</th>
                                    <th className="px-4 py-3 text-[10px] font-bold text-red-400 border-b border-slate-100 uppercase">Panne</th>
                                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 border-b border-l border-slate-100 uppercase">Total</th>
                                    <th className="px-4 py-3 text-[10px] font-bold text-red-400 border-b border-slate-100 uppercase">Panne</th>
                                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 border-b border-l border-slate-100 uppercase">Total</th>
                                    <th className="px-4 py-3 text-[10px] font-bold text-red-400 border-b border-slate-100 uppercase">Panne</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {savedBilan.map((row, idx) => (
                                    <tr key={`saved-${idx}`} className="hover:bg-slate-50/70 transition-colors">
                                        <td className="px-8 py-4 text-sm font-bold text-slate-700">{row.moyen_type}</td>
                                        <td className="px-4 py-4 text-center font-semibold text-slate-700">{row.centre_total || 0}</td>
                                        <td className="px-4 py-4 text-center font-semibold text-red-600">{row.centre_panne || 0}</td>
                                        <td className="px-4 py-4 text-center font-semibold text-slate-700">{row.step_total || 0}</td>
                                        <td className="px-4 py-4 text-center font-semibold text-red-600">{row.step_panne || 0}</td>
                                        <td className="px-4 py-4 text-center font-semibold text-slate-700">{row.sr_total || 0}</td>
                                        <td className="px-4 py-4 text-center font-semibold text-red-600">{row.sr_panne || 0}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <style>{`
                input[type='number']::-webkit-inner-spin-button, 
                input[type='number']::-webkit-outer-spin-button { 
                    -webkit-appearance: none; 
                    margin: 0; 
                }
                input[type='number'] { -moz-appearance: textfield; }
                
                .animate-in { animation: fadeIn 0.4s ease-out forwards; }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default SaisieMoyensMateriels;
