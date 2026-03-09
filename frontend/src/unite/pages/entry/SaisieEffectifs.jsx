import React, { useState, useEffect } from 'react';
import { Save, AlertCircle, CheckCircle, RefreshCw, Calendar, Users, PlusCircle, Briefcase, GraduationCap, UserPlus } from 'lucide-react';
import uniteApi from '../../services/unite.api';
import EffectifForm from '../../components/forms/EffectifForm';
import ModuleFilters from '../../components/dashboard/ModuleFilters';

const SaisieEffectifs = () => {
    const [filters, setFilters] = useState({
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        search: '',
        status: 'all'
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [uniteName, setUniteName] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);

    // 3 rows: permanent, daip, cta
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
        fetchData(filters);
    }, [filters.month, filters.year]);

    const fetchData = async (currentFilters = filters) => {
        try {
            setLoading(true);
            const response = await uniteApi.fetchEffectifs({
                month: currentFilters.month,
                year: currentFilters.year
            });

            if (response.success) {
                setData(response.data.data || []);
                setUniteName(response.data.unite_name || 'Unité');
            }
        } catch (error) {
            console.error("Error fetching effectifs:", error);
            setMessage({ text: 'Erreur lors du chargement des données.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleFormSubmit = (formData) => {
        const newData = [...data];
        const index = newData.findIndex(item => item.type === formData.type);

        // Calculate row total for visualization
        const total =
            formData.siege_cadre + formData.siege_maitrise + formData.siege_execution +
            formData.step_cadre + formData.step_maitrise + formData.step_execution +
            formData.centres_cadre + formData.centres_maitrise + formData.centres_execution +
            formData.sr_cadre + formData.sr_maitrise + formData.sr_execution;

        const rowWithLabel = {
            ...formData,
            label: getLabelForType(formData.type),
            total_row: total
        };

        if (index !== -1) {
            newData[index] = rowWithLabel;
        } else {
            newData.push(rowWithLabel);
        }

        setData(newData);
        setIsFormOpen(false);
        setMessage({ text: 'Données ajoutées au tableau. N\'oubliez pas de sauvegarder.', type: 'success' });
        setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    };

    const getLabelForType = (type) => {
        switch (type) {
            case 'permanent': return 'Effectifs';
            case 'daip': return 'DAIP';
            case 'cta': return 'CTA';
            default: return type;
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const payload = {
                month: filters.month,
                year: filters.year,
                effectifs: data
            };

            const response = await uniteApi.saveEffectifs(payload);

            if (response.success) {
                setMessage({ text: 'Données enregistrées avec succès.', type: 'success' });
                fetchData();
            }
        } catch (error) {
            console.error("Save Error:", error);
            setMessage({ text: 'Erreur lors de l\'enregistrement.', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    // Calculate vertical totals
    const getColumnTotal = (columnName) => {
        return data.reduce((sum, row) => sum + (parseInt(row[columnName]) || 0), 0);
    };

    const Cell = ({ value, isTotal = false }) => (
        <td className={`px-2 py-3 border-r border-slate-200 text-center font-bold text-sm ${isTotal ? 'bg-emerald-50 text-emerald-700' : 'text-slate-700'}`}>
            {value === 0 ? '0' : value}
        </td>
    );

    const totalPermanent = data.find(d => d.type === 'permanent')?.total_row || 0;
    const totalDaip = data.find(d => d.type === 'daip')?.total_row || 0;
    const totalCta = data.find(d => d.type === 'cta')?.total_row || 0;
    const totalGlobal = data.reduce((acc, row) => acc + (row.total_row || 0), 0);

    return (
        <div className="p-6 lg:p-10 max-w-[1920px] mx-auto min-h-screen font-sans bg-slate-50/30">
            {/* Header Area */}
            <div className="mb-2 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="w-2 h-8 bg-emerald-500 rounded-full"></div>
                        Effectifs <span className="text-emerald-600">Opérationnels</span>
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">
                        Déclaration mensuelle des effectifs par affectation et par catégorie.
                    </p>
                </div>
                <div className="flex justify-end pt-4 xl:pt-0">
                    {!isFormOpen && (
                        <button
                            onClick={() => setIsFormOpen(true)}
                            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl shadow-xl shadow-emerald-500/25 transition-all flex items-center gap-2"
                        >
                            <PlusCircle size={18} /> Saisir des Effectifs
                        </button>
                    )}
                </div>
            </div>

            {/* Dashboard KPI's */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 mt-6">
                <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-200/40 border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-bold text-slate-400 mb-1">Total ONA</p>
                        <h3 className="text-3xl font-black text-slate-800">{totalPermanent}</h3>
                        <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-wide">Permanents</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                        <Briefcase className="w-7 h-7" />
                    </div>
                </div>

                <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-200/40 border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-bold text-slate-400 mb-1">Total DAIP</p>
                        <h3 className="text-3xl font-black text-slate-800">{totalDaip}</h3>
                        <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-wide">Dispositif DAIP</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                        <GraduationCap className="w-7 h-7" />
                    </div>
                </div>

                <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-200/40 border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-bold text-slate-400 mb-1">Total CTA</p>
                        <h3 className="text-3xl font-black text-slate-800">{totalCta}</h3>
                        <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-wide">Contrats Rémunérés</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600">
                        <UserPlus className="w-7 h-7" />
                    </div>
                </div>

                <div className="bg-emerald-600 rounded-[2rem] p-6 shadow-xl shadow-emerald-600/30 flex items-center justify-between text-white">
                    <div>
                        <p className="text-sm font-bold text-emerald-100 mb-1">Effectif Global</p>
                        <h3 className="text-4xl font-black">{totalGlobal}</h3>
                        <p className="text-[10px] font-bold text-emerald-200 mt-2 uppercase tracking-wide">Toutes catégories</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-white backdrop-blur-md">
                        <Users className="w-7 h-7" />
                    </div>
                </div>
            </div>

            <div className="mb-8">
                <ModuleFilters
                    filters={filters}
                    onFilterChange={(newFilters) => setFilters(prev => ({ ...prev, ...newFilters }))}
                    onSearch={(val) => setFilters(prev => ({ ...prev, search: val }))}
                    totalCount={totalGlobal}
                    type="monthly"
                />
            </div>

            {message.text && (
                <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 font-semibold text-sm border animate-in fade-in
                    ${message.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}
                >
                    {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                    {message.text}
                </div>
            )}

            {isFormOpen && (
                <div className="mb-8">
                    <EffectifForm onSubmit={handleFormSubmit} onCancel={() => setIsFormOpen(false)} />
                </div>
            )}

            <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap border-collapse">
                        <thead>
                            {/* Grouping Header */}
                            <tr className="bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-widest text-center">
                                <th rowSpan="2" colSpan="2" className="px-4 py-4 border-r border-slate-200 bg-slate-50 min-w-[150px]">
                                    UNITÉ
                                </th>
                                <th colSpan="3" className="px-4 py-3 border-r border-slate-200 bg-blue-50/50 text-blue-800">
                                    Effectif affecté au Siège de l'unité
                                </th>
                                <th colSpan="3" className="px-4 py-3 border-r border-slate-200 bg-amber-50/50 text-amber-800">
                                    Effectif affecté aux STEP
                                </th>
                                <th colSpan="3" className="px-4 py-3 border-r border-slate-200 bg-orange-50/50 text-orange-800">
                                    Effectif affecté aux centres
                                </th>
                                <th colSpan="3" className="px-4 py-3 border-r border-slate-200 bg-indigo-50/50 text-indigo-800">
                                    Effectif affecté aux Stations de relevage
                                </th>
                                <th rowSpan="2" className="px-4 py-3 bg-emerald-50 text-emerald-800 min-w-[140px]">
                                    Total Effectifs Unité
                                </th>
                            </tr>
                            {/* Category Header */}
                            <tr className="bg-slate-50 border-b-2 border-slate-300 text-[11px] font-bold text-slate-500 text-center tracking-wider uppercase">
                                <th className="px-2 py-3 border-r border-slate-200 bg-blue-50/20">Cadre</th>
                                <th className="px-2 py-3 border-r border-slate-200 bg-blue-50/20">Maitrise</th>
                                <th className="px-2 py-3 border-r border-slate-200 bg-blue-50/20">Exécution</th>

                                <th className="px-2 py-3 border-r border-slate-200 bg-amber-50/20">Cadre</th>
                                <th className="px-2 py-3 border-r border-slate-200 bg-amber-50/20">Maitrise</th>
                                <th className="px-2 py-3 border-r border-slate-200 bg-amber-50/20">Exécution</th>

                                <th className="px-2 py-3 border-r border-slate-200 bg-orange-50/20">Cadre</th>
                                <th className="px-2 py-3 border-r border-slate-200 bg-orange-50/20">Maitrise</th>
                                <th className="px-2 py-3 border-r border-slate-200 bg-orange-50/20">Exécution</th>

                                <th className="px-2 py-3 border-r border-slate-200 bg-indigo-50/20">Cadre</th>
                                <th className="px-2 py-3 border-r border-slate-200 bg-indigo-50/20">Maitrise</th>
                                <th className="px-2 py-3 border-r border-slate-200 bg-indigo-50/20">Exécution</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.length === 0 ? (
                                <tr>
                                    <td colSpan="15" className="py-20 text-center text-slate-400 font-medium italic">
                                        Aucune donnée saisie pour cette période. cliquez sur "Saisir des Effectifs" pour commencer.
                                    </td>
                                </tr>
                            ) : (
                                <>
                                    {data.map((row, idx) => (
                                        <tr key={row.type} className={`border-b border-slate-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                                            {idx === 0 && (
                                                <td rowSpan={data.length} className="px-4 py-3 border-r border-slate-200 font-black text-slate-900 border-b-0 sticky left-0 bg-white">
                                                    {uniteName}
                                                </td>
                                            )}
                                            <td className="px-4 py-3 border-r border-slate-200 font-bold text-slate-600 bg-slate-50/50">
                                                {row.label}
                                            </td>

                                            <Cell value={row.siege_cadre} />
                                            <Cell value={row.siege_maitrise} />
                                            <Cell value={row.siege_execution} />

                                            <Cell value={row.step_cadre} />
                                            <Cell value={row.step_maitrise} />
                                            <Cell value={row.step_execution} />

                                            <Cell value={row.centres_cadre} />
                                            <Cell value={row.centres_maitrise} />
                                            <Cell value={row.centres_execution} />

                                            <Cell value={row.sr_cadre} />
                                            <Cell value={row.sr_maitrise} />
                                            <Cell value={row.sr_execution} />

                                            <Cell value={row.total_row} isTotal={true} />
                                        </tr>
                                    ))}
                                    {/* Footer Totals */}
                                    <tr className="bg-emerald-50/30 border-t-2 border-emerald-200 font-black text-emerald-900">
                                        <td colSpan="2" className="px-4 py-4 border-r border-slate-200 text-right uppercase tracking-wider text-xs">
                                            Total Effectifs
                                        </td>
                                        <Cell value={getColumnTotal('siege_cadre')} isTotal={true} />
                                        <Cell value={getColumnTotal('siege_maitrise')} isTotal={true} />
                                        <Cell value={getColumnTotal('siege_execution')} isTotal={true} />

                                        <Cell value={getColumnTotal('step_cadre')} isTotal={true} />
                                        <Cell value={getColumnTotal('step_maitrise')} isTotal={true} />
                                        <Cell value={getColumnTotal('step_execution')} isTotal={true} />

                                        <Cell value={getColumnTotal('centres_cadre')} isTotal={true} />
                                        <Cell value={getColumnTotal('centres_maitrise')} isTotal={true} />
                                        <Cell value={getColumnTotal('centres_execution')} isTotal={true} />

                                        <Cell value={getColumnTotal('sr_cadre')} isTotal={true} />
                                        <Cell value={getColumnTotal('sr_maitrise')} isTotal={true} />
                                        <Cell value={getColumnTotal('sr_execution')} isTotal={true} />

                                        <Cell value={data.reduce((s, r) => s + r.total_row, 0)} isTotal={true} />
                                    </tr>
                                </>
                            )}
                        </tbody>
                    </table>
                </div>

                {!loading && data.length > 0 && (
                    <div className="bg-slate-50 border-t border-slate-200 p-5 flex justify-end items-center">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className={`px-8 py-3.5 rounded-xl font-black text-sm uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg
                                ${saving
                                    ? 'bg-emerald-400 text-white cursor-not-allowed'
                                    : 'bg-emerald-600 hover:bg-emerald-500 text-white hover:shadow-emerald-500/25 hover:-translate-y-0.5'
                                }
                            `}
                        >
                            {saving ? (
                                <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> Enregistrement...</>
                            ) : (
                                <><Save size={18} /> Sauvegarder les Effectifs</>
                            )}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SaisieEffectifs;
