import React, { useState, useEffect, useMemo } from 'react';
import { Save, AlertCircle, CheckCircle, RefreshCw, Calendar, PlusCircle, Activity, Flashlight, Users, Banknote, Package, Wrench } from 'lucide-react';
import uniteApi from '../../services/unite.api';
import FraisSrForm from '../../components/forms/FraisSrForm';
import ModuleFilters from '../../components/dashboard/ModuleFilters';
import PremiumStatCard from '../../components/dashboard/PremiumStatCard';

const SaisieFraisSr = () => {
    const [filters, setFilters] = useState({
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        search: '',
        status: 'all'
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [data, setData] = useState([]);

    useEffect(() => {
        fetchData();
    }, [filters.month, filters.year]);

    const fetchData = async () => {
        try {
            setLoading(true);
            setMessage({ text: '', type: '' });

            const response = await uniteApi.fetchFraisSr({
                month: filters.month,
                year: filters.year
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

    const dashboardStats = useMemo(() => {
        let totalGeneral = 0;
        let totalEnergie = 0;
        let totalPersonnel = 0;
        let totalMaintenance = 0;

        data.forEach(row => {
            totalGeneral += row.total_general_da || 0;
            totalEnergie += parseFloat(row.frais_energie) || 0;
            totalPersonnel += (parseFloat(row.frais_personnel_cadre) || 0) + (parseFloat(row.frais_personnel_maitrise) || 0) + (parseFloat(row.frais_personnel_execution) || 0);
            totalMaintenance += (parseFloat(row.achats_pdr) || 0) + (parseFloat(row.achats_petit_equipement) || 0) + (parseFloat(row.achats_materiels_outillages) || 0) + (parseFloat(row.prestations_exterieures) || 0);
        });

        return { totalGeneral, totalEnergie, totalPersonnel, totalMaintenance };
    }, [data]);

    const handleAddRow = (newSrData) => {
        newSrData.total_general_da = calculateRowTotal(newSrData);
        
        const existingIndex = data.findIndex(r => r.sr_name.toLowerCase() === newSrData.sr_name.toLowerCase());
        
        if (existingIndex !== -1) {
            // Update existing row in its current position
            const newData = [...data];
            newData[existingIndex] = { ...newData[existingIndex], ...newSrData };
            setData(newData);
            setMessage({ text: `Données de la SR '${newSrData.sr_name}' mises à jour.`, type: 'success' });
        } else {
            // Add new row at the top
            setData([newSrData, ...data]);
            setMessage({ text: `Nouvelle SR '${newSrData.sr_name}' ajoutée au tableau.`, type: 'success' });
        }

        setIsFormOpen(false);
        setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            setMessage({ text: '', type: '' });

            const payload = {
                month: parseInt(filters.month),
                year: parseInt(filters.year),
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
            <div className="mb-2 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="w-2 h-8 bg-emerald-500 rounded-full"></div>
                        Frais d'Exploitation <span className="text-emerald-600">des SR</span>
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium max-w-2xl leading-relaxed">
                        Remplissez la déclaration mensuelle détaillée des frais d'exploitation de chaque station de relevage de l'unité.
                    </p>
                </div>

                <div className="flex justify-end pt-4 xl:pt-0">
                    {!isFormOpen && (
                        <button
                            onClick={() => setIsFormOpen(true)}
                            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl shadow-xl shadow-emerald-500/25 transition-all flex items-center gap-2"
                        >
                            <PlusCircle size={18} /> Ajouter une SR
                        </button>
                    )}
                </div>
            </div>

            {/* Dashboard KPI's */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 mt-6">
                <PremiumStatCard
                    label="Total Général"
                    value={dashboardStats.totalGeneral}
                    icon={<Banknote />}
                    color="dark"
                    featured={true}
                    delay={100}
                />
                <PremiumStatCard
                    label="Frais Personnel"
                    value={dashboardStats.totalPersonnel}
                    icon={<Users />}
                    color="emerald"
                    delay={200}
                />
                <PremiumStatCard
                    label="Frais Énergie"
                    value={dashboardStats.totalEnergie}
                    icon={<Flashlight />}
                    color="amber"
                    delay={300}
                />
                <PremiumStatCard
                    label="Frais Maintenance"
                    value={dashboardStats.totalMaintenance}
                    icon={<Wrench />}
                    color="blue"
                    delay={400}
                />
            </div>

            {/* Filters Area */}
            <div className="mb-8">
                <ModuleFilters
                    filters={filters}
                    onFilterChange={(newFilters) => setFilters(prev => ({ ...prev, ...newFilters }))}
                    onSearch={(val) => setFilters(prev => ({ ...prev, search: val }))}
                    totalCount={data.length}
                    type="monthly"
                    showStats={false}
                />
            </div>

            {message.text && (
                <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 font-semibold text-sm border animate-fade-in
                    ${message.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}
                >
                    {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                    {message.text}
                </div>
            )}

            {isFormOpen && (
                <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-300">
                    <FraisSrForm
                        onSubmit={handleAddRow}
                        onCancel={() => setIsFormOpen(false)}
                        existingRows={data}
                    />
                </div>
            )}

            <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200 overflow-hidden flex flex-col">
                <div className="overflow-x-auto custom-scrollbar">
                    {loading && data.length === 0 ? (
                        <div className="p-20 text-center flex flex-col items-center gap-4 text-emerald-600">
                            <span className="w-10 h-10 border-4 border-emerald-500 border-t-emerald-100 rounded-full animate-spin"></span>
                            <p className="font-bold tracking-widest uppercase text-sm">Chargement des données...</p>
                        </div>
                    ) : (
                        <table className="w-full text-left whitespace-nowrap min-w-[2000px] xl:min-w-full border-collapse">
                            <thead>
                                <tr className="bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-widest text-center">
                                    <th rowSpan="2" className="px-4 py-4 border-r border-slate-200 bg-slate-50 sticky left-0 z-10 w-48 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                        SR
                                    </th>
                                    <th colSpan="3" className="px-4 py-3 border-r border-slate-200 bg-emerald-50/50 text-emerald-800">
                                        1 : Frais du personnel (DA)
                                    </th>
                                    <th rowSpan="2" className="px-4 py-3 border-r border-slate-200 bg-yellow-50/50 text-yellow-800 whitespace-normal leading-relaxed w-48">
                                        2 : Frais d'énergie (DA)
                                    </th>
                                    <th colSpan="4" className="px-4 py-3 border-r border-slate-200 bg-blue-50/50 text-blue-800">
                                        3 : Frais de maintenance (DA)
                                    </th>
                                    <th colSpan="3" className="px-4 py-3 border-r border-slate-200 bg-amber-50/50 text-amber-800">
                                        4 : Autres frais d'exploitation (DA)
                                    </th>
                                    <th rowSpan="2" className="px-4 py-3 bg-slate-800 text-white border-l-2 border-slate-600 sticky right-0 z-10 w-40">
                                        TOTAL
                                    </th>
                                </tr>
                                <tr className="bg-slate-50 border-b-2 border-slate-300 text-[11px] font-bold text-slate-600 text-center tracking-wider">
                                    <th className="px-2 py-3 border-r border-slate-200 bg-emerald-50/10">Cadre</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-emerald-50/10">Maitrise</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-emerald-50/10">Exécution</th>

                                    <th className="px-2 py-3 border-r border-slate-200 bg-blue-50/10 font-semibold text-blue-700">PDR</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-blue-50/10 font-semibold text-blue-700">Petit Equip.</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-blue-50/10 font-semibold text-blue-700">Mat/Outillage</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-blue-50/10 font-semibold text-blue-700">Prestations ext.</th>

                                    <th className="px-2 py-3 border-r border-slate-200 bg-amber-50/10 font-semibold text-amber-700">Carburants</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-amber-50/10 font-semibold text-amber-700">EPI</th>
                                    <th className="px-2 py-3 border-r border-slate-200 bg-amber-50/10 font-semibold text-amber-700">Quincaillerie</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((row, index) => (
                                    <tr key={index} className={`border-b border-slate-100 hover:bg-slate-50/50 transition-colors group ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/20'}`}>
                                        <td className="border-r border-slate-200 bg-inherit group-hover:bg-slate-50 sticky left-0 z-10 px-4 py-0 h-14 w-48 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)] text-center">
                                            <div className="font-bold text-slate-800 text-sm whitespace-normal leading-tight line-clamp-2 uppercase">
                                                {row.sr_name}
                                                {row.isNew && <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-800 tracking-tighter">Nouveau</span>}
                                            </div>
                                        </td>

                                        <td className="border-r border-slate-200 p-0 text-center"><FormatCell value={row.frais_personnel_cadre} /></td>
                                        <td className="border-r border-slate-200 p-0 text-center"><FormatCell value={row.frais_personnel_maitrise} /></td>
                                        <td className="border-r border-slate-200 p-0 text-center"><FormatCell value={row.frais_personnel_execution} /></td>
                                        <td className="border-r border-slate-200 p-0 bg-yellow-50/5 text-center"><FormatCell value={row.frais_energie} /></td>
                                        <td className="border-r border-slate-200 p-0 text-center"><FormatCell value={row.achats_pdr} /></td>
                                        <td className="border-r border-slate-200 p-0 text-center"><FormatCell value={row.achats_petit_equipement} /></td>
                                        <td className="border-r border-slate-200 p-0 text-center"><FormatCell value={row.achats_materiels_outillages} /></td>
                                        <td className="border-r border-slate-200 p-0 text-center"><FormatCell value={row.prestations_exterieures} /></td>
                                        <td className="border-r border-slate-200 p-0 text-center"><FormatCell value={row.carburants_lubrifiants} /></td>
                                        <td className="border-r border-slate-200 p-0 text-center"><FormatCell value={row.epi} /></td>
                                        <td className="border-r border-slate-200 p-0 text-center"><FormatCell value={row.quincaillerie} /></td>

                                        <td className="bg-slate-900 border-l-2 border-slate-600 sticky right-0 z-10 p-0 w-40 text-right font-black text-emerald-400 px-4 py-3 text-[15px] shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.5)]">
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
                            className={`px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center gap-2 transition-all shadow-xl
                                ${saving
                                    ? 'bg-emerald-400 text-white cursor-not-allowed shadow-none'
                                    : 'bg-emerald-600 hover:bg-emerald-500 text-white hover:shadow-emerald-500/30 hover:-translate-y-1'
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
