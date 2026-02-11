// Consolidated View for SR Tracking
import React, { useState, useEffect } from 'react';
import apiSr from '../../../api/axios-sr';
import { Loader2, FileText, Printer, Droplets, AlertTriangle, Briefcase, Info, ChevronLeft, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

const ConsolidatedView = ({ month, year, searchTerm = '', filterSr = '', filterDate = '', onBack }) => {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReport();
    }, [month, year]);

    const fetchReport = async () => {
        setLoading(true);
        try {
            const response = await apiSr.get(`/monthly-report?month=${month}&year=${year}`);
            setReport(response.data.data);
        } catch (error) {
            console.error("Error fetching report", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-[#004d40]" />
            </div>
        );
    }

    if (!report) return null;

    // Filter Exploitation Data
    const filteredExploitations = (report.exploitations || []).filter(item => {
        const matchesSearch = item.sr?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.sr?.code && item.sr?.code?.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesSr = !filterSr || item.sr?.name === filterSr;
        const matchesDate = !filterDate || (item.submission_date && item.submission_date === filterDate);
        return matchesSearch && matchesSr && matchesDate;
    });

    // Filter Shutdowns Data
    const filteredShutdowns = (report.shutdowns || []).filter(item => {
        const matchesSearch = item.sr?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.sr?.code && item.sr?.code?.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesSr = !filterSr || item.sr?.name === filterSr;
        const matchesDate = !filterDate || (item.start_date && item.start_date.startsWith(filterDate));
        return matchesSearch && matchesSr && matchesDate;
    });

    // Filter Costs Data
    const filteredCosts = (report.costs || []).filter(item => {
        const matchesSearch = item.sr?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.sr?.code && item.sr?.code?.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesSr = !filterSr || item.sr?.name === filterSr;
        // Costs don't have a specific submission_date in the same way, but usually linked to month/year.
        // If filterDate is provided, we might not be able to filter costs unless they have a full date.
        // Assuming they don't from the UI, but let's check matchesCommune at least.
        return matchesSearch && matchesSr;
    });

    const monthName = new Date(year, month - 1).toLocaleString('fr-FR', { month: 'long', year: 'numeric' });

    return (
        <div className="space-y-8 animate-in fade-in duration-500">

            {/* Simple Navigation */}
            <div className="px-4 print:hidden">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all"
                >
                    <ChevronLeft className="w-5 h-5" />
                    Retour
                </button>
            </div>

            {/* 1. Exploitation Section */}
            <section className="space-y-4">
                <div className="flex items-center gap-3 px-4">
                    <Droplets className="w-6 h-6 text-blue-500" />
                    <h3 className="text-lg font-black text-slate-700 uppercase tracking-tighter">I. Données d'Exploitation</h3>
                </div>
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-lg overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="p-4 text-xs font-black uppercase text-slate-500">Station de Relevage</th>
                                <th className="p-4 text-xs font-black uppercase text-slate-500 text-center">Volume (m³)</th>
                                <th className="p-4 text-xs font-black uppercase text-slate-500 text-center">Déchets (m³)</th>
                                <th className="p-4 text-xs font-black uppercase text-slate-500 text-center">Energie (Kwh)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredExploitations.length > 0 ? (
                                <>
                                    {filteredExploitations.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-50/50">
                                            <td className="p-4">
                                                <div className="font-bold text-slate-800">{item.sr?.name}</div>
                                                <div className="text-[10px] text-slate-400 font-black uppercase">{item.sr?.code}</div>
                                            </td>
                                            <td className="p-4 text-center font-black text-blue-600">{item.volume_releve_m3}</td>
                                            <td className="p-4 text-center font-bold text-slate-600">{item.dechets_extraits_m3}</td>
                                            <td className="p-4 text-center font-bold text-amber-600">{item.energie_kwh}</td>
                                        </tr>
                                    ))}
                                    {/* Total Row */}
                                    <tr className="bg-slate-50 border-t-2 border-slate-200">
                                        <td className="p-4 font-black text-slate-900">TOTAL GLOBAL ({filteredExploitations.length} SR)</td>
                                        <td className="p-4 text-center font-black text-blue-700 text-lg">
                                            {filteredExploitations.reduce((acc, curr) => acc + (parseFloat(curr.volume_releve_m3) || 0), 0).toFixed(2)}
                                        </td>
                                        <td className="p-4 text-center font-black text-slate-900 text-lg">
                                            {filteredExploitations.reduce((acc, curr) => acc + (parseFloat(curr.dechets_extraits_m3) || 0), 0).toFixed(2)}
                                        </td>
                                        <td className="p-4 text-center font-black text-amber-700 text-lg">
                                            {filteredExploitations.reduce((acc, curr) => acc + (parseFloat(curr.energie_kwh) || 0), 0).toFixed(2)}
                                        </td>
                                    </tr>
                                </>
                            ) : (
                                <tr>
                                    <td colSpan="4" className="p-8 text-center text-slate-300 italic">Aucune donnée d'exploitation saisie.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* 2. Shutdowns Section */}
            <section className="space-y-4">
                <div className="flex items-center gap-3 px-4">
                    <AlertTriangle className="w-6 h-6 text-red-500" />
                    <h3 className="text-lg font-black text-slate-700 uppercase tracking-tighter">II. Arrêts de Fonctionnement</h3>
                </div>
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-lg overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-red-50 border-b border-red-100">
                                <th className="p-4 text-xs font-black uppercase text-red-900">Station</th>
                                <th className="p-4 text-xs font-black uppercase text-red-900">Date d'arrêt</th>
                                <th className="p-4 text-xs font-black uppercase text-red-900">Motif & Impact</th>
                                <th className="p-4 text-xs font-black uppercase text-red-900">Date Prév. Reprise</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredShutdowns.length > 0 ? filteredShutdowns.map((sh) => (
                                <tr key={sh.id} className="hover:bg-red-50/20">
                                    <td className="p-4">
                                        <div className="font-bold text-slate-800">{sh.sr?.name}</div>
                                        <div className="text-[10px] text-slate-400 font-black uppercase">{sh.sr?.code}</div>
                                    </td>
                                    <td className="p-4 font-bold text-red-600">
                                        {format(new Date(sh.start_date), 'dd/MM/yyyy')}
                                    </td>
                                    <td className="p-4 text-sm text-slate-600 max-w-xs">
                                        <div className="font-bold underline mb-1">Motif:</div>
                                        <div className="mb-2">{sh.reason}</div>
                                        {sh.impact && <>
                                            <div className="font-bold underline mb-1">Impact:</div>
                                            <div>{sh.impact}</div>
                                        </>}
                                    </td>
                                    <td className="p-4 text-sm font-bold text-slate-500 italic">
                                        {sh.estimated_restart_date ? format(new Date(sh.estimated_restart_date), 'dd/MM/yyyy') : '-'}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" className="p-8 text-center text-slate-300 italic">Aucun arrêt signalé pour cette période.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* 3. Highlights Section */}
            <section className="space-y-4">
                <div className="flex items-center gap-3 px-4">
                    <Briefcase className="w-6 h-6 text-amber-500" />
                    <h3 className="text-lg font-black text-slate-700 uppercase tracking-tighter">III. Faits Marquants & Mouvements</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* SR Changes */}
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg">
                        <h4 className="font-black text-sm text-[#004d40] uppercase mb-4 flex items-center gap-2">
                            <Info className="w-4 h-4" /> Mouvements SR
                        </h4>
                        <div className="space-y-4">
                            <div>
                                <span className="text-[10px] font-black uppercase text-slate-400">SR Transférées :</span>
                                <div className="text-sm font-bold mt-1">{(report.highlights?.transferred_srs || []).join(', ') || 'Néant'}</div>
                            </div>
                            <div>
                                <span className="text-[10px] font-black uppercase text-slate-400">SR Déclassées :</span>
                                <div className="text-sm font-bold mt-1">{(report.highlights?.declassed_srs || []).join(', ') || 'Néant'}</div>
                            </div>
                            <div>
                                <span className="text-[10px] font-black uppercase text-slate-400">SR Délocalisées :</span>
                                <div className="text-sm font-bold mt-1">{(report.highlights?.relocated_srs || []).join(', ') || 'Néant'}</div>
                            </div>
                        </div>
                    </div>

                    {/* Rehabilitation */}
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg">
                        <h4 className="font-black text-sm text-purple-600 uppercase mb-4 flex items-center gap-2">
                            Réhabilitations
                        </h4>
                        <div className="space-y-3">
                            {(report.highlights?.rehabilitation_data || []).length > 0 ? (
                                (report.highlights.rehabilitation_data).map((r, i) => (
                                    <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                                        <span className="font-black text-slate-700">{r.sr_name}</span>
                                        <span className="text-xs font-bold text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-100">{r.organism}</span>
                                    </div>
                                ))
                            ) : (
                                <div className="text-sm text-slate-300 italic text-center py-4">Aucune réhabilitation signalée.</div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. Costs Section */}
            <section className="space-y-4">
                <div className="flex items-center gap-3 px-4">
                    <DollarSign className="w-6 h-6 text-amber-600" />
                    <h3 className="text-lg font-black text-slate-700 uppercase tracking-tighter">IV. Coûts SR (DA)</h3>
                </div>
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[1000px]">
                            <thead>
                                <tr className="bg-amber-50 border-b border-amber-100">
                                    <th rowSpan="2" className="p-4 text-[10px] font-black uppercase text-amber-900 border-r border-amber-100">Station</th>
                                    <th rowSpan="2" className="p-4 text-[10px] font-black uppercase text-amber-900 border-r border-amber-100 text-center">Énergie</th>
                                    <th colSpan="4" className="p-4 text-[10px] font-black uppercase text-amber-900 border-r border-amber-100 text-center">Maintenance (Détails)</th>
                                    <th colSpan="3" className="p-4 text-[10px] font-black uppercase text-amber-900 border-r border-amber-100 text-center">Autres (Détails)</th>
                                    <th rowSpan="2" className="p-4 text-[10px] font-black uppercase text-amber-900 text-center">TOTAL</th>
                                </tr>
                                <tr className="bg-amber-50/50 border-b border-amber-100">
                                    <th className="p-2 text-[8px] font-black uppercase text-amber-700 border-r border-amber-50 text-center">Pièces</th>
                                    <th className="p-2 text-[8px] font-black uppercase text-amber-700 border-r border-amber-50 text-center">Équip.</th>
                                    <th className="p-2 text-[8px] font-black uppercase text-amber-700 border-r border-amber-50 text-center">Outill.</th>
                                    <th className="p-2 text-[8px] font-black uppercase text-amber-700 border-r border-amber-100 text-center">Ext.</th>
                                    <th className="p-2 text-[8px] font-black uppercase text-amber-700 border-r border-amber-50 text-center">Carbur.</th>
                                    <th className="p-2 text-[8px] font-black uppercase text-amber-700 border-r border-amber-50 text-center">EPI</th>
                                    <th className="p-2 text-[8px] font-black uppercase text-amber-700 border-r border-amber-100 text-center">Quinc.</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredCosts.length > 0 ? (
                                    <>
                                        {filteredCosts.map((item) => {
                                            const total = (parseFloat(item.cost_energy_da) || 0) +
                                                (parseFloat(item.cost_maintenance_da) || 0) +
                                                (parseFloat(item.cost_other_da) || 0);
                                            return (
                                                <tr key={item.id} className="hover:bg-amber-50/20">
                                                    <td className="p-3 border-r border-slate-50">
                                                        <div className="font-bold text-slate-800 text-sm">{item.sr?.name}</div>
                                                        <div className="text-[9px] text-slate-400 font-black uppercase">{item.sr?.commune}</div>
                                                    </td>
                                                    <td className="p-2 text-center font-bold text-slate-700 border-r border-slate-50">{(parseFloat(item.cost_energy_da) || 0).toLocaleString()}</td>

                                                    {/* Maintenance Breakdown */}
                                                    <td className="p-2 text-center text-[11px] text-slate-600 border-r border-slate-50">{(parseFloat(item.cost_spare_parts_da) || 0).toLocaleString()}</td>
                                                    <td className="p-2 text-center text-[11px] text-slate-600 border-r border-slate-50">{(parseFloat(item.cost_small_equipment_da) || 0).toLocaleString()}</td>
                                                    <td className="p-2 text-center text-[11px] text-slate-600 border-r border-slate-50">{(parseFloat(item.cost_tools_equipment_da) || 0).toLocaleString()}</td>
                                                    <td className="p-2 text-center text-[11px] text-slate-600 border-r border-slate-100 font-bold">{(parseFloat(item.cost_external_repairs_da) || 0).toLocaleString()}</td>

                                                    {/* Others Breakdown */}
                                                    <td className="p-2 text-center text-[11px] text-slate-600 border-r border-slate-50">{(parseFloat(item.cost_fuel_lubricants_da) || 0).toLocaleString()}</td>
                                                    <td className="p-2 text-center text-[11px] text-slate-600 border-r border-slate-50">{(parseFloat(item.cost_epi_da) || 0).toLocaleString()}</td>
                                                    <td className="p-2 text-center text-[11px] text-slate-600 border-r border-slate-100">{(parseFloat(item.cost_hardware_tools_da) || 0).toLocaleString()}</td>

                                                    <td className="p-2 text-center font-black text-amber-600 bg-amber-50/10">{total.toLocaleString()}</td>
                                                </tr>
                                            );
                                        })}
                                        <tr className="bg-amber-50 border-t-2 border-amber-200 font-black text-slate-900">
                                            <td className="p-3 border-r border-amber-100 text-xs">TOTAL GLOBAL</td>
                                            <td className="p-2 text-center border-r border-amber-100">
                                                {filteredCosts.reduce((acc, curr) => acc + (parseFloat(curr.cost_energy_da) || 0), 0).toLocaleString()}
                                            </td>

                                            {/* Maintenance Totals */}
                                            <td className="p-2 text-center border-r border-slate-100 text-[10px]">
                                                {filteredCosts.reduce((acc, curr) => acc + (parseFloat(curr.cost_spare_parts_da) || 0), 0).toLocaleString()}
                                            </td>
                                            <td className="p-2 text-center border-r border-slate-100 text-[10px]">
                                                {filteredCosts.reduce((acc, curr) => acc + (parseFloat(curr.cost_small_equipment_da) || 0), 0).toLocaleString()}
                                            </td>
                                            <td className="p-2 text-center border-r border-slate-100 text-[10px]">
                                                {filteredCosts.reduce((acc, curr) => acc + (parseFloat(curr.cost_tools_equipment_da) || 0), 0).toLocaleString()}
                                            </td>
                                            <td className="p-2 text-center border-r border-amber-100 text-[10px]">
                                                {filteredCosts.reduce((acc, curr) => acc + (parseFloat(curr.cost_external_repairs_da) || 0), 0).toLocaleString()}
                                            </td>

                                            {/* Others Totals */}
                                            <td className="p-2 text-center border-r border-slate-100 text-[10px]">
                                                {filteredCosts.reduce((acc, curr) => acc + (parseFloat(curr.cost_fuel_lubricants_da) || 0), 0).toLocaleString()}
                                            </td>
                                            <td className="p-2 text-center border-r border-slate-100 text-[10px]">
                                                {filteredCosts.reduce((acc, curr) => acc + (parseFloat(curr.cost_epi_da) || 0), 0).toLocaleString()}
                                            </td>
                                            <td className="p-2 text-center border-r border-amber-100 text-[10px]">
                                                {filteredCosts.reduce((acc, curr) => acc + (parseFloat(curr.cost_hardware_tools_da) || 0), 0).toLocaleString()}
                                            </td>

                                            <td className="p-2 text-center text-amber-700 text-sm">
                                                {filteredCosts.reduce((acc, curr) =>
                                                    acc + (parseFloat(curr.cost_energy_da) || 0) +
                                                    (parseFloat(curr.cost_maintenance_da) || 0) +
                                                    (parseFloat(curr.cost_other_da) || 0)
                                                    , 0).toLocaleString()}
                                            </td>
                                        </tr>
                                    </>
                                ) : (
                                    <tr>
                                        <td colSpan="11" className="p-8 text-center text-slate-300 italic">Aucun coût enregistré.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ConsolidatedView;
