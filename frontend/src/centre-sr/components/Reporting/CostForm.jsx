import React, { useState, useEffect } from 'react';
import apiSr from '../../../api/axios-sr';
import { Save, Loader2, DollarSign } from 'lucide-react';

const CostForm = ({ month, year, searchTerm = '', filterSr = '' }) => {
    const [data, setData] = useState([]);
    const [submissionDate, setSubmissionDate] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        fetchData();
    }, [month, year]);

    // Reset when SR filter changes
    useEffect(() => {
        if (filterSr) {
            resetInputs();
        }
    }, [filterSr]);

    const resetInputs = () => {
        setData(prev => prev.map(item => ({
            ...item,
            cost_energy_da: '',
            cost_spare_parts_da: '',
            cost_small_equipment_da: '',
            cost_tools_equipment_da: '',
            cost_external_repairs_da: '',
            cost_fuel_lubricants_da: '',
            cost_epi_da: '',
            cost_hardware_tools_da: '',
        })));
    };

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            // Fetch all SRs
            const srsResponse = await apiSr.get('/srs');
            const srs = srsResponse.data.data;

            // Fetch existing Cost data for this month
            const reportResponse = await apiSr.get(`/monthly-report?month=${month}&year=${year}`);
            const existingCosts = reportResponse.data.data.costs || [];

            // Set global submission date from first existing entry if available
            if (existingCosts.length > 0 && existingCosts[0].submission_date) {
                setSubmissionDate(existingCosts[0].submission_date);
            }

            // Merge
            const mergedData = srs.map(sr => {
                const existing = existingCosts.find(c => c.sr_id === sr.id);
                return {
                    sr_id: sr.id,
                    sr_name: sr.name,
                    month: month,
                    year: year,
                    cost_energy_da: existing?.cost_energy_da || '',
                    cost_spare_parts_da: existing?.cost_spare_parts_da || '',
                    cost_small_equipment_da: existing?.cost_small_equipment_da || '',
                    cost_tools_equipment_da: existing?.cost_tools_equipment_da || '',
                    cost_external_repairs_da: existing?.cost_external_repairs_da || '',
                    cost_fuel_lubricants_da: existing?.cost_fuel_lubricants_da || '',
                    cost_epi_da: existing?.cost_epi_da || '',
                    cost_hardware_tools_da: existing?.cost_hardware_tools_da || '',
                };
            });

            setData(mergedData);
        } catch (err) {
            console.error("Error fetching data", err);
            setError("Impossible de charger les données.");
        } finally {
            setLoading(false);
        }
    };

    const filteredData = data.filter(item => {
        const matchesSearch = item.sr_name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSr = !filterSr || item.sr_name === filterSr;
        return matchesSearch && matchesSr;
    });

    const handleChange = (srId, field, value) => {
        setData(prev => prev.map(item =>
            item.sr_id === srId ? { ...item, [field]: value } : item
        ));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            const payload = {
                data: data.map(item => ({
                    sr_id: item.sr_id,
                    month: item.month,
                    year: item.year,
                    submission_date: submissionDate,
                    cost_energy_da: item.cost_energy_da === '' ? 0 : parseFloat(item.cost_energy_da),
                    cost_spare_parts_da: item.cost_spare_parts_da === '' ? 0 : parseFloat(item.cost_spare_parts_da),
                    cost_small_equipment_da: item.cost_small_equipment_da === '' ? 0 : parseFloat(item.cost_small_equipment_da),
                    cost_tools_equipment_da: item.cost_tools_equipment_da === '' ? 0 : parseFloat(item.cost_tools_equipment_da),
                    cost_external_repairs_da: item.cost_external_repairs_da === '' ? 0 : parseFloat(item.cost_external_repairs_da),
                    cost_fuel_lubricants_da: item.cost_fuel_lubricants_da === '' ? 0 : parseFloat(item.cost_fuel_lubricants_da),
                    cost_epi_da: item.cost_epi_da === '' ? 0 : parseFloat(item.cost_epi_da),
                    cost_hardware_tools_da: item.cost_hardware_tools_da === '' ? 0 : parseFloat(item.cost_hardware_tools_da),
                }))
            };

            await apiSr.post('/costs', payload);
            setSuccess("Données enregistrées et formulaire réinitialisé !");

            // Reset as requested
            resetInputs();

            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error("Error saving costs", err);
            setError("Erreur lors de l'enregistrement. Vérifiez les valeurs.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            </div>
        );
    }

    return (
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl overflow-hidden">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-white to-amber-50/30">
                <div>
                    <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                        <span className="w-2 h-8 bg-amber-500 rounded-full" />
                        <DollarSign className="w-6 h-6 text-amber-500" />
                        Saisie détaillée des Coûts SR
                    </h3>
                    <div className="flex items-center gap-4 mt-2 ml-5">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase text-slate-400 mb-1">Date d'enregistrement</span>
                            <input
                                type="date"
                                className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1 text-sm font-bold text-slate-600 focus:border-amber-500 outline-none"
                                value={submissionDate}
                                onChange={(e) => setSubmissionDate(e.target.value)}
                            />
                        </div>
                        <p className="text-slate-400 text-sm mt-4 italic">
                            (Montants en DA)
                        </p>
                    </div>
                </div>

                {success && (
                    <div className="bg-green-100 text-green-700 px-4 py-2 rounded-lg font-bold text-sm animate-in fade-in slide-in-from-right">
                        {success}
                    </div>
                )}
                {error && (
                    <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg font-bold text-sm animate-in fade-in slide-in-from-right">
                        {error}
                    </div>
                )}
            </div>

            <form onSubmit={handleSubmit}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[1200px]">
                        <thead>
                            <tr className="bg-amber-50/50 border-b border-amber-100">
                                <th rowSpan="2" className="p-4 text-[10px] font-black uppercase tracking-widest text-[#004d40] border-r border-amber-100 min-w-[180px]">Station de Relevage</th>
                                <th rowSpan="2" className="p-4 text-[10px] font-black uppercase tracking-widest text-amber-900 border-r border-amber-100 text-center">
                                    2 : Frais d'énergie<br />(Elec & Gaz) DA
                                </th>
                                <th colSpan="4" className="p-4 text-[10px] font-black uppercase tracking-widest text-blue-900 border-r border-amber-100 text-center">
                                    3 : Frais de maintenance matériaux et matériel en DA
                                </th>
                                <th colSpan="3" className="p-4 text-[10px] font-black uppercase tracking-widest text-purple-900 text-center">
                                    4 : Autres frais d'exploitation en DA (TTC)
                                </th>
                            </tr>
                            <tr className="bg-amber-50/20 border-b border-amber-100">
                                {/* Maintenance Subheaders */}
                                <th className="p-2 text-[9px] font-black uppercase text-blue-700 border-r border-amber-100 text-center">Pièces rechange</th>
                                <th className="p-2 text-[9px] font-black uppercase text-blue-700 border-r border-amber-100 text-center">Petit Équip.</th>
                                <th className="p-2 text-[9px] font-black uppercase text-blue-700 border-r border-amber-100 text-center">Mat & Outillages</th>
                                <th className="p-2 text-[9px] font-black uppercase text-blue-700 border-r border-amber-100 text-center">Prestat. Ext.</th>
                                {/* Others Subheaders */}
                                <th className="p-2 text-[9px] font-black uppercase text-purple-700 border-r border-amber-100 text-center">Carburants</th>
                                <th className="p-2 text-[9px] font-black uppercase text-purple-700 border-r border-amber-100 text-center">EPI</th>
                                <th className="p-2 text-[9px] font-black uppercase text-purple-700 text-center">Quinc / Outill.</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredData.map((row) => (
                                <tr key={row.sr_id} className="hover:bg-amber-50/10 transition-colors group">
                                    <td className="p-4 font-extrabold text-slate-700 border-r border-slate-50 sticky left-0 bg-white group-hover:bg-amber-50/10 z-10 shadow-sm">
                                        {row.sr_name}
                                    </td>
                                    {/* Energy */}
                                    <td className="p-2 border-r border-slate-50">
                                        <input
                                            type="number"
                                            className="w-full bg-slate-50/50 border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-700 focus:border-amber-500 outline-none text-center"
                                            value={row.cost_energy_da}
                                            onChange={(e) => handleChange(row.sr_id, 'cost_energy_da', e.target.value)}
                                        />
                                    </td>
                                    {/* Maintenance Details */}
                                    <td className="p-2 border-r border-slate-50">
                                        <input
                                            type="number"
                                            className="w-full bg-blue-50/20 border border-blue-100 rounded-lg p-2 text-xs font-bold text-slate-700 focus:border-blue-500 outline-none text-center"
                                            value={row.cost_spare_parts_da}
                                            onChange={(e) => handleChange(row.sr_id, 'cost_spare_parts_da', e.target.value)}
                                        />
                                    </td>
                                    <td className="p-2 border-r border-slate-50">
                                        <input
                                            type="number"
                                            className="w-full bg-blue-50/20 border border-blue-100 rounded-lg p-2 text-xs font-bold text-slate-700 focus:border-blue-500 outline-none text-center"
                                            value={row.cost_small_equipment_da}
                                            onChange={(e) => handleChange(row.sr_id, 'cost_small_equipment_da', e.target.value)}
                                        />
                                    </td>
                                    <td className="p-2 border-r border-slate-50">
                                        <input
                                            type="number"
                                            className="w-full bg-blue-50/20 border border-blue-100 rounded-lg p-2 text-xs font-bold text-slate-700 focus:border-blue-500 outline-none text-center"
                                            value={row.cost_tools_equipment_da}
                                            onChange={(e) => handleChange(row.sr_id, 'cost_tools_equipment_da', e.target.value)}
                                        />
                                    </td>
                                    <td className="p-2 border-r border-slate-50">
                                        <input
                                            type="number"
                                            className="w-full bg-blue-50/20 border border-blue-100 rounded-lg p-2 text-xs font-bold text-slate-700 focus:border-blue-500 outline-none text-center"
                                            value={row.cost_external_repairs_da}
                                            onChange={(e) => handleChange(row.sr_id, 'cost_external_repairs_da', e.target.value)}
                                        />
                                    </td>
                                    {/* Others Details */}
                                    <td className="p-2 border-r border-slate-50">
                                        <input
                                            type="number"
                                            className="w-full bg-purple-50/20 border border-purple-100 rounded-lg p-2 text-xs font-bold text-slate-700 focus:border-purple-500 outline-none text-center"
                                            value={row.cost_fuel_lubricants_da}
                                            onChange={(e) => handleChange(row.sr_id, 'cost_fuel_lubricants_da', e.target.value)}
                                        />
                                    </td>
                                    <td className="p-2 border-r border-slate-50">
                                        <input
                                            type="number"
                                            className="w-full bg-purple-50/20 border border-purple-100 rounded-lg p-2 text-xs font-bold text-slate-700 focus:border-purple-500 outline-none text-center"
                                            value={row.cost_epi_da}
                                            onChange={(e) => handleChange(row.sr_id, 'cost_epi_da', e.target.value)}
                                        />
                                    </td>
                                    <td className="p-2">
                                        <input
                                            type="number"
                                            className="w-full bg-purple-50/20 border border-purple-100 rounded-lg p-2 text-xs font-bold text-slate-700 focus:border-purple-500 outline-none text-center"
                                            value={row.cost_hardware_tools_da}
                                            onChange={(e) => handleChange(row.sr_id, 'cost_hardware_tools_da', e.target.value)}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center gap-2 px-8 py-4 bg-amber-500 text-white font-black rounded-xl hover:bg-amber-600 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                        <span>{saving ? 'Enregistrement...' : 'Enregistrer les coûts'}</span>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CostForm;
