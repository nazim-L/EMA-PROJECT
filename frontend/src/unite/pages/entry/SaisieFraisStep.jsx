import React, { useState, useEffect, useMemo } from 'react';
import { Save, AlertCircle, CheckCircle, RefreshCw, Calendar, PlusCircle, Activity, Flashlight, Users, FlaskConical, Banknote } from 'lucide-react';
import uniteApi from '../../services/unite.api';
import FraisStepForm from '../../components/forms/FraisStepForm';
import ModuleFilters from '../../components/dashboard/ModuleFilters';

const SaisieFraisStep = () => {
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

    // The data array holding costs for all STEPs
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
    }, [filters.month, filters.year]);

    const fetchData = async () => {
        try {
            setLoading(true);
            setMessage({ text: '', type: '' });

            const response = await uniteApi.fetchFraisStep({
                month: filters.month,
                year: filters.year
            });

            if (response.success && response.data) {
                // Initialize the total calculation for the loaded data
                const fetchedData = response.data.data || [];
                const initializedData = fetchedData.map(row => ({
                    ...row,
                    total_da: calculateRowTotal(row)
                }));
                setData(initializedData);
            }
        } catch (error) {
            console.error("Error fetching STEP costs:", error);
            setMessage({ text: 'Erreur lors du chargement des données.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const calculateRowTotal = (row) => {
        return (
            (parseFloat(row.cadre_da) || 0) +
            (parseFloat(row.maitrise_da) || 0) +
            (parseFloat(row.execution_da) || 0) +
            (parseFloat(row.energie_facture_da) || 0) +
            (parseFloat(row.pieces_rechanges_da) || 0) +
            (parseFloat(row.petit_equipement_da) || 0) +
            (parseFloat(row.materiel_outillage_da) || 0) +
            (parseFloat(row.prestations_exterieures_da) || 0) +
            (parseFloat(row.produits_chimiques_da) || 0) +
            (parseFloat(row.reactifs_labo_da) || 0) +
            (parseFloat(row.carburants_lubrifiants_da) || 0) +
            (parseFloat(row.epi_da) || 0) +
            (parseFloat(row.quincaillerie_da) || 0)
        );
    };

    const handleInputChange = (index, field, value) => {
        const newData = [...data];

        if (field === 'step_name') {
            newData[index][field] = value;
        } else {
            // Parse numeric input to number, default to 0 if NaN or empty
            const numValue = value === '' ? '' : parseFloat(value);
            newData[index][field] = numValue;

            // Recalculate total immediately
            newData[index].total_da = calculateRowTotal(newData[index]);
        }

        setData(newData);
    };

    const handleAddRow = (newStepData) => {
        // Calculate total for new row
        newStepData.total_da = calculateRowTotal(newStepData);

        // Remove or update if STEP already exists
        const existingData = data.filter(r => r.step_name !== newStepData.step_name);
        setData([newStepData, ...existingData]);

        setIsFormOpen(false);
        setMessage({ text: `STEP '${newStepData.step_name}' ajoutée au tableau. N'oubliez pas d'enregistrer.`, type: 'success' });
        setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            setMessage({ text: '', type: '' });

            // Prepare payload
            const payload = {
                month: parseInt(filters.month),
                year: parseInt(filters.year),
                frais: data.map(row => ({
                    ...row,
                    // Ensure empty strings are sent as 0
                    cadre_da: parseFloat(row.cadre_da) || 0,
                    maitrise_da: parseFloat(row.maitrise_da) || 0,
                    execution_da: parseFloat(row.execution_da) || 0,
                    energie_facture_da: parseFloat(row.energie_facture_da) || 0,
                    pieces_rechanges_da: parseFloat(row.pieces_rechanges_da) || 0,
                    petit_equipement_da: parseFloat(row.petit_equipement_da) || 0,
                    materiel_outillage_da: parseFloat(row.materiel_outillage_da) || 0,
                    prestations_exterieures_da: parseFloat(row.prestations_exterieures_da) || 0,
                    produits_chimiques_da: parseFloat(row.produits_chimiques_da) || 0,
                    reactifs_labo_da: parseFloat(row.reactifs_labo_da) || 0,
                    carburants_lubrifiants_da: parseFloat(row.carburants_lubrifiants_da) || 0,
                    epi_da: parseFloat(row.epi_da) || 0,
                    quincaillerie_da: parseFloat(row.quincaillerie_da) || 0,
                }))
            };

            const response = await uniteApi.saveFraisStep(payload);

            if (response.success) {
                setMessage({ text: 'Les données ont été enregistrées avec succès.', type: 'success' });
                fetchData(); // Refresh to get exact saved state (and formatted numbers)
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
            // Hide success message after 4s
            setTimeout(() => {
                setMessage(prev => prev.type === 'success' ? { text: '', type: '' } : prev);
            }, 4000);
        }
    };

    // Cell formatting helper
    const FormatCell = ({ value }) => (
        <div className="w-full text-center text-sm text-slate-700 py-3 px-2">
            {value === 0 || value === '0' || !value ? '-' : parseFloat(value).toLocaleString('fr-DZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
    );

    // Dashboard Calculations
    const dashboardStats = useMemo(() => {
        let totalGeneral = 0;
        let totalEnergie = 0;
        let totalPersonnel = 0;
        let totalChimique = 0;

        data.forEach(row => {
            totalGeneral += row.total_da || 0;
            totalEnergie += parseFloat(row.energie_facture_da) || 0;
            totalPersonnel += (parseFloat(row.cadre_da) || 0) + (parseFloat(row.maitrise_da) || 0) + (parseFloat(row.execution_da) || 0);
            totalChimique += (parseFloat(row.produits_chimiques_da) || 0) + (parseFloat(row.reactifs_labo_da) || 0);
        });

        return { totalGeneral, totalEnergie, totalPersonnel, totalChimique };
    }, [data]);

    return (
        <div className="p-6 lg:p-10 max-w-[1920px] mx-auto min-h-screen font-sans bg-slate-50/30">
            {/* Header Area */}
            <div className="mb-2 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="w-2 h-8 bg-emerald-500 rounded-full"></div>
                        Frais d'Exploitation <span className="text-emerald-600">des STEP</span>
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium max-w-2xl">
                        Consultez et remplissez la déclaration mensuelle détaillée des frais d'exploitation de chaque station d'épuration.
                    </p>
                </div>
                <div className="flex justify-end pt-4 xl:pt-0">
                    {!isFormOpen && (
                        <button
                            onClick={() => setIsFormOpen(true)}
                            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl shadow-xl shadow-emerald-500/25 transition-all flex items-center gap-2"
                        >
                            <PlusCircle size={18} /> Ajouter une STEP
                        </button>
                    )}
                </div>
            </div>

            {/* Dashboard KPI's */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 mt-6">
                <div className="bg-emerald-600 rounded-[2rem] p-6 shadow-xl shadow-emerald-600/30 flex items-center justify-between text-white">
                    <div>
                        <p className="text-sm font-bold text-emerald-100 mb-1">Total Frais d'Exploitation</p>
                        <h3 className="text-3xl font-black">
                            {dashboardStats.totalGeneral.toLocaleString('fr-DZ')}
                        </h3>
                        <p className="text-[10px] font-bold text-emerald-200 mt-2 uppercase tracking-wide">DA / Mois en cours</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-white backdrop-blur-md">
                        <Banknote className="w-7 h-7" />
                    </div>
                </div>

                <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-200/40 border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-bold text-slate-400 mb-1">Frais d'Énergie</p>
                        <h3 className="text-3xl font-black text-slate-800">
                            {dashboardStats.totalEnergie.toLocaleString('fr-DZ')}
                        </h3>
                        <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-wide">Électricité & Gaz (DA)</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                        <Flashlight className="w-7 h-7" />
                    </div>
                </div>

                <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-200/40 border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-bold text-slate-400 mb-1">Frais du Personnel</p>
                        <h3 className="text-3xl font-black text-slate-800">
                            {dashboardStats.totalPersonnel.toLocaleString('fr-DZ')}
                        </h3>
                        <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-wide">Salaires et Charges (DA)</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                        <Users className="w-7 h-7" />
                    </div>
                </div>

                <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-200/40 border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-bold text-slate-400 mb-1">Produits Chimiques</p>
                        <h3 className="text-3xl font-black text-slate-800">
                            {dashboardStats.totalChimique.toLocaleString('fr-DZ')}
                        </h3>
                        <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-wide">Traitement & Labo (DA)</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                        <FlaskConical className="w-7 h-7" />
                    </div>
                </div>
            </div>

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

            {/* Notification Badge */}
            {message.text && (
                <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 font-semibold text-sm border animate-fade-in
                    ${message.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}
                >
                    {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                    {message.text}
                </div>
            )}

            {/* Header Action / Form Area (Handled in main header now) */}

            {/* The new Entry Form */}
            {isFormOpen && (
                <div className="mb-8">
                    <FraisStepForm
                        onSubmit={handleAddRow}
                        onCancel={() => setIsFormOpen(false)}
                        existingRows={data}
                    />
                </div>
            )}

            {/* Complex Data Table Container */}
            <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200 overflow-hidden flex flex-col">
                <div className="overflow-x-auto custom-scrollbar">
                    {loading && data.length === 0 ? (
                        <div className="p-20 text-center flex flex-col items-center gap-4 text-emerald-600">
                            <span className="w-10 h-10 border-4 border-emerald-500 border-t-emerald-100 rounded-full animate-spin"></span>
                            <p className="font-bold tracking-widest uppercase text-sm">Chargement des formulaires...</p>
                        </div>
                    ) : (
                        <table className="w-full text-left whitespace-nowrap min-w-[2000px] xl:min-w-full border-collapse">
                            <thead>
                                {/* Top Header Row with Groupings */}
                                <tr className="bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-widest text-center">
                                    <th rowSpan="2" className="px-4 py-4 border-r border-slate-200 bg-slate-50 sticky left-0 z-10 w-48 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                        STEP
                                    </th>
                                    <th colSpan="3" className="px-4 py-3 border-r border-slate-200 bg-blue-50/50 text-blue-800">
                                        1 : Frais du personnel (salaires et charges) en DA
                                    </th>
                                    <th rowSpan="2" className="px-4 py-3 border-r border-slate-200 bg-amber-50/50 text-amber-800 whitespace-normal leading-relaxed w-48">
                                        2 : Frais d'énergie (électricité et gaz) Montant de la facture (n-1) en DA
                                    </th>
                                    <th colSpan="4" className="px-4 py-3 border-r border-slate-200 bg-orange-50/50 text-orange-800">
                                        3 : Frais de maintenance matériaux et matériel en DA
                                    </th>
                                    <th colSpan="2" className="px-4 py-3 border-r border-slate-200 bg-indigo-50/50 text-indigo-800">
                                        4 : Coûts des produits chimiques et traitement en DA
                                    </th>
                                    <th colSpan="3" className="px-4 py-3 border-r border-slate-200 bg-teal-50/50 text-teal-800">
                                        5 : Autres frais d'exploitation en DA (TTC)
                                    </th>
                                    <th rowSpan="2" className="px-4 py-3 bg-emerald-50 text-emerald-800 border-l-2 border-slate-300 sticky right-0 z-10 w-40 shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                        TOTAL
                                    </th>
                                </tr>

                                {/* Sub Header Row with specific columns */}
                                <tr className="bg-slate-50 border-b-2 border-slate-300 text-[11px] font-bold text-slate-600 text-center tracking-wider">
                                    {/* Personnel */}
                                    <th className="px-2 py-3 border-r border-slate-200 font-semibold w-28 text-blue-700 bg-blue-50/20">Cadre</th>
                                    <th className="px-2 py-3 border-r border-slate-200 font-semibold w-28 text-blue-700 bg-blue-50/20">Maitrise</th>
                                    <th className="px-2 py-3 border-r border-slate-200 font-semibold w-28 text-blue-700 bg-blue-50/20">Exécution</th>

                                    {/* Maintenance */}
                                    <th className="px-2 py-3 border-r border-slate-200 font-semibold w-36 whitespace-normal text-orange-700 bg-orange-50/20">Pièces de rechanges</th>
                                    <th className="px-2 py-3 border-r border-slate-200 font-semibold w-36 whitespace-normal text-orange-700 bg-orange-50/20">Achat petit Equipements</th>
                                    <th className="px-2 py-3 border-r border-slate-200 font-semibold w-36 whitespace-normal text-orange-700 bg-orange-50/20">Achat Matériels et outillages</th>
                                    <th className="px-2 py-3 border-r border-slate-200 font-semibold w-40 whitespace-normal text-orange-700 bg-orange-50/20">Prestations et réparations à l'extérieur</th>

                                    {/* Chimique */}
                                    <th className="px-2 py-3 border-r border-slate-200 font-semibold w-36 whitespace-normal text-indigo-700 bg-indigo-50/20">Produits chimiques traitement</th>
                                    <th className="px-2 py-3 border-r border-slate-200 font-semibold w-36 whitespace-normal text-indigo-700 bg-indigo-50/20">Réactifs de laboratoires</th>

                                    {/* Autres */}
                                    <th className="px-2 py-3 border-r border-slate-200 font-semibold w-36 whitespace-normal text-teal-700 bg-teal-50/20">Carburants et lubrifiants</th>
                                    <th className="px-2 py-3 border-r border-slate-200 font-semibold w-28 text-teal-700 bg-teal-50/20">EPI</th>
                                    <th className="px-2 py-3 border-r border-slate-200 font-semibold w-40 whitespace-normal text-teal-700 bg-teal-50/20">Quincaillerie, robinetterie outillages, ...</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((row, index) => (
                                    <tr key={index} className={`border-b border-slate-100 hover:bg-slate-50/50 transition-colors group ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/20'}`}>

                                        {/* STEP Name Sticky Column */}
                                        <td className="border-r border-slate-200 bg-inherit group-hover:bg-slate-50 sticky left-0 z-10 px-4 py-0 h-14 w-48 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                            <div className="font-bold text-slate-800 text-sm whitespace-normal leading-tight line-clamp-2">
                                                {row.step_name}
                                                {row.isNew && <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-800">Nouveau</span>}
                                            </div>
                                        </td>

                                        {/* Placed Read-Only Cells: Personnel */}
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.cadre_da} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.maitrise_da} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.execution_da} /></td>

                                        {/* Placed Read-Only Cells: Energie */}
                                        <td className="border-r border-slate-200 p-0 bg-amber-50/10"><FormatCell value={row.energie_facture_da} /></td>

                                        {/* Placed Read-Only Cells: Maintenance */}
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.pieces_rechanges_da} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.petit_equipement_da} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.materiel_outillage_da} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.prestations_exterieures_da} /></td>

                                        {/* Placed Read-Only Cells: Chimique */}
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.produits_chimiques_da} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.reactifs_labo_da} /></td>

                                        {/* Placed Read-Only Cells: Autres */}
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.carburants_lubrifiants_da} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.epi_da} /></td>
                                        <td className="border-r border-slate-200 p-0"><FormatCell value={row.quincaillerie_da} /></td>

                                        {/* TOTAL Column Sticky Right */}
                                        <td className="border-l-2 border-slate-300 bg-emerald-50/50 group-hover:bg-emerald-50 sticky right-0 z-10 p-0 w-40 shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                            <div className="w-full h-full px-4 py-3 flex items-center justify-end font-black text-emerald-700 bg-transparent text-right text-[15px] tracking-tight">
                                                {row.total_da.toLocaleString('fr-DZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Footer Save Area */}
                {!loading && data.length > 0 && (
                    <div className="bg-slate-50 border-t border-slate-200 p-5 flex justify-end items-center mt-auto">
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
                                <><Save size={18} /> Sauvegarder les frais</>
                            )}
                        </button>
                    </div>
                )}
            </div>

            <style>{`
                /* Hide number input arrows (spin buttons) for precision input */
                input[type=number]::-webkit-inner-spin-button, 
                input[type=number]::-webkit-outer-spin-button { 
                    -webkit-appearance: none; 
                    margin: 0; 
                }
                input[type=number] {
                    -moz-appearance: textfield;
                }
                
                /* Custom ultra-clean scrollbar for the table */
                .custom-scrollbar::-webkit-scrollbar {
                    height: 12px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f5f9;
                    border-radius: 8px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: #cbd5e1;
                    border-radius: 8px;
                    border: 3px solid #f1f5f9;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background-color: #94a3b8;
                }
            `}</style>
        </div >
    );
};

export default SaisieFraisStep;
