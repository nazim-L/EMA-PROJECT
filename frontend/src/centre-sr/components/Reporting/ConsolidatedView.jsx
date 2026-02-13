import React, { useState, useEffect } from 'react';
import apiSr from '../../../api/axios-sr';
import { Loader2, FileText, Printer, Droplets, AlertTriangle, Briefcase, Info, ChevronLeft, DollarSign, Database, Activity, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ConsolidatedView = ({ month, year, searchTerm = '', filterSr = '', filterDate = '', onBack }) => {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReport();
    }, [month, year]);

    const safeFormatDate = (dateStr) => {
        try {
            if (!dateStr) return '--/--/----';
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return '--/--/----';
            return format(d, 'dd/MM/yyyy');
        } catch (e) {
            return '--/--/----';
        }
    };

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
        const matchesDate = !filterDate || (item.submission_date && item.submission_date.startsWith(filterDate));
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
        // Costs are monthly, but if we have a submission date, use it
        const matchesDate = !filterDate || (item.submission_date && item.submission_date.startsWith(filterDate));
        return matchesSearch && matchesSr && matchesDate;
    });

    const monthName = new Date(year, month - 1).toLocaleString('fr-FR', { month: 'long', year: 'numeric' });

    const handleSend = async () => {
        if (!window.confirm("Êtes-vous sûr de vouloir envoyer ce bilan à l'unité ? Une fois envoyé, il ne poderá plus être modifié.")) return;

        try {
            await apiSr.post('/submit-report', { month, year });
            alert("Bilan envoyé مع نجاح !");
            fetchReport(); // Refresh data to show submitted status
        } catch (error) {
            console.error("Error submitting report", error);
            alert("Erreur lors de l'envoi du bilan: " + (error.response?.data?.message || error.message));
        }
    };

    const isSubmitted = report.highlights?.submitted_at;

    const exportToExcel = async () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Bilan SR');

        // Styles
        const titleStyle = { font: { bold: true, size: 14, color: { argb: 'FFFFFFFF' } }, fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF004D40' } }, alignment: { horizontal: 'center' } };
        const headerStyle = { font: { bold: true, size: 10 }, fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFEB3B' } }, border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }, alignment: { horizontal: 'center', vertical: 'middle', wrapText: true } };
        const subHeaderStyle = { font: { bold: true, size: 9 }, fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F5F5' } }, border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }, alignment: { horizontal: 'center' } };
        const dataStyle = { border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }, alignment: { horizontal: 'center' } };

        // Title
        sheet.mergeCells('A1:V1');
        const titleCell = sheet.getCell('A1');
        titleCell.value = `BILAN MENSUEL DES STATIONS DE RELEVAGE - ${monthName.toUpperCase()}`;
        titleCell.style = titleStyle;
        sheet.addRow([]);

        // 0. Static Data
        sheet.addRow(['O. DONNÉES STATIQUES (INFRASTRUCTURE)']).font = { bold: true, size: 12 };
        sheet.addRow([
            'Localisation de la SR', 'Année Mise en service', 'Transfert ONA', 'Etat de la SR', 'Nombre de Pompes',
            'HMT (m)', '', '', '', 'Débit Nominal (l/s)', '', '', '', 'Puissance (Kw)', '', '', '',
            'Arrêt', 'Marche', 'Type pompage', 'Destination', 'Impact'
        ]);
        sheet.mergeCells(sheet.lastRow.number, 6, sheet.lastRow.number, 9);
        sheet.mergeCells(sheet.lastRow.number, 10, sheet.lastRow.number, 13);
        sheet.mergeCells(sheet.lastRow.number, 14, sheet.lastRow.number, 17);

        const h2 = sheet.addRow([
            '', '', '', '', '',
            'P1', 'P2', 'P3', 'P4', 'P1', 'P2', 'P3', 'P4', 'P1', 'P2', 'P3', 'P4',
            '', '', '', '', ''
        ]);

        // Style headers
        const headerRow = sheet.getRow(sheet.lastRow.number - 1);
        headerRow.eachCell(c => { c.style = headerStyle; });
        h2.eachCell(c => { if (c.value) c.style = subHeaderStyle; });

        report.srs?.forEach(sr => {
            const pumps = sr.pumps || [];
            const active = pumps.filter(p => p.is_active).length;
            const inactive = pumps.length - active;
            const getP = (i, f) => pumps[i] ? (f === 'flow' ? (parseFloat(pumps[i].flow_rate_m3h) / 3.6).toFixed(2) : pumps[i][f]) : '-';

            sheet.addRow([
                sr.name, sr.annee_mise_service || '-', sr.annee_transfert_ona || '-', sr.etat || '-', sr.number_of_pumps || '-',
                getP(0, 'hmt_m'), getP(1, 'hmt_m'), getP(2, 'hmt_m'), getP(3, 'hmt_m'),
                getP(0, 'flow'), getP(1, 'flow'), getP(2, 'flow'), getP(3, 'flow'),
                getP(0, 'power_kw'), getP(1, 'power_kw'), getP(2, 'power_kw'), getP(3, 'power_kw'),
                inactive, active, sr.type_pompage || '-', sr.destination_eaux || '-', sr.impact || '-'
            ]).eachCell(c => c.style = dataStyle);
        });

        sheet.addRow([]);
        sheet.addRow(['I. DONNÉES D\'EXPLOITATION']).font = { bold: true };
        const expH = sheet.addRow(['Station', 'Volume (m3)', 'Déchets (m3)', 'Energie (Kwh)']);
        expH.eachCell(c => c.style = headerStyle);
        filteredExploitations.forEach(item => {
            sheet.addRow([item.sr?.name, item.volume_releve_m3, item.dechets_extraits_m3, item.energie_kwh]).eachCell(c => c.style = dataStyle);
        });

        sheet.addRow([]);
        sheet.addRow(['II. ARRÊTS DE FONCTIONNEMENT']).font = { bold: true };
        const shH = sheet.addRow(['Station', 'Date d\'arrêt', 'Motif', 'Impact', 'Reprise Prévue']);
        shH.eachCell(c => c.style = headerStyle);
        filteredShutdowns.forEach(sh => {
            sheet.addRow([sh.sr?.name, sh.start_date, sh.reason, sh.impact || '-', sh.estimated_restart_date || '-']).eachCell(c => c.style = dataStyle);
        });

        // IV. Costs
        sheet.addRow([]);
        sheet.addRow(['IV. COÛTS SR (DA)']).font = { bold: true };
        const costH1 = sheet.addRow(['Station', 'Énergie', 'Maintenance', '', '', '', 'Autres', '', '', 'TOTAL']);
        sheet.mergeCells(costH1.number, 3, costH1.number, 6); // Maintenance
        sheet.mergeCells(costH1.number, 7, costH1.number, 9); // Autres
        costH1.eachCell(c => { if (c.value) c.style = headerStyle; });

        const costH2 = sheet.addRow(['', '', 'Pièces', 'Équip.', 'Outill.', 'Ext.', 'Carbur.', 'EPI', 'Quinc.', '']);
        costH2.eachCell(c => { if (c.value) c.style = subHeaderStyle; });

        filteredCosts.forEach(item => {
            const total = (parseFloat(item.cost_energy_da) || 0) + (parseFloat(item.cost_maintenance_da) || 0) + (parseFloat(item.cost_other_da) || 0);
            sheet.addRow([
                item.sr?.name,
                parseFloat(item.cost_energy_da) || 0,
                parseFloat(item.cost_spare_parts_da) || 0,
                parseFloat(item.cost_small_equipment_da) || 0,
                parseFloat(item.cost_tools_equipment_da) || 0,
                parseFloat(item.cost_external_repairs_da) || 0,
                parseFloat(item.cost_fuel_lubricants_da) || 0,
                parseFloat(item.cost_epi_da) || 0,
                parseFloat(item.cost_hardware_tools_da) || 0,
                total
            ]).eachCell(c => c.style = dataStyle);
        });

        // Auto filter and column width
        sheet.columns.forEach(column => {
            column.width = 15;
        });

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `Bilan_SR_${month}_${year}.xlsx`);
    };

    const exportToPDF = () => {
        try {
            const doc = new jsPDF('l', 'mm', 'a4');
            const pageWidth = doc.internal.pageSize.getWidth();

            doc.setFontSize(18);
            doc.text(`BILAN MENSUEL DES STATIONS DE RELEVAGE - ${monthName.toUpperCase()}`, pageWidth / 2, 22, { align: 'center' });

            // Section 0: Static Data
            doc.setFontSize(14);
            doc.text("0. DONNEES STATIQUES", 14, 35);
            const staticData = (report.srs || []).map(sr => {
                const pumps = sr.pumps || [];
                const getP = (i, f) => pumps[i] ? (f === 'flow' ? (parseFloat(pumps[i].flow_rate_m3h) / 3.6).toFixed(2) : pumps[i][f]) : '-';
                return [
                    sr.name, sr.annee_mise_service || '-', sr.number_of_pumps || '-',
                    getP(0, 'hmt_m'), getP(0, 'flow'), getP(0, 'power_kw'),
                    sr.etat || '-', sr.type_pompage || '-'
                ];
            });

            autoTable(doc, {
                startY: 40,
                head: [['Station', 'Mise Service', 'Pompes', 'HMT P1', 'Débit P1', 'Puiss P1', 'Etat', 'Type']],
                body: staticData,
                theme: 'grid',
                headStyles: { fillColor: [255, 235, 59], textColor: [0, 0, 0] },
                styles: { fontSize: 8 }
            });

            // Section I: Exploitation
            doc.addPage();
            doc.text("I. DONNEES D'EXPLOITATION", 14, 20);
            const expData = filteredExploitations.map(item => [item.sr?.name, item.volume_releve_m3, item.dechets_extraits_m3, item.energie_kwh]);
            autoTable(doc, {
                startY: 25,
                head: [['Station', 'Volume (m3)', 'Déchets (m3)', 'Energie (Kwh)']],
                body: expData,
                theme: 'striped'
            });

            // Section II: Shutdowns
            const finalY = (doc).lastAutoTable.finalY || 25;
            doc.text("II. ARRETS DE FONCTIONNEMENT", 14, finalY + 15);
            const shData = filteredShutdowns.map(sh => [sh.sr?.name, sh.start_date, sh.reason, sh.estimated_restart_date || '-']);
            autoTable(doc, {
                startY: finalY + 20,
                head: [['Station', 'Date Arrêt', 'Motif', 'Reprise']],
                body: shData,
                theme: 'grid',
                headStyles: { fillColor: [244, 67, 54] }
            });

            // Section IV: Costs
            doc.addPage();
            doc.text("IV. COUTS SR (DA)", 14, 20);
            const costData = filteredCosts.map(item => {
                const total = (parseFloat(item.cost_energy_da) || 0) + (parseFloat(item.cost_maintenance_da) || 0) + (parseFloat(item.cost_other_da) || 0);
                return [item.sr?.name, (parseFloat(item.cost_energy_da) || 0).toLocaleString(), (parseFloat(item.cost_maintenance_da) || 0).toLocaleString(), (parseFloat(item.cost_other_da) || 0).toLocaleString(), total.toLocaleString()];
            });
            autoTable(doc, {
                startY: 25,
                head: [['Station', 'Energie', 'Maintenance', 'Autres', 'TOTAL']],
                body: costData,
                theme: 'grid',
                headStyles: { fillColor: [255, 152, 0] }
            });

            doc.save(`Bilan_SR_${month}_${year}.pdf`);
        } catch (err) {
            console.error("PDF Export error", err);
            alert("Erreur lors de la génération du PDF. Détails: " + err.message);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header with Title and Date Indicator */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-4">
                <div>
                    <h2 className="text-3xl font-black text-[#004d40] tracking-tighter uppercase whitespace-nowrap">
                        Bilan Consolidé
                    </h2>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs flex items-center gap-2">
                        <span>{monthName}</span>
                        {filterDate && (
                            <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-md text-[10px]">
                                Filtre: {safeFormatDate(filterDate)}
                            </span>
                        )}
                    </p>
                </div>
            </div>

            {/* Simple Navigation */}
            <div className="px-4 flex justify-between items-center print:hidden">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all"
                >
                    <ChevronLeft className="w-5 h-5" />
                    Retour
                </button>
                <div className="flex gap-2">
                    {!isSubmitted ? (
                        <button
                            onClick={handleSend}
                            className="flex items-center gap-2 px-6 py-2 bg-[#004d40] text-white font-black rounded-xl hover:bg-[#003d33] hover:shadow-lg transition-all"
                        >
                            <Activity className="w-5 h-5 text-emerald-400" />
                            Envoyer à l'unité
                        </button>
                    ) : (
                        <div className="flex items-center gap-2 px-6 py-2 bg-slate-100 text-slate-500 font-black rounded-xl border border-slate-200">
                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                            Bilan Envoyé ({safeFormatDate(isSubmitted)})
                        </div>
                    )}
                    <button
                        onClick={exportToExcel}
                        className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white font-black rounded-xl hover:bg-emerald-700 hover:shadow-lg transition-all"
                    >
                        <FileSpreadsheet className="w-5 h-5" />
                        Excel
                    </button>
                    <button
                        onClick={exportToPDF}
                        className="flex items-center gap-2 px-6 py-2 bg-rose-600 text-white font-black rounded-xl hover:bg-rose-700 hover:shadow-lg transition-all"
                    >
                        <FileText className="w-5 h-5" />
                        PDF
                    </button>
                    <button
                        onClick={() => window.print()}
                        className="flex items-center gap-2 px-6 py-2 bg-[#004d40] text-white font-black rounded-xl hover:shadow-lg transition-all"
                    >
                        <Printer className="w-5 h-5" />
                        Imprimer
                    </button>
                </div>
            </div>

            {/* 0. Données Statiques Section */}
            <section className="space-y-4">
                <div className="flex items-center gap-3 px-4">
                    <Database className="w-6 h-6 text-[#004d40]" />
                    <h3 className="text-lg font-black text-slate-700 uppercase tracking-tighter">O. Données Statiques (Infrastructure)</h3>
                </div>
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-yellow-400 text-[9px] font-black uppercase text-slate-800 border-b border-slate-300">
                                    <th rowSpan="2" className="p-2 border-r border-slate-300 min-w-[120px]">Localisation de la SR</th>
                                    <th rowSpan="2" className="p-2 border-r border-slate-300 text-center">Année de Mise en service</th>
                                    <th rowSpan="2" className="p-2 border-r border-slate-300 text-center">Année de transfert à l'ONA</th>
                                    <th rowSpan="2" className="p-2 border-r border-slate-300 text-center">Etat de la SR</th>
                                    <th rowSpan="2" className="p-2 border-r border-slate-300 text-center">Nombre de Pompes (N+1)</th>
                                    <th colSpan="4" className="p-1 border-r border-slate-300 text-center bg-slate-100/50">HMT (m)</th>
                                    <th colSpan="4" className="p-1 border-r border-slate-300 text-center bg-slate-100/50">Débit Nominal (l/s)</th>
                                    <th colSpan="4" className="p-1 border-r border-slate-300 text-center bg-slate-100/50">Puissance installée (Kw)</th>
                                    <th rowSpan="2" className="p-2 border-r border-slate-300 text-center text-rose-600">Nombre de pompe à l'arrêt</th>
                                    <th rowSpan="2" className="p-2 border-r border-slate-300 text-center text-emerald-600">Nombre de pompe en marche</th>
                                    <th rowSpan="2" className="p-2 border-r border-slate-300 text-center">Type de pompage</th>
                                    <th rowSpan="2" className="p-2 border-r border-slate-300 text-center">Destination des eaux relevées</th>
                                    <th rowSpan="2" className="p-2 text-center text-slate-800">Impact</th>
                                </tr>
                                <tr className="bg-slate-50 border-b border-slate-300 text-[8px] font-black text-slate-500">
                                    <th className="p-1 border-r border-slate-200 text-center">P N° 01</th>
                                    <th className="p-1 border-r border-slate-200 text-center">P N° 02</th>
                                    <th className="p-1 border-r border-slate-200 text-center">P N° 03</th>
                                    <th className="p-1 border-r border-slate-300 text-center">P N° 04</th>
                                    <th className="p-1 border-r border-slate-200 text-center">P N° 01</th>
                                    <th className="p-1 border-r border-slate-200 text-center">P N° 02</th>
                                    <th className="p-1 border-r border-slate-200 text-center">P N° 03</th>
                                    <th className="p-1 border-r border-slate-300 text-center">P N° 04</th>
                                    <th className="p-1 border-r border-slate-200 text-center">P N° 01</th>
                                    <th className="p-1 border-r border-slate-200 text-center">P N° 02</th>
                                    <th className="p-1 border-r border-slate-200 text-center">P N° 03</th>
                                    <th className="p-1 border-r border-slate-300 text-center">P N° 04</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {report.srs && report.srs.length > 0 ? report.srs.map((sr) => {
                                    const pumps = sr.pumps || [];
                                    const activeCount = pumps.filter(p => p.is_active).length;
                                    const inactiveCount = pumps.length - activeCount;

                                    const getPumpData = (idx, field) => {
                                        const p = pumps[idx];
                                        if (!p) return '-';
                                        return p[field] || '-';
                                    };

                                    return (
                                        <tr key={sr.id} className="hover:bg-slate-50/50 text-[10px] font-bold text-slate-600">
                                            <td className="p-2 border-r border-slate-100 min-w-[120px]">
                                                <div className="font-black text-slate-800">{sr.name}</div>
                                                <div className="text-[9px] text-slate-400">{sr.location || sr.commune}</div>
                                            </td>
                                            <td className="p-2 text-center border-r border-slate-100">{sr.annee_mise_service || '-'}</td>
                                            <td className="p-2 text-center border-r border-slate-100">{sr.annee_transfert_ona || '-'}</td>
                                            <td className="p-2 text-center border-r border-slate-100">
                                                <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase border ${sr.etat === 'En service' || sr.etat === 'Bon' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                                    sr.etat === 'À l\'arrêt' || sr.etat === 'Moyen' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                        'bg-rose-50 text-rose-600 border-rose-100'
                                                    }`}>
                                                    {sr.etat || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="p-2 text-center border-r border-slate-100 font-black text-slate-800">{sr.number_of_pumps || '-'}</td>

                                            {/* HMT */}
                                            <td className="p-2 text-center border-r border-slate-50 bg-slate-50/30 text-blue-600">{getPumpData(0, 'hmt_m')}</td>
                                            <td className="p-2 text-center border-r border-slate-50 bg-slate-50/30 text-blue-600">{getPumpData(1, 'hmt_m')}</td>
                                            <td className="p-2 text-center border-r border-slate-50 bg-slate-50/30 text-blue-600">{getPumpData(2, 'hmt_m')}</td>
                                            <td className="p-2 text-center border-r border-slate-200 bg-slate-50/30 text-blue-600">{getPumpData(3, 'hmt_m')}</td>

                                            {/* Débit */}
                                            <td className="p-2 text-center border-r border-slate-50 bg-emerald-50/30 text-emerald-600">
                                                {getPumpData(0, 'flow_rate_m3h') !== '-' ? (parseFloat(getPumpData(0, 'flow_rate_m3h')) / 3.6).toFixed(2) : '-'}
                                            </td>
                                            <td className="p-2 text-center border-r border-slate-50 bg-emerald-50/30 text-emerald-600">
                                                {getPumpData(1, 'flow_rate_m3h') !== '-' ? (parseFloat(getPumpData(1, 'flow_rate_m3h')) / 3.6).toFixed(2) : '-'}
                                            </td>
                                            <td className="p-2 text-center border-r border-slate-50 bg-emerald-50/30 text-emerald-600">
                                                {getPumpData(2, 'flow_rate_m3h') !== '-' ? (parseFloat(getPumpData(2, 'flow_rate_m3h')) / 3.6).toFixed(2) : '-'}
                                            </td>
                                            <td className="p-2 text-center border-r border-slate-200 bg-emerald-50/30 text-emerald-600">
                                                {getPumpData(3, 'flow_rate_m3h') !== '-' ? (parseFloat(getPumpData(3, 'flow_rate_m3h')) / 3.6).toFixed(2) : '-'}
                                            </td>

                                            {/* Puissance */}
                                            <td className="p-2 text-center border-r border-slate-50 bg-amber-50/30 text-amber-600">{getPumpData(0, 'power_kw')}</td>
                                            <td className="p-2 text-center border-r border-slate-50 bg-amber-50/30 text-amber-600">{getPumpData(1, 'power_kw')}</td>
                                            <td className="p-2 text-center border-r border-slate-50 bg-amber-50/30 text-amber-600">{getPumpData(2, 'power_kw')}</td>
                                            <td className="p-2 text-center border-r border-slate-200 bg-amber-50/30 text-amber-600">{getPumpData(3, 'power_kw')}</td>

                                            <td className="p-2 text-center border-r border-slate-100 font-black text-rose-600">{inactiveCount}</td>
                                            <td className="p-2 text-center border-r border-slate-100 font-black text-emerald-700">{activeCount}</td>
                                            <td className="p-2 text-center border-r border-slate-100 text-[9px] font-bold">{sr.type_pompage || '-'}</td>
                                            <td className="p-2 text-center border-r border-slate-100 text-[9px] font-bold">{sr.destination_eaux || '-'}</td>
                                            <td className="p-2 text-center text-[9px] font-bold">{sr.impact || '-'}</td>
                                        </tr>
                                    );
                                }) : (
                                    <tr>
                                        <td colSpan="22" className="p-8 text-center text-slate-300 italic font-bold">Aucune donnée fixe disponible.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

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
