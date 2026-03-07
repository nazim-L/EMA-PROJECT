import React, { useState, useEffect } from 'react';
import weeklyService from '../services/weekly.service';
import { useAuth } from '../../auth/AuthProvider';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import {
    Calendar,
    Download,
    FileSpreadsheet,
    FileText,
    Filter,
    Table,
    ArrowLeft,
    BarChart3,
    Send,
    CheckCircle2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const WeeklyConsolidatedPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const getInitialSaturday = () => {
        const d = new Date();
        const day = d.getDay();
        const diff = (day + 1) % 7;
        const sat = new Date(d);
        sat.setDate(d.getDate() - diff);
        const year = sat.getFullYear();
        const month = String(sat.getMonth() + 1).padStart(2, '0');
        const dayStr = String(sat.getDate()).padStart(2, '0');
        return `${year}-${month}-${dayStr}`;
    };

    const [weekStart, setWeekStart] = useState(getInitialSaturday());
    const [viewData, setViewData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchData();
    }, [weekStart]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await weeklyService.fetchConsolidatedWeekly(weekStart);
            setViewData(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleWeeklySubmit = async () => {
        if (!viewData?.centre_weekly?.id) {
            alert("Aucune donnée hebdomadaire à envoyer.");
            return;
        }
        if (!window.confirm("Voulez-vous envoyer ce bilan hebdomadaire à l'unité ?")) return;

        setSubmitting(true);
        try {
            await weeklyService.submitWeeklyReport(viewData.centre_weekly.id);
            alert("Bilan hebdomadaire envoyé avec succès.");
            fetchData();
        } catch (err) {
            console.error(err);
            alert(`Erreur lors de l'envoi : ${err.response?.data?.message || err.message}`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDateChange = (val) => {
        if (!val) return;
        const d = new Date(val);
        const day = d.getDay();
        const diff = (day + 1) % 7;
        const sat = new Date(d);
        sat.setDate(d.getDate() - diff);
        const year = sat.getFullYear();
        const month = String(sat.getMonth() + 1).padStart(2, '0');
        const dayStr = String(sat.getDate()).padStart(2, '0');
        setWeekStart(`${year}-${month}-${dayStr}`);
    };

    const formatMaterials = (materials) => {
        if (!materials) return "-";
        return Object.entries(materials)
            .filter(([_, qty]) => qty > 0)
            .map(([name, qty]) => `${qty} ${name}`)
            .join(', ');
    };

    // --- EXPORT TO EXCEL ---
    const exportToExcel = async () => {
        if (!viewData) return;
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Bilan Hebdo Consolidé');

        const fTitle = { name: 'Arial', size: 14, bold: true };
        const fHeader = { name: 'Arial', size: 9, bold: true };
        const fWhite = { color: { argb: 'FFFFFFFF' } };
        const alignCenter = { vertical: 'middle', horizontal: 'center', wrapText: true };
        const borderStyle = {
            top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
        };
        const fillHeading = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF008000' } }; // ONA Green
        const fillHeader = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF065F46' } }; // Cool Green (#065F46)

        worksheet.columns = [
            { width: 10 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 30 }
        ];

        worksheet.mergeCells('A1:L1');
        const titleCell = worksheet.getCell('A1');
        titleCell.value = `BILAN HEBDOMADAIRE CONSOLIDÉ - CENTRE: ${viewData.centre_name}`;
        titleCell.font = { ...fTitle, ...fWhite };
        titleCell.fill = fillHeading;
        titleCell.alignment = alignCenter;

        let curRow = 3;

        // --- PREVENTIVE TABLE ---
        const pTitleCell = worksheet.getCell(`A${curRow}`);
        worksheet.mergeCells(`A${curRow}:L${curRow}`);
        pTitleCell.value = "I. MAINTENANCE PRÉVENTIVE";
        pTitleCell.font = { ...fTitle, ...fWhite };
        pTitleCell.fill = fillHeading;
        pTitleCell.alignment = { horizontal: 'left', vertical: 'middle' };
        curRow++;

        const pHead1 = worksheet.getRow(curRow);
        pHead1.values = ["Code Wilaya", "Wilaya", "Nb Communes", "Curage", "", "", "", "Déchets évacués (m3)", "Moyens Humains et Matériels", "", ""];
        const pHead2 = worksheet.getRow(curRow + 1);
        pHead2.values = ["", "", "", "Linéaire curé ml", "Regards curés", "Avaloirs curés", "Caniveaux", "Total (m3)", "Cadres", "Agents", "Matériels"];

        worksheet.mergeCells(curRow, 1, curRow + 1, 1);
        worksheet.mergeCells(curRow, 2, curRow + 1, 2);
        worksheet.mergeCells(curRow, 3, curRow + 1, 3);
        worksheet.mergeCells(curRow, 4, curRow, 7);
        worksheet.mergeCells(curRow, 8, curRow + 1, 8);
        worksheet.mergeCells(curRow, 9, curRow, 11);

        [pHead1, pHead2].forEach(row => {
            row.eachCell(c => {
                c.font = { ...fHeader, ...fWhite };
                c.fill = fillHeader;
                c.alignment = alignCenter;
                c.border = borderStyle;
            });
        });
        curRow += 2;

        const pRow = worksheet.getRow(curRow);
        pRow.values = [
            viewData.wilaya_code,
            viewData.wilaya_name,
            viewData.nb_communes || 0,
            viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.lineaire_reseau_cure_ml || 0), 0),
            viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.nb_regards_cures || 0), 0),
            viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.nb_avaloirs_cures || 0), 0),
            viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.caniveaux_cures_ml || 0), 0),
            viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.dechets_evacues_m3 || 0), 0),
            viewData.centre_weekly?.preventive?.nb_cadres || 0,
            viewData.centre_weekly?.preventive?.nb_agents || 0,
            formatMaterials(viewData.centre_weekly?.preventive?.moyens_materiels)
        ];
        pRow.eachCell(c => { c.border = borderStyle; c.alignment = alignCenter; });
        curRow += 3;

        // --- CURATIVE TABLE ---
        const cTitleCell = worksheet.getCell(`A${curRow}`);
        worksheet.mergeCells(`A${curRow}:L${curRow}`);
        cTitleCell.value = "II. MAINTENANCE CURATIVE";
        cTitleCell.font = { ...fTitle, ...fWhite };
        cTitleCell.fill = fillHeading;
        cTitleCell.alignment = { horizontal: 'left', vertical: 'middle' };
        curRow++;

        const cHead1 = worksheet.getRow(curRow);
        cHead1.values = ["Code Wilaya", "Wilaya", "Nb Communes", "Nature de l'incident", "Mesures prises", "Déchets (m3)", "Épuisement (m3)", "Moyens Humains et Matériels", "", ""];
        const cHead2 = worksheet.getRow(curRow + 1);
        cHead2.values = ["", "", "", "", "", "", "", "Cadres", "Agents", "Matériels"];

        worksheet.mergeCells(curRow, 1, curRow + 1, 1);
        worksheet.mergeCells(curRow, 2, curRow + 1, 2);
        worksheet.mergeCells(curRow, 3, curRow + 1, 3);
        worksheet.mergeCells(curRow, 4, curRow + 1, 4);
        worksheet.mergeCells(curRow, 5, curRow + 1, 5);
        worksheet.mergeCells(curRow, 6, curRow + 1, 6);
        worksheet.mergeCells(curRow, 7, curRow + 1, 7);
        worksheet.mergeCells(curRow, 8, curRow, 10);

        [cHead1, cHead2].forEach(row => {
            row.eachCell(c => {
                c.font = { ...fHeader, ...fWhite };
                c.fill = fillHeader;
                c.alignment = alignCenter;
                c.border = borderStyle;
            });
        });
        curRow += 2;

        const cRow = worksheet.getRow(curRow);
        cRow.values = [
            viewData.wilaya_code,
            viewData.wilaya_name,
            viewData.nb_communes || 0,
            viewData.centre_weekly?.curative?.nature_incident || "-",
            viewData.centre_weekly?.curative?.mesures_prises || "-",
            viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.dechets_evacues_m3 || 0), 0),
            viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.volume_collecte_m3 || 0), 0),
            viewData.centre_weekly?.curative?.nb_cadres || 0,
            viewData.centre_weekly?.curative?.nb_agents || 0,
            formatMaterials(viewData.centre_weekly?.curative?.moyens_materiels)
        ];
        cRow.eachCell(c => { c.border = borderStyle; c.alignment = alignCenter; });
        curRow += 2;

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `BILAN_HEBDO_CONSOLIDE_${viewData.centre_name}_${weekStart}.xlsx`);
    };

    // --- EXPORT TO PDF ---
    const exportToPDF = () => {
        if (!viewData) return;
        try {
            const doc = new jsPDF('l', 'mm', 'a4');
            const centreName = viewData.centre_name;

            // Header Decoration
            doc.setFillColor(6, 95, 70); // Cool Green (#065F46)
            doc.rect(0, 0, 297, 25, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(18);
            doc.setFont('helvetica', 'bold');
            doc.text(`BILAN HEBDOMADAIRE CONSOLIDE - CENTRE: ${centreName}`, 14, 15);
            doc.setFontSize(10);
            doc.text(`Wilaya: ${viewData.wilaya_name} (${viewData.wilaya_code}) | Semaine du ${weekStart} | Généré le: ${new Date().toLocaleString()}`, 14, 21);

            doc.setTextColor(0, 0, 0);

            const tableStyles = {
                theme: 'grid',
                headStyles: { fillColor: [5, 150, 105], textColor: 255, fontStyle: 'bold', fontSize: 8 },
                styles: { fontSize: 8, cellPadding: 2 },
            };

            // Preventive Table
            doc.setFontSize(12);
            doc.text("I. MAINTENANCE PRÉVENTIVE", 14, 35);
            autoTable(doc, {
                startY: 40,
                head: [['Wilaya', 'Nb Communes', 'Curage ml', 'Regards', 'Avaloirs', 'Caniv. ml', 'Déchets m3', 'Cadres', 'Agents', 'Matériels']],
                body: [
                    [
                        viewData.wilaya_name,
                        viewData.nb_communes || 0,
                        viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.lineaire_reseau_cure_ml || 0), 0),
                        viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.nb_regards_cures || 0), 0),
                        viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.nb_avaloirs_cures || 0), 0),
                        viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.caniveaux_cures_ml || 0), 0),
                        viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.dechets_evacues_m3 || 0), 0),
                        viewData.centre_weekly?.preventive?.nb_cadres || 0,
                        viewData.centre_weekly?.preventive?.nb_agents || 0,
                        formatMaterials(viewData.centre_weekly?.preventive?.moyens_materiels)
                    ]
                ],
                ...tableStyles
            });

            // Curative Table
            doc.setFontSize(12);
            doc.text("II. MAINTENANCE CURATIVE", 14, doc.lastAutoTable.finalY + 12);
            autoTable(doc, {
                startY: doc.lastAutoTable.finalY + 16,
                head: [['Wilaya', 'Nb Communes', 'Incident', 'Mesures', 'Déchets m3', 'Épuis. m3', 'Cadres', 'Agents', 'Matériels']],
                body: [
                    [
                        viewData.wilaya_name,
                        viewData.nb_communes || 0,
                        viewData.centre_weekly?.curative?.nature_incident || "-",
                        viewData.centre_weekly?.curative?.mesures_prises || "-",
                        viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.dechets_evacues_m3 || 0), 0),
                        viewData.communes.reduce((acc, c) => acc + (c.weekly_data?.volume_collecte_m3 || 0), 0),
                        viewData.centre_weekly?.curative?.nb_cadres || 0,
                        viewData.centre_weekly?.curative?.nb_agents || 0,
                        formatMaterials(viewData.centre_weekly?.curative?.moyens_materiels)
                    ]
                ],
                ...tableStyles,
                headStyles: { ...tableStyles.headStyles, fillColor: [6, 95, 70] } // Deep green for curative
            });


            doc.save(`BILAN_HEBDO_CONSOLIDE_${centreName}_${weekStart}.pdf`);
        } catch (error) {
            console.error("PDF Export Error:", error);
            alert("Erreur lors de la génération du PDF.");
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
            <div className="flex flex-col items-center gap-6">
                <div className="w-20 h-20 border-8 border-ona-green/20 border-t-ona-green rounded-full animate-spin"></div>
                <p className="text-2xl font-black text-ona-black animate-pulse">BILAN CONSOLIDÉ...</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            <header className="bg-white p-8 border-b border-slate-200 shadow-sm sticky top-0 z-50">
                <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <button onClick={() => navigate(-1)} className="p-3 hover:bg-slate-100 rounded-2xl transition-all shadow-sm border border-slate-100">
                            <ArrowLeft className="w-6 h-6 text-ona-gray" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-black text-ona-black tracking-tighter ona-title uppercase leading-none mb-1">
                                Hebdo <span className="text-ona-green">Consolidé</span>
                            </h1>
                            <p className="text-ona-gray font-bold text-xs uppercase tracking-[0.2em]">{viewData?.centre_name || 'Chargement...'}</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <div className="relative">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-green" />
                            <input
                                type="date"
                                value={weekStart}
                                onChange={(e) => handleDateChange(e.target.value)}
                                className="pl-12 pr-6 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-2xl font-black text-ona-black outline-none focus:border-ona-green transition-all shadow-sm text-sm"
                            />
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={handleWeeklySubmit}
                                disabled={submitting || !!viewData?.centre_weekly?.signature_hash}
                                className={`flex items-center gap-2 ${submitting || !!viewData?.centre_weekly?.signature_hash ? 'bg-slate-400' : 'bg-ona-green hover:bg-green-700'} text-white px-6 py-3.5 rounded-2xl font-black shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-xs uppercase tracking-widest ona-title`}
                            >
                                <Send className="w-5 h-5" />
                                {viewData?.centre_weekly?.signature_hash ? 'Rapport Envoyé' : (submitting ? 'Envoi...' : 'Envoyer à l\'Unité')}
                            </button>
                            <button onClick={exportToExcel} className="flex items-center gap-2 bg-white text-green-700 border-2 border-green-100 hover:bg-green-50 px-6 py-3.5 rounded-2xl font-black shadow-sm transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-xs uppercase tracking-widest ona-title">
                                <FileSpreadsheet className="w-5 h-5" />
                                Excel
                            </button>
                            <button onClick={exportToPDF} className="flex items-center gap-2 bg-white text-red-700 border-2 border-red-100 hover:bg-red-50 px-6 py-3.5 rounded-2xl font-black shadow-sm transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-xs uppercase tracking-widest ona-title">
                                <FileText className="w-5 h-5" />
                                PDF
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto p-6 md:p-10 space-y-16">
                {/* 1. Maintenance Préventive Table */}
                <section className="space-y-6">
                    <div className="flex items-center justify-between border-l-8 border-ona-green pl-6 py-2">
                        <div>
                            <h2 className="text-2xl font-black text-ona-black uppercase tracking-tighter ona-title flex items-center gap-4">
                                I. Maintenance Préventive
                                {viewData?.centre_weekly?.signature_hash && (
                                    <span className="flex items-center gap-1.5 bg-ona-green/10 text-ona-green px-4 py-1.5 rounded-full text-xs font-black tracking-widest border border-ona-green/20 shadow-sm animate-in fade-in slide-in-from-left-4 duration-500">
                                        <CheckCircle2 className="w-4 h-4" />
                                        RAPPORT SIGNÉ & ENVOYÉ
                                    </span>
                                )}
                            </h2>
                            <p className="text-ona-gray text-xs font-bold uppercase tracking-widest">Agréation des opérations de curage et d'entretien</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-green-900/5 border border-slate-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left border-collapse">
                                <thead className="bg-slate-50 text-ona-gray uppercase font-black tracking-normal border-b-2 border-slate-200 text-[10px]">
                                    <tr>
                                        <th rowSpan="2" className="p-5 border-r border-slate-200 min-w-[100px] text-ona-black text-center">Code wilaya</th>
                                        <th rowSpan="2" className="p-5 border-r border-slate-200 min-w-[120px] text-center">Wilaya</th>
                                        <th rowSpan="2" className="p-5 border-r border-slate-200 min-w-[120px] text-center">Nombre de communes</th>
                                        <th colSpan="5" className="p-3 border-r border-slate-200 text-center bg-blue-50/50">Curage</th>
                                        <th rowSpan="2" className="p-5 border-r border-slate-200 min-w-[120px] text-center bg-amber-50/30">Epuisement des eaux (m3)</th>
                                        <th colSpan="2" className="p-3 text-center bg-blue-50/50">Moyens humains et matériels</th>
                                    </tr>
                                    <tr className="bg-slate-50/80">
                                        <th className="p-3 border-r border-slate-200 text-center text-[9px]">Linéaire curé ml</th>
                                        <th className="p-3 border-r border-slate-200 text-center text-[9px]">Regards curés</th>
                                        <th className="p-3 border-r border-slate-200 text-center text-[9px]">Avaloirs curés</th>
                                        <th className="p-3 border-r border-slate-200 text-center text-[9px]">Caniveaux</th>
                                        <th className="p-3 border-r border-slate-200 text-center text-[9px]">Déchets évacués (m3)</th>
                                        <th className="p-3 border-r border-slate-200 text-center text-[9px]">Moyens humains</th>
                                        <th className="p-3 text-center text-[9px]">Moyens matériels</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    <tr className="bg-white hover:bg-slate-50/80 transition-all font-black text-slate-700 text-sm">
                                        <td className="p-6 border-r border-slate-100 text-center">{viewData?.wilaya_code}</td>
                                        <td className="p-6 border-r border-slate-100 uppercase text-center font-black">{viewData?.wilaya_name}</td>
                                        <td className="p-6 border-r border-slate-100 text-center bg-green-50/20">{viewData?.nb_communes || 0}</td>

                                        <td className="p-6 border-r border-slate-100 text-center text-blue-700">
                                            {viewData?.communes?.reduce((acc, c) => acc + Number(c.weekly_data?.lineaire_reseau_cure_ml || 0), 0) || 0}
                                        </td>
                                        <td className="p-6 border-r border-slate-100 text-center">
                                            {viewData?.communes?.reduce((acc, c) => acc + Number(c.weekly_data?.nb_regards_cures || 0), 0) || 0}
                                        </td>
                                        <td className="p-6 border-r border-slate-100 text-center">
                                            {viewData?.communes?.reduce((acc, c) => acc + Number(c.weekly_data?.nb_avaloirs_cures || 0), 0) || 0}
                                        </td>
                                        <td className="p-6 border-r border-slate-100 text-center">
                                            {viewData?.communes?.reduce((acc, c) => acc + Number(c.weekly_data?.caniveaux_cures_ml || 0), 0) || 0}
                                        </td>
                                        <td className="p-6 border-r border-slate-100 text-center text-amber-600">
                                            {viewData?.communes?.reduce((acc, c) => acc + Number(c.weekly_data?.dechets_evacues_m3 || 0), 0) || 0}
                                        </td>

                                        <td className="p-6 border-r border-slate-100 text-center bg-amber-50/20 text-blue-600 font-black">
                                            {viewData?.communes?.reduce((acc, c) => acc + Number(c.weekly_data?.volume_collecte_m3 || 0), 0) || "/"}
                                        </td>

                                        <td className="p-6 border-r border-slate-100 text-center text-ona-green text-xs">
                                            <div className="flex flex-col gap-1 items-center justify-center">
                                                <span>{viewData?.centre_weekly?.preventive?.nb_cadres || 0} Cadres</span>
                                                <span>{viewData?.centre_weekly?.preventive?.nb_agents || 0} Agents d'exploitation</span>
                                            </div>
                                        </td>
                                        <td className="p-6 text-center text-ona-green text-xs max-w-[200px]">
                                            {formatMaterials(viewData?.centre_weekly?.preventive?.moyens_materiels)}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                {/* 2. Maintenance Curative Table */}
                <section className="space-y-6">
                    <div className="flex items-center justify-between border-l-8 border-ona-red pl-6 py-2">
                        <div>
                            <h2 className="text-2xl font-black text-ona-black uppercase tracking-tighter ona-title">II. Maintenance Curative</h2>
                            <p className="text-ona-gray text-xs font-bold uppercase tracking-widest">Agréation des interventions curatives et réclamations</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-red-900/5 border border-slate-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left border-collapse">
                                <thead className="bg-slate-50 border-b-2 border-slate-200 text-[10px] uppercase font-black tracking-normal">
                                    <tr>
                                        <th rowSpan="2" className="p-3 border-r border-slate-200 min-w-[80px] text-ona-black text-center">Code wilaya</th>
                                        <th rowSpan="2" className="p-3 border-r border-slate-200 min-w-[100px] text-center">Wilaya</th>
                                        <th rowSpan="2" className="p-3 border-r border-slate-200 min-w-[100px] text-center">Nombre de communes</th>
                                        <th rowSpan="2" className="p-3 border-r border-slate-200 min-w-[150px] text-center">Nature de l'incident</th>
                                        <th rowSpan="2" className="p-3 border-r border-slate-200 min-w-[150px] text-center">Mesures prises</th>
                                        <th rowSpan="2" className="p-3 border-r border-slate-200 min-w-[100px] text-center text-amber-600 bg-amber-50/20">Déchets évacués (m³)</th>
                                        <th rowSpan="2" className="p-3 border-r border-slate-200 min-w-[100px] text-center text-blue-600 bg-blue-50/20 whitespace-break-spaces">Epuisement des eaux usées (m³)</th>
                                        <th colSpan="2" className="p-2 border-b border-slate-200 text-center bg-slate-100">Moyens humains et matériels</th>
                                    </tr>
                                    <tr className="bg-slate-50">
                                        <th className="p-2 border-r border-slate-200 text-center text-[9px]">Moyens humains</th>
                                        <th className="p-2 text-center text-[9px]">Moyens matériels</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    <tr className="bg-white hover:bg-slate-50/80 transition-all font-black text-slate-700 text-sm">
                                        <td className="p-4 border-r border-slate-100 text-center">{viewData?.wilaya_code}</td>
                                        <td className="p-4 border-r border-slate-100 uppercase text-center font-black">{viewData?.wilaya_name}</td>
                                        <td className="p-4 border-r border-slate-100 text-center">{viewData?.nb_communes || 0}</td>

                                        <td className="p-4 border-r border-slate-100 text-left font-medium text-xs whitespace-pre-wrap leading-relaxed text-slate-600">
                                            {viewData?.centre_weekly?.curative?.nature_incident || "-"}
                                        </td>
                                        <td className="p-4 border-r border-slate-100 text-left font-medium text-xs whitespace-pre-wrap leading-relaxed text-slate-600">
                                            {viewData?.centre_weekly?.curative?.mesures_prises || "-"}
                                        </td>

                                        <td className="p-4 border-r border-slate-100 text-center font-extrabold text-amber-600 bg-amber-50/10">
                                            {viewData?.communes?.reduce((acc, c) => acc + Number(c.weekly_data?.dechets_evacues_m3 || 0), 0) || "/"}
                                        </td>

                                        <td className="p-4 border-r border-slate-100 text-center font-extrabold text-blue-600 bg-blue-50/10">
                                            {viewData?.communes?.reduce((acc, c) => acc + Number(c.weekly_data?.volume_collecte_m3 || 0), 0) || "/"}
                                        </td>

                                        <td className="p-4 border-r border-slate-100 text-left text-xs whitespace-pre-wrap leading-relaxed text-slate-600">
                                            {String(viewData?.centre_weekly?.curative?.nb_cadres || 0).padStart(2, '0')} Cadres{"\n"}
                                            {String(viewData?.centre_weekly?.curative?.nb_agents || 0).padStart(2, '0')} Agents d'exploitation
                                        </td>
                                        <td className="p-4 text-left text-xs whitespace-pre-wrap leading-relaxed text-slate-600 min-w-[200px]">
                                            {formatMaterials(viewData?.centre_weekly?.curative?.moyens_materiels)}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default WeeklyConsolidatedPage;
