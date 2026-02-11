import React, { useState, useEffect } from 'react';
import dailyService from '../services/daily.service';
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
    Table,
    ArrowLeft,
    Send,
    CheckCircle2,
    Search
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DailyConsolidatedPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [data, setData] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchData();
    }, [date]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await dailyService.fetchConsolidatedDaily(date);
            setData(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleBulkSubmit = async () => {
        const toSubmit = data.filter(item => item.daily_data && !item.is_signed);
        if (toSubmit.length === 0) {
            alert("Tous les rapports disponibles sont déjà soumis ou aucune donnée n'est saisie.");
            return;
        }

        if (!window.confirm(`Voulez-vous envoyer et signer les rapports de ${toSubmit.length} commune(s) ?`)) {
            return;
        }

        setSubmitting(true);
        let successCount = 0;
        let errorCount = 0;

        for (const item of toSubmit) {
            try {
                await dailyService.submitDailyRecord(item.daily_data.id);
                successCount++;
            } catch (err) {
                console.error(`Failed to submit ${item.commune_name}:`, err);
                errorCount++;
            }
        }

        setSubmitting(false);
        alert(`Soumission terminée : ${successCount} réussis, ${errorCount} échoués.`);
        fetchData();
    };

    const handleSingleSubmit = async (item) => {
        if (!item.daily_data) return;
        if (!window.confirm(`Voulez-vous envoyer le rapport de ${item.commune_name} ?`)) return;

        setSubmitting(true);
        try {
            await dailyService.submitDailyRecord(item.daily_data.id);
            alert(`Le rapport de ${item.commune_name} a été envoyé avec succès.`);
            fetchData();
        } catch (err) {
            console.error(err);
            alert(`Erreur lors de l'envoi : ${err.response?.data?.message || err.message}`);
        } finally {
            setSubmitting(false);
        }
    };

    const filteredData = data.filter(item =>
        item.commune_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // --- EXPORT TO EXCEL (Version Administrative Professionnelle avec ExcelJS) ---
    const exportToExcel = async () => {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Sheet1');

        // Styles & Fonts
        const fTitle = { name: 'Arial', size: 16, bold: true };
        const fSubTitle = { name: 'Arial', size: 12, italic: true };
        const fHeader = { name: 'Arial', size: 10, bold: true };
        const fNormal = { name: 'Arial', size: 10 };
        const alignCenter = { vertical: 'middle', horizontal: 'center' };
        const borderStyle = {
            top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
        };
        const fillHeading = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF008000' } // ONA Green
        };
        const fillHeader = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF065F46' } // Cool Green (#065F46)
        };
        const fWhite = { color: { argb: 'FFFFFFFF' } };

        // 1. General Header
        worksheet.mergeCells('A1:S1');
        const titleCell = worksheet.getCell('A1');
        titleCell.value = `RAPPORT CONSOLIDÉ – NIVEAU CENTRE : ${user?.centre?.name || 'ONA'}`;
        titleCell.font = fTitle;
        titleCell.alignment = alignCenter;

        worksheet.mergeCells('A2:S2');
        const infoCell = worksheet.getCell('A2');
        infoCell.value = `Date de génération : ${new Date(date).toLocaleDateString('fr-FR')} | Généré par : ${user?.name || 'Système'}`;
        infoCell.font = fSubTitle;
        infoCell.alignment = alignCenter;

        let curRow = 4;

        // --- SECTION 0: DONNÉES STATIQUES (INFRASTRUCTURES) ---
        const sec0Title = worksheet.getCell(`A${curRow}`);
        worksheet.mergeCells(`A${curRow}:K${curRow}`);
        sec0Title.value = "0. DONNÉES STATIQUES (INFRASTRUCTURES)";
        sec0Title.font = { ...fHeader, ...fWhite };
        sec0Title.fill = fillHeading;
        sec0Title.alignment = { horizontal: 'left', vertical: 'middle' };
        sec0Title.border = borderStyle;
        curRow++;

        const stHeaders1 = ["CONMMUNES GEREES", "POPULATION RACC. (HAB)", "NBR ABONNES", "NBR REGARDS", "NBR AVALOIRS", "NBR FOSSES", "NBR FOSSES SEPT.", "NBR DVO", "LONG. CANALISATIONS (ML)", "", "LINEAIRE GERE (KM)"];
        const stHeaders2 = ["", "", "", "", "", "", "", "", "Visitable", "Non Visitable", ""];

        worksheet.getRow(curRow).values = stHeaders1;
        worksheet.getRow(curRow + 1).values = stHeaders2;

        worksheet.mergeCells(curRow, 1, curRow + 1, 1); // communes
        worksheet.mergeCells(curRow, 2, curRow + 1, 2); // pop
        worksheet.mergeCells(curRow, 3, curRow + 1, 3); // abonnés
        worksheet.mergeCells(curRow, 4, curRow + 1, 4); // regards
        worksheet.mergeCells(curRow, 5, curRow + 1, 5); // avaloirs
        worksheet.mergeCells(curRow, 6, curRow + 1, 6); // fosses
        worksheet.mergeCells(curRow, 7, curRow + 1, 7); // fosses sept
        worksheet.mergeCells(curRow, 8, curRow + 1, 8); // dvo
        worksheet.mergeCells(curRow, 9, curRow, 10);    // canalisations
        worksheet.mergeCells(curRow, 11, curRow + 1, 11); // linéaire

        [worksheet.getRow(curRow), worksheet.getRow(curRow + 1)].forEach(row => {
            row.eachCell(cell => {
                cell.font = { ...fHeader, ...fWhite };
                cell.fill = fillHeader;
                cell.alignment = alignCenter;
                cell.border = borderStyle;
            });
        });

        curRow += 2;
        data.forEach(item => {
            const s = item.statics || {};
            const row = worksheet.getRow(curRow);
            row.values = [
                item.commune_name,
                s.population_raccordee || 0,
                s.nombre_abonnes || 0,
                s.nombre_regards || 0,
                s.nombre_avaloirs || 0,
                s.nombre_fosses || 0,
                s.nombre_fosses_septiques || 0,
                s.nombre_dvo || 0,
                s.longueur_canalisations_visitable || 0,
                s.longueur_canalisations_non_visitable || 0,
                s.lineaire_gere_km || 0
            ];
            row.eachCell(cell => {
                cell.font = fNormal;
                cell.border = borderStyle;
                cell.alignment = { vertical: 'middle', horizontal: typeof cell.value === 'number' ? 'center' : 'left' };
            });
            curRow++;
        });

        curRow += 2;

        // --- SECTION 1: INTERVENTIONS ---
        const sec1Title = worksheet.getCell(`A${curRow}`);
        worksheet.mergeCells(`A${curRow}:S${curRow}`);
        sec1Title.value = "1. GESTION DES INTERVENTIONS ET DE CURAGE";
        sec1Title.font = { ...fHeader, ...fWhite };
        sec1Title.fill = fillHeading;
        sec1Title.alignment = { horizontal: 'left', vertical: 'middle' };
        sec1Title.border = borderStyle;
        curRow++;

        curRow++;
        const h1 = worksheet.getRow(curRow);
        h1.values = ["COMMUNES", "RECLAMATIONS", "", "", "", "INCIDENTS SURVENUS", "", "", "", "INTERVENTIONS", "", "INDICATEURS D'EXPLOITATION ET CURAGE", "", "", "", "", "", "", ""];

        const h2 = worksheet.getRow(curRow + 1);
        h2.values = [
            "Commune", "Total", "Nature", "Traitées", "Non Traitées",
            "Obstructions", "Débordements", "Obst. Trait", "Déb. Trait",
            "Prév.", "Cur.",
            "Géré (km)", "Curé (ml)", "Taux (%)", "Regards", "Avaloirs", "Caniv. (ml)", "Volume (m3)", "Déchets (m3)"
        ];

        worksheet.mergeCells(curRow, 2, curRow, 5); // Reclamations
        worksheet.mergeCells(curRow, 6, curRow, 9); // Incidents
        worksheet.mergeCells(curRow, 10, curRow, 11); // Interv
        worksheet.mergeCells(curRow, 12, curRow, 19); // Indicateurs

        [h1, h2].forEach(row => {
            row.eachCell(cell => {
                cell.font = { ...fHeader, ...fWhite };
                cell.fill = fillHeader;
                cell.alignment = alignCenter;
                cell.border = borderStyle;
            });
        });

        curRow += 2;

        // Data 1
        data.forEach(item => {
            const d = item.daily_data?.interventions || {};
            const row = worksheet.getRow(curRow);
            row.values = [
                item.commune_name,
                d.nb_reclamations_total || 0,
                d.nature_reclamations || '-',
                d.nb_reclamations_traitees || 0,
                d.nb_reclamations_non_traitees || 0,
                d.nb_obstructions || 0,
                d.nb_debordements || 0,
                d.nb_obstructions_traitees || 0,
                d.nb_debordements_traitees || 0,
                d.nb_interventions_preventives || 0,
                d.nb_interventions_curatives || 0,
                d.lineaire_gere_km || 0,
                d.lineaire_reseau_cure_ml || 0,
                `${d.taux_curage || 0}%`,
                d.nb_regards_cures || 0,
                d.nb_avaloirs_cures || 0,
                d.caniveaux_cures_ml || 0,
                d.volume_collecte_m3 || 0,
                d.dechets_evacues_m3 || 0
            ];
            row.eachCell(cell => {
                cell.font = fNormal;
                cell.border = borderStyle;
                cell.alignment = {
                    vertical: 'middle',
                    horizontal: typeof cell.value === 'number' ? 'center' : 'left'
                };
            });
            curRow++;
        });

        curRow += 2;

        // --- SECTION 2: TRAVAUX ---
        worksheet.mergeCells(`A${curRow}:G${curRow}`);
        const sec2Title = worksheet.getCell(`A${curRow}`);
        sec2Title.value = "2. ETAT DES TRAVAUX DE RENOUVELLEMENT ET DE PRESTATIONS";
        sec2Title.font = { ...fHeader, ...fWhite };
        sec2Title.fill = fillHeading;
        sec2Title.border = borderStyle;
        curRow++;

        const th1 = worksheet.getRow(curRow);
        th1.values = ["COMMUNES", "TRAVAUX DE RENOUVELLEMENT ET DE REHABILITATION", "", "", "TRAVAUX DE PRESTATIONS", "", ""];
        const th2 = worksheet.getRow(curRow + 1);
        th2.values = ["Commune", "Pose Conduites (ml)", "Regards réalisés (u)", "Branchements réalisés (u)", "Nature prestation", "Organisme", "Montant (DA)"];

        worksheet.mergeCells(curRow, 2, curRow, 4);
        worksheet.mergeCells(curRow, 5, curRow, 7);

        [th1, th2].forEach(row => {
            row.eachCell(cell => {
                cell.font = { ...fHeader, ...fWhite };
                cell.fill = fillHeader;
                cell.alignment = alignCenter;
                cell.border = borderStyle;
            });
        });

        curRow += 2;

        data.forEach(item => {
            const d = item.daily_data?.travaux || {};
            let nature = d.nature_prestation;
            if (Array.isArray(nature)) nature = nature.join(', ');

            const row = worksheet.getRow(curRow);
            row.values = [
                item.commune_name,
                d.pose_conduites_ml || 0,
                d.regards_realises || 0,
                d.branchements_realises || 0,
                nature || '-',
                d.organisme || '-',
                d.montant ? parseFloat(d.montant) : 0
            ];
            row.eachCell(cell => {
                cell.font = fNormal;
                cell.border = borderStyle;
                cell.alignment = { vertical: 'middle', horizontal: typeof cell.value === 'number' ? 'center' : 'left' };
                if (cell.address.substring(0, 1) === 'G') cell.numFmt = '#,##0.00';
            });
            curRow++;
        });

        curRow += 2;

        // --- SECTION 3: FRAIS ---
        worksheet.mergeCells(`A${curRow}:I${curRow}`);
        const sec3Title = worksheet.getCell(`A${curRow}`);
        sec3Title.value = "3. ETAT DES DEPENSES ET FRAIS D'EXPLOITATION";
        sec3Title.font = { ...fHeader, ...fWhite };
        sec3Title.fill = fillHeading;
        sec3Title.border = borderStyle;
        curRow++;

        const fh1 = worksheet.getRow(curRow);
        fh1.values = ["COMMUNES", "2 : FRAIS DE MAINTENANCE ET MATERIEL (DA)", "", "", "", "3 : AUTRES FRAIS D'EXPLOITATION (DA/TTC)", "", "", ""];
        const fh2 = worksheet.getRow(curRow + 1);
        fh2.values = ["Commune", "Matériels & Matériaux", "PDR & Equipements", "Matériels & Outillages", "Prestations Ext.", "Carburants", "EPI", "Location & S-trait", "Quincaillerie"];

        worksheet.mergeCells(curRow, 2, curRow, 5);
        worksheet.mergeCells(curRow, 6, curRow, 9);

        [fh1, fh2].forEach(row => {
            row.eachCell(cell => {
                cell.font = { ...fHeader, ...fWhite };
                cell.fill = fillHeader;
                cell.alignment = alignCenter;
                cell.border = borderStyle;
            });
        });

        curRow += 2;
        data.forEach(item => {
            const d = item.daily_data?.frais || {};
            const row = worksheet.getRow(curRow);
            row.values = [
                item.commune_name,
                d.achats_materiels_materiaux || 0,
                d.achats_pdr || 0,
                d.achats_outillages || 0,
                d.prestations_exterieures || 0,
                d.carburants_lubrifiants || 0,
                d.epi || 0,
                d.location_sous_traitance || 0,
                d.quincaillerie || 0
            ];
            row.eachCell(cell => {
                cell.font = fNormal;
                cell.border = borderStyle;
                cell.alignment = { vertical: 'middle', horizontal: typeof cell.value === 'number' ? 'center' : 'left' };
                if (typeof cell.value === 'number' && cell.address.substring(0, 1) !== 'A') cell.numFmt = '#,##0.00';
            });
            curRow++;
        });

        // Auto-width adjustment
        worksheet.columns.forEach(column => {
            let maxLen = 0;
            column.eachCell({ includeEmpty: true }, (cell) => {
                const curLen = cell.value ? cell.value.toString().length : 10;
                if (curLen > maxLen) maxLen = curLen;
            });
            column.width = maxLen < 12 ? 12 : (maxLen > 30 ? 30 : maxLen + 2);
        });

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `BILAN_CONSOLIDE_${user?.centre?.name || 'CENTRE'}_${date}.xlsx`);
    };

    // --- EXPORT TO PDF ---
    const exportToPDF = () => {
        try {
            const doc = new jsPDF('l', 'mm', 'a4'); // Landscape for tables
            const title = `BILAN QUOTIDIEN CONSOLIDE - CENTRE: ${user?.centre?.name}`;
            const subTitle = `Date: ${date}`;

            // Header Decoration
            doc.setFillColor(6, 95, 70); // Cool Green (#065F46)
            doc.rect(0, 0, 297, 25, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(18);
            doc.setFont('helvetica', 'bold');
            doc.text(title, 14, 15);
            doc.setFontSize(10);
            doc.text(subTitle + ` | Généré le: ${new Date().toLocaleString()}`, 14, 21);

            doc.setTextColor(0, 0, 0);

            // Styling for all tables
            const tableStyles = {
                theme: 'grid',
                headStyles: { fillColor: [5, 150, 105], textColor: 255, fontStyle: 'bold', fontSize: 7, halign: 'center' },
                styles: { fontSize: 6, cellPadding: 1.5, minCellHeight: 6, valign: 'middle' },
                margin: { top: 30 },
                alternateRowStyles: { fillColor: [240, 253, 244] } // Light green tint
            };

            // 0. Données Statiques Table
            doc.setFontSize(11);
            doc.text("0. DONNÉES STATIQUES (INFRASTRUCTURES)", 14, 32);

            const staticHeaders = [['COMMUNE', 'POP. RACC.', 'ABONNÉS', 'REGARDS', 'AVALOIRS', 'FOSSES', 'F. SEPT.', 'DVO', 'CANAL. VIS.', 'CANAL. NON V.', 'LIN. (KM)']];
            const staticBody = data.map(item => {
                const s = item.statics || {};
                return [
                    item.commune_name,
                    s.population_raccordee || 0,
                    s.nombre_abonnes || 0,
                    s.nombre_regards || 0,
                    s.nombre_avaloirs || 0,
                    s.nombre_fosses || 0,
                    s.nombre_fosses_septiques || 0,
                    s.nombre_dvo || 0,
                    s.longueur_canalisations_visitable || 0,
                    s.longueur_canalisations_non_visitable || 0,
                    s.lineaire_gere_km || 0
                ];
            });

            autoTable(doc, {
                startY: 35,
                head: staticHeaders,
                body: staticBody,
                ...tableStyles
            });

            const nextY = doc.lastAutoTable.finalY + 15;

            // 1. Interventions Table
            doc.setFontSize(11);
            doc.text("1. RAPPORT DES INTERVENTIONS ET DE CURAGE", 14, nextY);

            const interventionsHeaders = [
                ['COMMUNE', 'RECL.', 'NAT.', 'ANC.', 'INST.', 'OBSTR.', 'DEB.', 'OB. TR.', 'DB. TR.', 'PREV.', 'CUR.', 'LIN. KM', 'CURE ML', '%', 'REG.', 'AVAL.', 'CAN. ML', 'COL. M3', 'EVAC. M3']
            ];

            const interventionsBody = data.map(item => {
                const d = item.daily_data?.interventions || {};
                return [
                    item.commune_name,
                    d.nb_reclamations_total || 0,
                    d.nature_reclamations || '-',
                    d.nb_reclamations_anciennes_reprises || 0,
                    d.nb_reclamations_en_instance || 0,
                    d.nb_obstructions || 0,
                    d.nb_debordements || 0,
                    d.nb_obstructions_traitees || 0,
                    d.nb_debordements_traitees || 0,
                    d.nb_interventions_preventives || 0,
                    d.nb_interventions_curatives || 0,
                    d.lineaire_gere_km || 0,
                    d.lineaire_reseau_cure_ml || 0,
                    `${d.taux_curage || 0}%`,
                    d.nb_regards_cures || 0,
                    d.nb_avaloirs_cures || 0,
                    d.caniveaux_cures_ml || 0,
                    d.volume_collecte_m3 || 0,
                    d.dechets_evacues_m3 || 0
                ];
            });

            autoTable(doc, {
                startY: nextY + 5,
                head: interventionsHeaders,
                body: interventionsBody,
                ...tableStyles
            });

            // 2. Travaux Table
            doc.addPage();
            doc.text("2. ETAT DES TRAVAUX DE RENOUVELLEMENT ET DE PRESTATIONS", 14, 20);

            const travauxHeaders = [['COMMUNE', 'CONDUITES (ML)', 'REGARDS (U)', 'BRANCH. (U)', 'NATURE PRESTATION', 'ORGANISME', 'MONTANT (DA)']];
            const travauxBody = data.map(item => {
                const d = item.daily_data?.travaux || {};
                let nature = d.nature_prestation;
                if (Array.isArray(nature)) nature = nature.join(', ');
                else if (typeof nature === 'object' && nature !== null) nature = JSON.stringify(nature);

                return [
                    item.commune_name,
                    d.pose_conduites_ml || 0,
                    d.regards_realises || 0,
                    d.branchements_realises || 0,
                    nature || '-',
                    d.organisme || '-',
                    d.montant ? parseFloat(d.montant).toLocaleString() : 0
                ];
            });

            autoTable(doc, {
                startY: 25,
                head: travauxHeaders,
                body: travauxBody,
                ...tableStyles
            });

            // 3. Frais Table
            const finalY = doc.lastAutoTable.finalY + 15;
            doc.text("3. ETAT DES DEPENSES ET FRAIS D'EXPLOITATION", 14, finalY);

            const fraisHeaders = [['COMMUNE', 'MATERIAUX', 'PDR', 'OUTILLAGES', 'PREST. EXT.', 'CARB.', 'EPI', 'LOC.', 'QUINC.']];
            const fraisBody = data.map(item => {
                const d = item.daily_data?.frais || {};
                return [
                    item.commune_name,
                    d.achats_materiels_materiaux || 0,
                    d.achats_pdr || 0,
                    d.achats_outillages || 0,
                    d.prestations_exterieures || 0,
                    d.carburants_lubrifiants || 0,
                    d.epi || 0,
                    d.location_sous_traitance || 0,
                    d.quincaillerie || 0
                ];
            });

            autoTable(doc, {
                startY: finalY + 5,
                head: fraisHeaders,
                body: fraisBody,
                ...tableStyles
            });


            doc.save(`Bilan_Consolide_Centre_${user?.centre?.name}_${date}.pdf`);
        } catch (error) {
            console.error("PDF Export Error:", error);
            alert("Erreur lors de la génération du PDF.");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="bg-white p-8 border-b border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                            <ArrowLeft className="w-6 h-6 text-ona-gray" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-black text-ona-black tracking-tight ona-title uppercase">
                                Vue <span className="text-ona-green">Consolidée</span>
                            </h1>
                            <p className="text-ona-gray font-bold text-sm">Centre {user?.centre?.name}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-green" />
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="pl-12 pr-6 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl font-bold text-ona-black outline-none focus:border-ona-green transition-all shadow-sm"
                            />
                        </div>
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-green" />
                            <input
                                type="text"
                                placeholder="Filtrer par commune..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-12 pr-6 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl font-bold text-ona-black outline-none focus:border-ona-green transition-all shadow-sm"
                            />
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={handleBulkSubmit}
                                disabled={submitting}
                                className={`flex items-center gap-2 ${submitting ? 'bg-slate-400' : 'bg-ona-green hover:bg-green-700'} text-white px-6 py-3 rounded-xl font-bold shadow-lg transition-all hover:scale-105 active:scale-95`}
                            >
                                <Send className="w-4 h-4" />
                                {submitting ? 'Envoi...' : 'Tout Envoyer'}
                            </button>
                            <button onClick={exportToExcel} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg transition-all hover:scale-105 active:scale-95">
                                <FileSpreadsheet className="w-4 h-4" />
                                Excel
                            </button>
                            <button onClick={exportToPDF} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg transition-all hover:scale-105 active:scale-95">
                                <FileText className="w-4 h-4" />
                                PDF
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="p-10 space-y-12 max-w-[1600px] mx-auto">
                {loading ? (
                    <div className="text-center py-20 font-black text-2xl text-ona-gray animate-pulse">Chargement des données consolidées...</div>
                ) : (
                    <>
                        {/* Table 0: Données Statiques */}
                        <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-xl overflow-hidden">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="bg-emerald-50 p-3 rounded-xl"><Table className="w-6 h-6 text-emerald-600" /></div>
                                <h2 className="text-xl font-black uppercase text-ona-black tracking-widest">Données Statiques (Infrastructures)</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-[10px] text-left border-collapse">
                                    <thead className="bg-slate-50 text-ona-gray uppercase font-black tracking-widest border-b-2 border-slate-200">
                                        <tr className="border-b border-slate-100">
                                            <th rowSpan="2" className="p-4 border-r border-slate-200 min-w-[150px] text-ona-black">Communes Gérées</th>
                                            <th rowSpan="2" className="p-2 border-r border-slate-200 text-center bg-emerald-50/30">Population Racc. (Hab)</th>
                                            <th rowSpan="2" className="p-2 border-r border-slate-200 text-center bg-emerald-50/30">Nbr Abonnés</th>
                                            <th rowSpan="2" className="p-2 border-r border-slate-200 text-center bg-emerald-50/30">Nbr Regards</th>
                                            <th rowSpan="2" className="p-2 border-r border-slate-200 text-center bg-emerald-50/30">Nbr Avaloirs</th>
                                            <th rowSpan="2" className="p-2 border-r border-slate-200 text-center bg-emerald-50/30">Nbr Fosses</th>
                                            <th rowSpan="2" className="p-2 border-r border-slate-200 text-center bg-emerald-50/30">Nbr Fosses Sept.</th>
                                            <th rowSpan="2" className="p-2 border-r border-slate-200 text-center bg-emerald-50/30">Nbr DVO</th>
                                            <th colSpan="2" className="p-2 border-r border-slate-200 text-center bg-emerald-50/30">Long. Canalisations (ml)</th>
                                            <th rowSpan="2" className="p-2 text-center bg-emerald-50/30">Linéaire Géré (km)</th>
                                        </tr>
                                        <tr className="bg-emerald-50/10">
                                            <th className="p-2 border-r border-slate-200 text-center">Visitable</th>
                                            <th className="p-2 border-r border-slate-200 text-center">Non Visitable</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredData.map((row) => {
                                            const s = row.statics || {};
                                            return (
                                                <tr key={row.commune_id} className="hover:bg-slate-50/50 transition-colors font-bold text-slate-700">
                                                    <td className="p-3 border-r border-slate-200 text-ona-black bg-slate-50/30 sticky left-0 z-10">
                                                        <div className="flex items-center gap-3">
                                                            {row.is_signed ? (
                                                                <CheckCircle2 className="w-5 h-5 text-ona-green shadow-sm" title="Soumis et signé" />
                                                            ) : (
                                                                row.daily_data && (
                                                                    <button
                                                                        onClick={() => handleSingleSubmit(row)}
                                                                        className="p-1.5 bg-ona-green/10 text-ona-green hover:bg-ona-green hover:text-white rounded-lg transition-all"
                                                                        title="Signer et envoyer"
                                                                        disabled={submitting}
                                                                    >
                                                                        <Send className="w-4 h-4" />
                                                                    </button>
                                                                )
                                                            )}
                                                            <span className="truncate">{row.commune_name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{s.population_raccordee || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{s.nombre_abonnes || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{s.nombre_regards || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{s.nombre_avaloirs || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{s.nombre_fosses || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{s.nombre_fosses_septiques || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{s.nombre_dvo || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{s.longueur_canalisations_visitable || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{s.longueur_canalisations_non_visitable || 0}</td>
                                                    <td className="p-2 text-center">{s.lineaire_gere_km || 0}</td>
                                                </tr>
                                            );
                                        })}
                                        {/* Total row for statics could be added later if needed */}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* Table 1: Interventions */}
                        <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-xl overflow-hidden">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="bg-blue-50 p-3 rounded-xl"><Table className="w-6 h-6 text-blue-600" /></div>
                                <h2 className="text-xl font-black uppercase text-ona-black tracking-widest">Gestion des Interventions</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-[10px] text-left border-collapse">
                                    <thead className="bg-slate-50 text-ona-gray uppercase font-black tracking-widest border-b-2 border-slate-200">
                                        <tr className="border-b border-slate-100">
                                            <th rowSpan="2" className="p-4 border-r border-slate-200 min-w-[200px] text-ona-black">Communes</th>
                                            <th colSpan="4" className="p-2 border-r border-slate-200 text-center bg-blue-50/50">Réclamations</th>
                                            <th colSpan="4" className="p-2 border-r border-slate-200 text-center bg-orange-50/50">Incidents Survenus</th>
                                            <th colSpan="2" className="p-2 border-r border-slate-200 text-center bg-green-50/50">Interventions</th>
                                            <th colSpan="8" className="p-2 text-center bg-amber-50/50 rounded-tr-xl">Indicateurs d'Exploitation & Curage</th>
                                        </tr>
                                        <tr className="bg-slate-50/80">
                                            {/* Réclamations detail */}
                                            <th className="p-2 border-r border-slate-200">Total</th>
                                            <th className="p-2 border-r border-slate-200">Nature</th>
                                            <th className="p-2 border-r border-slate-200">Traités</th>
                                            <th className="p-2 border-r border-slate-200">Non Traités</th>

                                            {/* Incidents detail */}
                                            <th className="p-2 border-r border-slate-200">Obstructions</th>
                                            <th className="p-2 border-r border-slate-200">Débordements</th>
                                            <th className="p-2 border-r border-slate-200">Obst. Trait</th>
                                            <th className="p-2 border-r border-slate-200">Déb. Trait</th>

                                            {/* Interventions detail */}
                                            <th className="p-2 border-r border-slate-200">Prév.</th>
                                            <th className="p-2 border-r border-slate-200">Cur.</th>

                                            {/* Indicateurs detail */}
                                            <th className="p-2 border-r border-slate-200">Géré (km)</th>
                                            <th className="p-2 border-r border-slate-200">Curé (ml)</th>
                                            <th className="p-2 border-r border-slate-200">Taux (%)</th>
                                            <th className="p-2 border-r border-slate-200">Regards</th>
                                            <th className="p-2 border-r border-slate-200">Avaloirs</th>
                                            <th className="p-2 border-r border-slate-200">Caniv. (ml)</th>
                                            <th className="p-2 border-r border-slate-200">Volume (m3)</th>
                                            <th className="p-2">Déchets (m3)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredData.map((row) => {
                                            const d = row.daily_data?.interventions || {};
                                            return (
                                                <tr key={row.commune_id} className="hover:bg-slate-50/50 transition-colors font-bold text-slate-700">
                                                    <td className="p-3 border-r border-slate-200 text-ona-black bg-slate-50/30 sticky left-0 z-10">
                                                        <div className="flex items-center gap-3">
                                                            {row.is_signed ? (
                                                                <CheckCircle2 className="w-5 h-5 text-ona-green shadow-sm" title="Soumis et signé" />
                                                            ) : (
                                                                row.daily_data && (
                                                                    <button
                                                                        onClick={() => handleSingleSubmit(row)}
                                                                        className="p-1.5 bg-ona-green/10 text-ona-green hover:bg-ona-green hover:text-white rounded-lg transition-all"
                                                                        title="Signer et envoyer"
                                                                        disabled={submitting}
                                                                    >
                                                                        <Send className="w-4 h-4" />
                                                                    </button>
                                                                )
                                                            )}
                                                            <span className="truncate">{row.commune_name}</span>
                                                        </div>
                                                    </td>

                                                    {/* Réclamations values */}
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.nb_reclamations_total || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center text-[8px]">{d.nature_reclamations || '-'}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center text-green-600">{d.nb_reclamations_traitees || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center text-red-600">{d.nb_reclamations_non_traitees || 0}</td>

                                                    {/* Incidents values */}
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.nb_obstructions || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.nb_debordements || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.nb_obstructions_traitees || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.nb_debordements_traitees || 0}</td>

                                                    {/* Interventions values */}
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.nb_interventions_preventives || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.nb_interventions_curatives || 0}</td>

                                                    {/* Indicateurs values */}
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.lineaire_gere_km || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.lineaire_reseau_cure_ml || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center text-ona-green">{d.taux_curage ? `${d.taux_curage}%` : '0%'}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.nb_regards_cures || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.nb_avaloirs_cures || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.caniveaux_cures_ml || 0}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.volume_collecte_m3 || 0}</td>
                                                    <td className="p-2 text-center text-amber-600">{d.dechets_evacues_m3 || 0}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* Table 2: Travaux */}
                        <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-xl overflow-hidden">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="bg-orange-50 p-3 rounded-xl"><Table className="w-6 h-6 text-orange-600" /></div>
                                <h2 className="text-xl font-black uppercase text-ona-black tracking-widest">Travaux</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-xs text-left border-collapse">
                                    <thead className="bg-slate-50 text-ona-gray uppercase font-black tracking-widest border-b-2 border-slate-200">
                                        <tr className="border-b border-slate-100">
                                            <th rowSpan="2" className="p-4 border-r border-slate-200 min-w-[200px] text-ona-black">Communes</th>
                                            <th colSpan="3" className="p-2 border-r border-slate-200 text-center bg-orange-50/50">Travaux de renouvellement et de réhabilitation</th>
                                            <th colSpan="3" className="p-2 text-center bg-blue-50/50 rounded-tr-xl">Travaux de prestations</th>
                                        </tr>
                                        <tr className="bg-slate-50/80">
                                            {/* Renouvellement detail */}
                                            <th className="p-2 border-r border-slate-200">Pose de Conduites (ml)</th>
                                            <th className="p-2 border-r border-slate-200">Regards réalisés (u)</th>
                                            <th className="p-2 border-r border-slate-200">Branchements réalisés (u)</th>

                                            {/* Prestations detail */}
                                            <th className="p-2 border-r border-slate-200">Nature de la prestation</th>
                                            <th className="p-2 border-r border-slate-200">Organisme</th>
                                            <th className="p-2">Montant (DA)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {data.map((row) => {
                                            const d = row.daily_data?.travaux || {};
                                            // Handle nature_prestation which might be JSON/Array
                                            let nature = d.nature_prestation;
                                            if (Array.isArray(nature)) nature = nature.join(', ');
                                            else if (typeof nature === 'object' && nature !== null) nature = JSON.stringify(nature);

                                            return (
                                                <tr key={row.commune_id} className="hover:bg-slate-50/50 transition-colors font-bold text-slate-700">
                                                    <td className="p-4 border-r border-slate-200 text-ona-black bg-slate-50/30 sticky left-0 z-10">
                                                        <div className="flex items-center gap-3">
                                                            {row.is_signed ? (
                                                                <CheckCircle2 className="w-5 h-5 text-ona-green shadow-sm" title="Soumis et signé" />
                                                            ) : (
                                                                row.daily_data && (
                                                                    <button
                                                                        onClick={() => handleSingleSubmit(row)}
                                                                        className="p-1.5 bg-ona-green/10 text-ona-green hover:bg-ona-green hover:text-white rounded-lg transition-all"
                                                                        title="Signer et envoyer"
                                                                        disabled={submitting}
                                                                    >
                                                                        <Send className="w-4 h-4" />
                                                                    </button>
                                                                )
                                                            )}
                                                            <span className="truncate">{row.commune_name}</span>
                                                        </div>
                                                    </td>

                                                    {/* Renouvellement values */}
                                                    <td className="p-3 border-r border-slate-100 text-center">{d.pose_conduites_ml || 0}</td>
                                                    <td className="p-3 border-r border-slate-100 text-center">{d.regards_realises || 0}</td>
                                                    <td className="p-3 border-r border-slate-100 text-center">{d.branchements_realises || 0}</td>

                                                    {/* Prestations values */}
                                                    <td className="p-3 border-r border-slate-100 text-center text-[10px]">{nature || '-'}</td>
                                                    <td className="p-3 border-r border-slate-100 text-center">{d.organisme || '-'}</td>
                                                    <td className="p-3 text-center text-blue-600">{d.montant ? parseFloat(d.montant).toLocaleString() : '0'}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* Table 3: Frais */}
                        <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-xl overflow-hidden">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="bg-green-50 p-3 rounded-xl"><Table className="w-6 h-6 text-green-600" /></div>
                                <h2 className="text-xl font-black uppercase text-ona-black tracking-widest">Dépenses & Frais d'exploitation</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-[10px] text-left border-collapse">
                                    <thead className="bg-slate-50 text-ona-gray uppercase font-black tracking-widest border-b-2 border-slate-200">
                                        <tr className="border-b border-slate-100">
                                            <th rowSpan="2" className="p-4 border-r border-slate-200 min-w-[200px] text-ona-black">Communes</th>
                                            <th colSpan="4" className="p-2 border-r border-slate-200 text-center bg-blue-50/50">2 : Frais de maintenance matériaux et matériel en DA</th>
                                            <th colSpan="4" className="p-2 text-center bg-green-50/50 rounded-tr-xl">3 : Autres frais d'exploitation en DA (TTC)</th>
                                        </tr>
                                        <tr className="bg-slate-50/80">
                                            {/* Maintenance detail */}
                                            <th className="p-2 border-r border-slate-200">Achats matériels et matériaux</th>
                                            <th className="p-2 border-r border-slate-200">Achat PDR et petits Equipements</th>
                                            <th className="p-2 border-r border-slate-200">Achat Matériels et outillages</th>
                                            <th className="p-2 border-r border-slate-200">Prestations et réparations à l'exterieur</th>

                                            {/* Autres frais detail */}
                                            <th className="p-2 border-r border-slate-200">Carburants et lubrifiants</th>
                                            <th className="p-2 border-r border-slate-200">EPI</th>
                                            <th className="p-2 border-r border-slate-200">Location et Travaux Sous traités</th>
                                            <th className="p-2">Quincaillerie, robinetterie outillages, ...</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {data.map((row) => {
                                            const d = row.daily_data?.frais || {};
                                            return (
                                                <tr key={row.commune_id} className="hover:bg-slate-50/50 transition-colors font-bold text-slate-700">
                                                    <td className="p-3 border-r border-slate-200 text-ona-black bg-slate-50/30 sticky left-0 z-10">
                                                        <div className="flex items-center gap-3">
                                                            {row.is_signed ? (
                                                                <CheckCircle2 className="w-5 h-5 text-ona-green shadow-sm" title="Soumis et signé" />
                                                            ) : (
                                                                row.daily_data && (
                                                                    <button
                                                                        onClick={() => handleSingleSubmit(row)}
                                                                        className="p-1.5 bg-ona-green/10 text-ona-green hover:bg-ona-green hover:text-white rounded-lg transition-all"
                                                                        title="Signer et envoyer"
                                                                        disabled={submitting}
                                                                    >
                                                                        <Send className="w-4 h-4" />
                                                                    </button>
                                                                )
                                                            )}
                                                            <span className="truncate">{row.commune_name}</span>
                                                        </div>
                                                    </td>

                                                    {/* Maintenance values */}
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.achats_materiels_materiaux ? parseFloat(d.achats_materiels_materiaux).toLocaleString() : '0'}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.achats_pdr ? parseFloat(d.achats_pdr).toLocaleString() : '0'}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.achats_outillages ? parseFloat(d.achats_outillages).toLocaleString() : '0'}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.prestations_exterieures ? parseFloat(d.prestations_exterieures).toLocaleString() : '0'}</td>

                                                    {/* Autres frais values */}
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.carburants_lubrifiants ? parseFloat(d.carburants_lubrifiants).toLocaleString() : '0'}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.epi ? parseFloat(d.epi).toLocaleString() : '0'}</td>
                                                    <td className="p-2 border-r border-slate-100 text-center">{d.location_sous_traitance ? parseFloat(d.location_sous_traitance).toLocaleString() : '0'}</td>
                                                    <td className="p-2 text-center text-ona-green">{d.quincaillerie ? parseFloat(d.quincaillerie).toLocaleString() : '0'}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </>
                )}
            </main>
        </div>
    );
};

export default DailyConsolidatedPage;
