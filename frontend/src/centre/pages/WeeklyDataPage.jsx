import React, { useState, useEffect } from 'react';
import { useWeeklyData } from '../hooks/useWeeklyData';
import WeeklyDataHeader from '../components/WeeklyDataHeader';
import PreventiveForm from '../components/PreventiveForm';
import CurativeForm from '../components/CurativeForm';
import WeeklyPreventiveTable from '../components/WeeklyPreventiveTable';
import WeeklyCurativeTable from '../components/WeeklyCurativeTable';
import { useAuth } from '../../auth/AuthProvider';
import ExcelJS from 'exceljs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { saveAs } from 'file-saver';
import {
    BarChart3,
    CalendarRange,
    ChevronRight,
    RefreshCw,
    Clock,
    LayoutDashboard,
    Table,
    AlertCircle,
    X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/**
 * Page component for managing weekly reports
 * Handles generation, editing, and exporting of preventive and curative maintenance data
 * @returns {JSX.Element}
 */
const WeeklyDataPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const {
        weeklyData,
        loading,
        error: weeklyError,
        fetchWeeklyData,
        generateWeekly,
        updatePreventive,
        updateCurative,
        submitReport, // Added submitReport
        clearError
    } = useWeeklyData();

    const [selectedDate, setSelectedDate] = useState(() => {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const dayStr = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${dayStr}`;
    });

    const [activeTab, setActiveTab] = useState('preventive');
    const [viewMode, setViewMode] = useState('form'); // 'form' or 'table'

    useEffect(() => {
        if (weeklyData?.signature_hash) {
            setViewMode('table');
        } else {
            setViewMode('form');
        }
    }, [weeklyData]);

    /**
     * Helper to find the Saturday (start of week) for a given date
     * @param {Date|string} d Reference date
     * @returns {string} YYYY-MM-DD formatted date of the preceding Saturday
     */
    const getSaturday = (d) => {
        const date = new Date(d);
        const day = date.getDay();
        const diff = (day + 1) % 7;
        const sat = new Date(date);
        sat.setDate(date.getDate() - diff);
        const year = sat.getFullYear();
        const month = String(sat.getMonth() + 1).padStart(2, '0');
        const dayStr = String(sat.getDate()).padStart(2, '0');
        return `${year}-${month}-${dayStr}`;
    };

    useEffect(() => {
        if (selectedDate) {
            const weekStart = getSaturday(selectedDate);
            fetchWeeklyData(weekStart);
        }
    }, [selectedDate, fetchWeeklyData]);

    /**
     * Generate or fetch the weekly report for a specific date
     * @param {string} date Target date
     */
    const handleGenerate = async (date) => {
        try {
            await generateWeekly(date);
        } catch (err) { }
    };

    /**
     * Submit the weekly report for signature and locking
     * @param {number|string} id Report ID
     */
    const handleSubmitReport = async (id) => {
        if (window.confirm('Voulez-vous vraiment soumettre ce rapport hebdomadaire ? Il sera verrouillé par signature numérique.')) {
            try {
                await submitReport(id);
            } catch (err) { }
        }
    };

    /**
     * Save preventive maintenance data
     * @param {Object} data Preventive form data
     */
    const handleSavePreventive = async (data) => {
        if (weeklyData) {
            await updatePreventive(weeklyData.id, data);
        }
    };

    /**
     * Save curative maintenance data
     * @param {Object} data Curative form data
     */
    const handleSaveCurative = async (data) => {
        if (weeklyData) {
            await updateCurative(weeklyData.id, data);
        }
    };

    /**
     * Export the current weekly report to an Excel file with professional styling
     */
    const exportToExcel = async () => {
        if (!weeklyData) return;
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Bilan Hebdomadaire');

        // Styles
        const fTitle = { name: 'Arial', size: 16, bold: true };
        const fHeader = { name: 'Arial', size: 10, bold: true };
        const fWhite = { color: { argb: 'FFFFFFFF' } };
        const alignCenter = { vertical: 'middle', horizontal: 'center' };
        const borderStyle = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        const fillHeading = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF008000' } }; // ONA Green
        const fillHeader = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF065F46' } }; // Cool Green

        // Header
        worksheet.mergeCells('A1:E1');
        const titleCell = worksheet.getCell('A1');
        titleCell.value = `BILAN HEBDOMADAIRE - CENTRE : ${user?.centre?.name || 'ONA'}`;
        titleCell.font = { ...fTitle, ...fWhite };
        titleCell.fill = fillHeading;
        titleCell.alignment = alignCenter;

        worksheet.mergeCells('A2:E2');
        const dateCell = worksheet.getCell('A2');
        dateCell.value = `Période du ${weeklyData.week_start} au ${weeklyData.week_end}`;
        dateCell.alignment = alignCenter;

        let curRow = 4;

        // --- PREVENTIVE SECTION ---
        const p = weeklyData.preventive || {};
        worksheet.mergeCells(`A${curRow}:E${curRow}`);
        const pTitle = worksheet.getCell(`A${curRow}`);
        pTitle.value = "MAINTENANCE PRÉVENTIVE";
        pTitle.font = { ...fHeader, ...fWhite }; pTitle.fill = fillHeader; pTitle.border = borderStyle;
        curRow++;

        const pData = [
            ["Wilaya", p.wilaya_name, "", "NB Communes", p.nb_communes],
            ["Linéaire Curé (ML)", p.lineaire_cure_ml, "", "Regards Curés", p.nb_regards_cures],
            ["Avaloirs Curés", p.nb_avaloirs_cures, "", "Caniveaux (ML)", p.caniveaux_cures_ml],
            ["Déchets (M3)", p.dechets_evacues_m3, "", "Visites Ouvrages", p.nb_visites_ouvrages],
            ["Cadres", p.nb_cadres, "", "Agents", p.nb_agents]
        ];

        pData.forEach(row => {
            worksheet.getRow(curRow).values = row;
            curRow++;
        });

        curRow += 2;

        // --- CURATIVE SECTION ---
        const c = weeklyData.curative || {};
        worksheet.mergeCells(`A${curRow}:E${curRow}`);
        const cTitle = worksheet.getCell(`A${curRow}`);
        cTitle.value = "MAINTENANCE CURATIVE";
        cTitle.font = { ...fHeader, ...fWhite }; cTitle.fill = fillHeader; cTitle.border = borderStyle;
        curRow++;

        const cData = [
            ["Interventions", c.nb_interventions_curatives, "", "Réclamations Trait/", c.nb_reclamations_traitees],
            ["Obstructions Trait/", c.nb_obstructions_traitees, "", "Débordements Trait/", c.nb_debordements_traitees],
            ["Déchets (M3)", c.dechets_evacues_m3, "", "Eaux Usées (M3)", c.epuisement_eaux_m3],
            ["Cadres", c.nb_cadres, "", "Agents", c.nb_agents]
        ];

        cData.forEach(row => {
            worksheet.getRow(curRow).values = row;
            curRow++;
        });

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `BILAN_HEBDO_${user?.centre?.name}_${weeklyData.week_start}.xlsx`);
    };

    /**
     * Export the current weekly report to a PDF document using jsPDF
     */
    const exportToPDF = () => {
        if (!weeklyData) return;
        const doc = new jsPDF();
        const title = `BILAN HEBDOMADAIRE - CENTRE: ${user?.centre?.name}`;

        doc.setFillColor(0, 128, 0);
        doc.rect(0, 0, 210, 20, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16);
        doc.text(title, 14, 13);

        doc.setTextColor(0, 0, 0);
        doc.setFontSize(10);
        doc.text(`Semaine du ${weeklyData.week_start} au ${weeklyData.week_end}`, 14, 28);

        // Preventive Table
        doc.setFont('helvetica', 'bold');
        doc.text("1. MAINTENANCE PREVENTIVE", 14, 38);
        const p = weeklyData.preventive || {};
        autoTable(doc, {
            startY: 42,
            head: [['DESIGNATION', 'VALEUR', 'DESIGNATION', 'VALEUR']],
            body: [
                ['Linéaire Curé (ML)', p.lineaire_cure_ml, 'Regards Curés', p.nb_regards_cures],
                ['Avaloirs Curés', p.nb_avaloirs_cures, 'Caniveaux (ML)', p.caniveaux_cures_ml],
                ['Déchets (M3)', p.dechets_evacues_m3, 'Visites Ouvrages', p.nb_visites_ouvrages],
                ['Nombre Cadres', p.nb_cadres, 'Nombre Agents', p.nb_agents]
            ],
            theme: 'grid',
            headStyles: { fillColor: [5, 150, 105] }
        });

        // Curative Table
        const nextY = doc.lastAutoTable.finalY + 15;
        doc.text("2. MAINTENANCE CURATIVE", 14, nextY);
        const c = weeklyData.curative || {};
        autoTable(doc, {
            startY: nextY + 4,
            head: [['DESIGNATION', 'VALEUR', 'DESIGNATION', 'VALEUR']],
            body: [
                ['Interventions', c.nb_interventions_curatives, 'Réclamations Traitées', c.nb_reclamations_traitees],
                ['Obstructions Traitées', c.nb_obstructions_traitees, 'Débordements Traités', c.nb_debordements_traitees],
                ['Déchets (M3)', c.dechets_evacues_m3, 'Eaux Usées (M3)', c.epuisement_eaux_m3],
                ['Nombre Cadres', c.nb_cadres, 'Nombre Agents', c.nb_agents]
            ],
            theme: 'grid',
            headStyles: { fillColor: [6, 95, 70] }
        });

        doc.save(`BILAN_HEBDO_${user?.centre?.name}_${weeklyData.week_start}.pdf`);
    };

    return (
        <div className="min-h-screen">
            <header className="bg-white p-10 border-b border-slate-200 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-80 h-80 bg-ona-green/5 rounded-full -translate-y-1/2 translate-x-1/2 transition-transform group-hover:scale-110"></div>
                <div className="relative z-10">
                    <div className="flex items-center justify-between gap-5 mb-3">
                        <div className="flex items-center gap-5">
                            <div className="bg-ona-green p-3 rounded-2xl shadow-lg shadow-green-700/20">
                                <BarChart3 className="text-white w-8 h-8" strokeWidth={2.5} />
                            </div>
                            <h1 className="text-4xl font-black text-ona-black tracking-tight ona-title uppercase">
                                Bilan <span className="text-ona-green">Hebdomadaire</span>
                            </h1>
                        </div>

                        <button
                            onClick={() => navigate('/weekly/consolidated')}
                            className="bg-white hover:bg-slate-50 text-ona-green border-2 border-ona-green/20 px-8 py-3 rounded-2xl font-black shadow-xl shadow-green-700/5 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-3 ona-title text-sm uppercase tracking-widest"
                        >
                            <Table className="w-5 h-5" />
                            Vue Consolidée
                        </button>
                    </div>
                    <p className="text-ona-gray font-medium text-lg max-w-2xl leading-relaxed">
                        Analyse consolidée des interventions et performances hebdomadaires pour l'ensemble du <span className="text-ona-black font-black">Centre {user?.centre?.name}</span>.
                    </p>
                </div>
            </header>

            <WeeklyDataHeader
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
                weeklyData={weeklyData}
                onGenerate={handleGenerate}
                onSubmit={handleSubmitReport}
                onExportExcel={exportToExcel}
                onExportPDF={exportToPDF}
                loading={loading}
                centreName={user?.centre?.name}
                isSigned={!!weeklyData?.signature_hash}
            />

            <div className="p-10 space-y-10">
                {weeklyError && (
                    <div className="bg-white border-l-[6px] border-ona-red text-ona-red p-8 rounded-3xl shadow-xl flex justify-between items-center animate-in fade-in slide-in-from-top-4">
                        <div className="flex items-center gap-6">
                            <div className="bg-ona-red/10 p-3 rounded-2xl">
                                <AlertCircle className="w-8 h-8" strokeWidth={2.5} />
                            </div>
                            <div>
                                <h4 className="font-extrabold uppercase text-xs tracking-[0.2em] mb-1">Erreur de Traitement</h4>
                                <span className="font-bold text-lg">{weeklyError}</span>
                            </div>
                        </div>
                        <button onClick={clearError} className="p-3 hover:bg-red-50 rounded-2xl transition-all">
                            <X className="w-8 h-8" strokeWidth={2.5} />
                        </button>
                    </div>
                )}

                {!weeklyData && !loading ? (
                    <div className="text-center py-40 bg-white rounded-[4rem] border-4 border-dashed border-ona-green/10 shadow-2xl relative overflow-hidden">
                        <div className="absolute inset-0 bg-ona-green/[0.02]"></div>
                        <div className="relative z-10">
                            <RefreshCw className="w-20 h-20 text-ona-green mx-auto mb-8 opacity-40 animate-spin-slow" strokeWidth={1} />
                            <p className="text-3xl font-black text-ona-green mb-10 ona-title tracking-tight">Aucun bilan pour cette semaine</p>
                            <button
                                onClick={() => handleGenerate(selectedDate)}
                                className="bg-ona-green hover:bg-green-700 text-white px-16 py-5 rounded-[2rem] font-black shadow-2xl shadow-green-700/30 transition-all transform hover:scale-105 active:scale-95 text-lg uppercase tracking-widest ona-title"
                            >
                                Générer le Bilan
                            </button>
                        </div>
                    </div>
                ) : weeklyData && (
                    <div className="bg-white border border-slate-200 rounded-[3rem] overflow-hidden shadow-2xl">
                        <div className="flex bg-slate-50/50 p-3 border-b border-slate-200">
                            <button
                                onClick={() => setActiveTab('preventive')}
                                className={`flex-1 flex items-center justify-center gap-4 py-6 text-sm font-black uppercase tracking-[0.2em] transition-all relative rounded-[2rem] ona-title ${activeTab === 'preventive'
                                    ? 'bg-white text-ona-green shadow-xl translate-y-[-2px]'
                                    : 'text-ona-gray hover:text-ona-black hover:bg-white/40'
                                    }`}
                            >
                                <LayoutDashboard className={`w-6 h-6 ${activeTab === 'preventive' ? 'text-ona-green' : 'text-white-gray opacity-50'}`} strokeWidth={2.5} />
                                {viewMode === 'form' ? 'Maintenance Préventive' : 'Tableau Préventif'}
                            </button>
                            <button
                                onClick={() => setActiveTab('curative')}
                                className={`flex-1 flex items-center justify-center gap-4 py-6 text-sm font-black uppercase tracking-[0.2em] transition-all relative rounded-[2rem] ona-title ${activeTab === 'curative'
                                    ? 'bg-white text-ona-green shadow-xl translate-y-[-2px]'
                                    : 'text-ona-gray hover:text-ona-black hover:bg-white/40'
                                    }`}
                            >
                                <Clock className={`w-6 h-6 ${activeTab === 'curative' ? 'text-ona-green' : 'text-white-gray opacity-50'}`} strokeWidth={2.5} />
                                {viewMode === 'form' ? 'Maintenance Curative' : 'Tableau Curatif'}
                            </button>
                        </div>

                        {/* Toggle View Mode only if signed */}
                        {weeklyData?.signature_hash && (
                            <div className="px-16 pt-8 flex justify-end">
                                <div className="bg-slate-100 p-1.5 rounded-2xl flex gap-2">
                                    <button
                                        onClick={() => setViewMode('form')}
                                        className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${viewMode === 'form' ? 'bg-white shadow-sm text-ona-green' : 'text-ona-gray hover:text-ona-black'}`}
                                    >
                                        Saisie
                                    </button>
                                    <button
                                        onClick={() => setViewMode('table')}
                                        className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${viewMode === 'table' ? 'bg-white shadow-sm text-ona-green' : 'text-ona-gray hover:text-ona-black'}`}
                                    >
                                        Tableau
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="p-16">
                            {activeTab === 'preventive' && (
                                viewMode === 'form' ? (
                                    <PreventiveForm
                                        data={weeklyData.preventive}
                                        onSave={handleSavePreventive}
                                        isLocked={!!weeklyData.signature_hash}
                                        loading={loading}
                                    />
                                ) : (
                                    <WeeklyPreventiveTable data={weeklyData.preventive} />
                                )
                            )}
                            {activeTab === 'curative' && (
                                viewMode === 'form' ? (
                                    <CurativeForm
                                        data={weeklyData.curative}
                                        onSave={handleSaveCurative}
                                        isLocked={!!weeklyData.signature_hash}
                                        loading={loading}
                                    />
                                ) : (
                                    <WeeklyCurativeTable data={weeklyData.curative} />
                                )
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div >
    );
};

export default WeeklyDataPage;
