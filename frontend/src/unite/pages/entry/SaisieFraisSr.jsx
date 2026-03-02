import React, { useState, useEffect } from 'react';
import { Save, AlertCircle, CheckCircle, RefreshCw, Calendar, PlusCircle } from 'lucide-react';
import uniteApi from '../../services/unite.api';
import FraisSrForm from '../../components/forms/FraisSrForm';

const SaisieFraisSr = () => {
    const [period, setPeriod] = useState({
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear()
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [data, setData] = useState([]);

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

            const response = await uniteApi.fetchFraisSr({
                month: period.month,
                year: period.year
            });

            if (response.success && response.data) {
                const fetchedData = response.data.data || [];
                const initializedData = fetchedData.map(row => ({
                    ...row,
                    total_general_da: calculateRowTotal(row)
                }));
                setData(initializedData);
            }
        } catch (error) {
            console.error("Error fetching SR costs:", error);
            setMessage({ text: 'Erreur lors du chargement des données.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const calculateRowTotal = (row) => {
        return (
            (parseFloat(row.frais_personnel_cadre) || 0) +
            (parseFloat(row.frais_personnel_maitrise) || 0) +
            (parseFloat(row.frais_personnel_execution) || 0) +
            (parseFloat(row.frais_energie) || 0) +
            (parseFloat(row.achats_pdr) || 0) +
            (parseFloat(row.achats_petit_equipement) || 0) +
            (parseFloat(row.achats_materiels_outillages) || 0) +
            (parseFloat(row.prestations_exterieures) || 0) +
            (parseFloat(row.carburants_lubrifiants) || 0) +
            (parseFloat(row.epi) || 0) +
            (parseFloat(row.quincaillerie) || 0)
        );
    };

    const handleAddRow = (newSrData) => {
        newSrData.total_general_da = calculateRowTotal(newSrData);
        const existingData = data.filter(r => r.sr_name !== newSrData.sr_name);
        setData([newSrData, ...existingData]);
        setIsFormOpen(false);
        setMessage({ text: `SR '${newSrData.sr_name}' ajoutée au tableau. N'oubliez pas d'enregistrer.`, type: 'success' });
        setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            setMessage({ text: '', type: '' });

            const payload = {
                month: parseInt(period.month),
                year: parseInt(period.year),
                frais: data.map(row => ({
                    ...row,
                    frais_personnel_cadre: parseFloat(row.frais_personnel_cadre) || 0,
                    frais_personnel_maitrise: parseFloat(row.frais_personnel_maitrise) || 0,
                    frais_personnel_execution: parseFloat(row.frais_personnel_execution) || 0,
                    frais_energie: parseFloat(row.frais_energie) || 0,
                    achats_pdr: parseFloat(row.achats_pdr) || 0,
                    achats_petit_equipement: parseFloat(row.achats_petit_equipement) || 0,
                    achats_materiels_outillages: parseFloat(row.achats_materiels_outillages) || 0,
                    prestations_exterieures: parseFloat(row.prestations_exterieures) || 0,
                    carburants_lubrifiants: parseFloat(row.carburants_lubrifiants) || 0,
                    epi: parseFloat(row.epi) || 0,
                    quincaillerie: parseFloat(row.quincaillerie) || 0,
                }))
            };

            const response = await uniteApi.saveFraisSr(payload);

            if (response.success) {
                setMessage({ text: 'Les données ont été enregistrées avec succès.', type: 'success' });
                fetchData();
            } else {
                setMessage({ text: response.message || "Erreur lors de l'enregistrement.", type: 'error' });
            }
        } catch (error) {
            console.error("Save Error:", error);
            setMessage({ text: "Une erreur est survenue lors de l'enregistrement.", type: 'error' });
        } finally {
            setSaving(false);
            setTimeout(() => {
                setMessage(prev => prev.type === 'success' ? { text: '', type: '' } : prev);
            }, 4000);
        }
    };

    const FormatCell = ({ value }) => (
        <div className="w-full text-center text-sm text-slate-700 py-3 px-2">
            {value === 0 || value === '0' || !value ? '-' : parseFloat(value).toLocaleString('fr-DZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
    );

    return (
        <div className="p-6 lg:p-10 max-w-[1920px] mx-auto min-h-screen font-sans bg-slate-50/30">
            {/* Header Area */}
            <div className="mb-8 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="w-2 h-8 bg-emerald-500 rounded-full"></div>
                        Frais d'Exploitation <span className="text-emerald-600">des SR</span>
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium max-w-2xl">
                        Remplissez la déclaration mensuelle détaillée des frais d'exploitation de chaque station de relevage de l'unité.
                    </p>
                </div>

                {/* Filters */}
                <div className="flex gap-4 items-center bg-white p-2 rounded-2xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-3 px-3 border-r border-slate-200">
                        <Calendar size={18} className="text-slate-400" />
                        <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Période</span>
                    </div>

                    <select
                        value={period.month}
                        onChange={(e) => setPeriod({ ...period, month: parseInt(e.target.value) })}
                        className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    >
                        {months.map(m => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                    </select>

                    <select
                        value={period.year}
                        onChange={(e) => setPeriod({ ...period, year: parseInt(e.target.value) })}
                        className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 mr-2"
                    >
                        {years.map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>

                    <button
                        onClick={fetchData}
                        disabled={loading}
                        className="p-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 transition-colors"
                        title="Rafraîchir"
                    >
                        <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            {message.text && (
                <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 font-semibold text-sm border animate-fade-in
                    ${message.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}
                >
                    {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                    {message.text}
                </div>
            )}

            <div className="mb-6 flex justify-end">
                {!isFormOpen && (
                    <button
                        onClick={() => setIsFormOpen(true)}
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2"
                    >
                        <PlusCircle size={18} /> Ajouter une SR
                    </button>
                )}
            </div>

            {isFormOpen && (
                <div className="mb-8">
                    <FraisSrForm
                        onSubmit={handleAddRow}
                        onCancel={() => setIsFormOpen(false)}
                    />
                </div>
            )}

            <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200 overflow-hidden flex flex-col">
                <div className="overflow-x-auto custom-scrollbar">
                    {loading && data.length === 0 ? (
                        <div className="p-20 text-center flex flex-col items-center gap-4 text-emerald-600">
                            <span className="w-10 h-10 border-4 border-emerald-500 border-t-emerald-100 rounded-full animate-spin"></span>
                            <p className="font-bold tracking-widest uppercase text-sm">Chargement des formulaires...</p>
                        </div>
                    ) : (
                        <table className="w-full text-left whitespace-nowrap min-w-[1600px] xl:min-w-full border-collapse">
                            <thead>
                                <tr className="bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-widest text-center">
                                    <th rowSpan="2" className="px-4 py-4 border-r border-slate-200 bg-slate-50 sticky left-0 z-10 w-48 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                        SR
                                    </th>
                                    <th colSpan="3" className="px-4 py-3 border-r border-slate-200 bg-emerald-50 text-emerald-800">
                                        1 : Frais du personnel (DA)
                                    </th>
                                    <th rowSpan="2" className="px-4 py-3 border-r border-slate-200 bg-yellow-50 text-yellow-800 whitespace-normal leading-relaxed w-48">
                                        2 : Frais d'énergie (DA)
                                    </th>
                                    <th colSpan="4" className="px-4 py-3 border-r border-slate-200 bg-blue-50 text-blue-800">
                                        3 : Frais de maintenance (DA)
                                    </th>
                                    <th colSpan="3" className="px-4 py-3 border-r border-slate-200 bg-amber-50 text-amber-800">
                                        4 : Autres frais d'exploitation (DA)
                                    </th>
                                    <th rowSpan="2" className="px-4 py-3 bg-slate-800 text-white border-l-2 border-slate-600 sticky right-0 z-10 w-40">
                                        TOTAL
                                    </th>
                                </tr>
                                <tr className="bg-slate-50 border-b-2 border-slate-300 text-[11px] font-bold text-slate-600 text-center tracking-wider">
                                    <th className="px-2 py-3 border-r border-slate-200 bg-emerald-50/20">Cadre</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-emerald-50/20">Maitrise</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-emerald-50/20">Exécution</th>

                                    <th className="px-2 py-3 border-r border-slate-200 bg-blue-50/20">PDR</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-blue-50/20">Petit Equip.</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-blue-50/20">Mat/Outillage</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-blue-50/20">Prestations ext.</th>

                                    <th className="px-2 py-3 border-r border-slate-200 bg-amber-50/20">Carburants</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-amber-50/20">EPI</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-amber-50/20">Quincaillerie</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((row, index) => (
                                    <tr key={index} className={`border-b border-slate-100 hover:bg-slate-50/50 transition-colors group ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/20'}`}>
                                        <td className="border-r border-slate-200 bg-inherit group-hover:bg-slate-50 sticky left-0 z-10 px-4 py-0 h-14 w-48 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                            <div className="font-bold text-slate-800 text-sm whitespace-normal leading-tight line-clamp-2 uppercase">
                                                {row.sr_name}
                                                {row.isNew && <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-800 tracking-tighter">Nouveau</span>}
                                            </div>
                                        </td>

                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.frais_personnel_cadre} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.frais_personnel_maitrise} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.frais_personnel_execution} /></td>
                                        <td className="border-r border-slate-200 p-0 bg-yellow-50/10"><FormatCell value={row.frais_energie} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.achats_pdr} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.achats_petit_equipement} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.achats_materiels_outillages} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.prestations_exterieures} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.carburants_lubrifiants} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.epi} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.quincaillerie} /></td>

                                        <td className="bg-slate-900 border-l-2 border-slate-600 sticky right-0 z-10 p-0 w-40 text-right font-black text-emerald-400 px-4 py-3 text-[15px]">
                                            {row.total_general_da.toLocaleString('fr-DZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {!loading && data.length > 0 && (
                    <div className="bg-slate-50 border-t border-slate-200 p-5 flex justify-end items-center mt-auto shadow-inner">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className={`px-8 py-3.5 rounded-xl font-black text-sm uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg
                                ${saving
                                    ? 'bg-emerald-400 text-white cursor-not-allowed shadow-none'
                                    : 'bg-emerald-600 hover:bg-emerald-500 text-white hover:shadow-emerald-500/25 hover:-translate-y-0.5'
                                }
                            `}
                        >
                            {saving ? (
                                <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> Enregistrement...</>
                            ) : (
                                <><Save size={18} /> Sauvegarder les frais SR</>
                            )}
                        </button>
                    </div>
                )}
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { height: 12px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 8px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 8px; border: 3px solid #f1f5f9; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #94a3b8; }
            `}</style>
        </div >
    );
};

export default SaisieFraisSr;
