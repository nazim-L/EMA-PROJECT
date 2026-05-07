import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Professional Export Utilities for Bilan Explorer (Premium Upgrade)
 */

/**
 * Professional Export Utilities for Zone Bilan Explorer (Hierarchical Support)
 */

// Helper to format keys for display
const formatKey = (key) => key.replace(/_/g, ' ').toUpperCase();

/**
 * Export Bilan Data to Excel (Zone Hierarchical Report)
 */
export const exportBilanToExcel = async (bilanData, period) => {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'EMA Zone Reporting';
    workbook.lastModifiedBy = 'ONA Zone System';
    workbook.created = new Date();

    const categories = [
        { key: 'collecte', label: 'Collecte Daily', color: '3b82f6' },
        { key: 'collecte_statique', label: 'Collecte Statique', color: '1d4ed8' },
        { key: 'collecte_travaux', label: 'Travaux & Prest.', color: '0369a1' },
        { key: 'points_noirs', label: 'Points Noirs', color: 'f43f5e' },
        { key: 'gestion_sr', label: 'Gestion SR', color: 'f59e0b' },
        { key: 'diagnostic_sr', label: 'Diagnostic SR', color: '8b5cf6' },
        { key: 'maintenance', label: 'Maintenance', color: '64748b' },
        { key: 'couts', label: 'Coûts & Ratios', color: '10b981' }
    ];

    // --- 0. TABLE OF CONTENTS ---
    const summarySheet = workbook.addWorksheet('SOMMAIRE', { views: [{ showGridLines: false }] });
    summarySheet.columns = [{ width: 5 }, { width: 35 }, { width: 50 }];

    summarySheet.mergeCells('B2', 'C2');
    const headCell = summarySheet.getCell('B2');
    headCell.value = 'OFFICE NATIONAL DE L\'ASSAINISSEMENT - RAPPORT ZONE';
    headCell.font = { name: 'Arial Black', size: 16, color: { argb: 'FF1E293B' } };
    headCell.alignment = { horizontal: 'center' };

    summarySheet.getCell('B4').value = 'Période:';
    summarySheet.getCell('C4').value = `${period.month}/${period.year}`;
    summarySheet.getCell('B5').value = 'Généré le:';
    summarySheet.getCell('C5').value = new Date().toLocaleString();

    summarySheet.getCell('B7').value = 'SECTIONS DU RAPPORT';
    summarySheet.getCell('B7').font = { bold: true, size: 12 };

    categories.forEach(({ label }, idx) => {
        const rowNum = 8 + idx;
        summarySheet.getCell(`B${rowNum}`).value = `Section ${idx + 1}`;
        summarySheet.getCell(`C${rowNum}`).value = label;
        summarySheet.getCell(`C${rowNum}`).font = { color: { argb: 'FF3B82F6' }, underline: true };
    });

    // --- 1. DATA SHEETS (Traversing Unité -> Centre -> Row) ---
    for (const { key, label, color } of categories) {
        const uniteData = bilanData[key] || {};
        if (Object.keys(uniteData).length === 0) continue;

        const sheet = workbook.addWorksheet(label.substring(0, 31), {
            views: [{ state: 'frozen', ySplit: 2 }]
        });

        // Sheet Header
        sheet.mergeCells('A1', 'J1');
        const titleCell = sheet.getCell('A1');
        titleCell.value = `ONA - BILAN ZONE : ${label.toUpperCase()} - ${period.month}/${period.year}`;
        titleCell.font = { name: 'Arial Black', size: 14, color: { argb: 'FFFFFFFF' } };
        titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
        titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
        sheet.getRow(1).height = 35;

        // Collect all unique data keys to build headers
        let allKeys = new Set();
        Object.values(uniteData).forEach(centres => {
            Object.values(centres).forEach(rows => {
                Object.values(rows).forEach(row => {
                    Object.keys(row).forEach(k => {
                        if (!['id', 'unite_id', 'unite_name', 'centre_id', 'centre_name', 'commune_id', 'commune_name', 'status', 'created_at', 'updated_at', 'period', 'source_id', 'source_table', 'source_level', 'signature_token', 'validated_at', 'validated_by', 'statique', 'commune', 'centre', 'month', 'year'].includes(k)) {
                            allKeys.add(k);
                        }
                    });
                });
            });
        });

        const headers = Array.from(allKeys);
        const finalHeaders = ['UNITÉ', 'CENTRE', ...headers.map(formatKey)];
        
        const headerRow = sheet.getRow(2);
        headerRow.values = finalHeaders;
        headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${color}` } };
        headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
        headerRow.height = 25;

        let currentRow = 3;

        // Fill Data
        Object.entries(uniteData).forEach(([uniteName, centres]) => {
            Object.entries(centres).forEach(([centreName, rows]) => {
                // Determine if rows is a plain object (mapped by subKey) or an array
                const dataItems = Array.isArray(rows) ? rows : Object.values(rows);
                
                dataItems.forEach((item, idx) => {
                    const rowValues = [uniteName, centreName];
                    headers.forEach(h => rowValues.push(item[h] ?? '-'));

                    const excelRow = sheet.getRow(currentRow);
                    excelRow.values = rowValues;

                    // Borders & Special Alignment
                    excelRow.eachCell((cell, colNum) => {
                        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
                        cell.alignment = {
                            vertical: 'middle',
                            horizontal: typeof cell.value === 'number' ? 'right' : 'left'
                        };
                        // Styling for Unité/Centre to stand out
                        if (colNum <= 2) {
                            cell.font = { bold: true, color: { argb: 'FF1E293B' } };
                            if (idx > 0) cell.font = { color: { argb: 'FF94A3B8' } }; // Fade repeated unit/centre
                        }
                    });

                    currentRow++;
                });
            });
        });

        // Columns Auto-width
        sheet.columns.forEach(column => { column.width = 22; });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `ZONE_BILAN_EMA_${period.month}_${period.year}.xlsx`);
};

/**
 * Export Bilan Data to PDF (Zone Hierarchical Report)
 * Hardened for robustness and hierarchical dense data.
 */
export const exportBilanToPDF = (bilanData, period) => {
    try {
        const doc = new jsPDF('l', 'mm', 'a4'); // Landscape is essential for dense data
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        // --- TITLE PAGE ---
        doc.setFillColor(15, 23, 42);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(28);
        doc.setFont('helvetica', 'bold');
        doc.text('OFFICE NATIONAL DE L\'ASSAINISSEMENT', pageWidth / 2, 80, { align: 'center' });
        doc.setFontSize(20);
        doc.text('RAPPORT DE BILAN ZONE - CONSOLIDATION MENSUELLE', pageWidth / 2, 95, { align: 'center' });
        doc.setTextColor(148, 163, 184);
        doc.text(`PÉRIODE : ${period.month}/${period.year}`, pageWidth / 2, 110, { align: 'center' });
        doc.setFontSize(10);
        doc.text(`Généré le ${new Date().toLocaleString()}`, pageWidth / 2, pageHeight - 20, { align: 'center' });

        const categories = [
            { key: 'collecte', label: '1. RÉSEAU ET COLLECTE (DAILY)' },
            { key: 'collecte_statique', label: '2. RÉSEAU ET COLLECTE (STATIQUE)' },
            { key: 'collecte_travaux', label: '3. TRAVAUX ET PRESTATIONS' },
            { key: 'points_noirs', label: '4. POINTS NOIRS' },
            { key: 'gestion_sr', label: '5. GESTION STATIONS DE REPRISE' },
            { key: 'diagnostic_sr', label: '6. DIAGNOSTIC SR' },
            { key: 'maintenance', label: '7. MAINTENANCE' },
            { key: 'couts', label: '8. COÛTS ET RATIOS' }
        ];

        categories.forEach(({ key, label }) => {
            const uniteData = bilanData[key] || {};
            if (Object.keys(uniteData).length === 0) return;

            doc.addPage();
            doc.setTextColor(30, 41, 59);
            doc.setFontSize(16);
            doc.setFont('helvetica', 'bold');
            doc.text(label, 15, 15);

            let currentY = 22;

            Object.entries(uniteData).forEach(([uniteName, centres]) => {
                // Section Header: Unité
                if (currentY > pageHeight - 40) { doc.addPage(); currentY = 20; }
                
                doc.setFillColor(241, 245, 249);
                doc.rect(15, currentY, pageWidth - 30, 8, 'F');
                doc.setFontSize(11);
                doc.setTextColor(51, 65, 85);
                doc.text(`UNITÉ : ${uniteName.toString().toUpperCase()}`, 18, currentY + 6);
                currentY += 12;

                Object.entries(centres).forEach(([centreName, rows]) => {
                    const dataItems = Array.isArray(rows) ? rows : Object.values(rows);
                    if (dataItems.length === 0) return;

                    // Compute Headers Dynamically (Robust detection)
                    let headerSet = new Set();
                    dataItems.forEach(item => {
                        Object.keys(item).forEach(k => {
                            if (!['id', 'unite_id', 'unite_name', 'centre_id', 'centre_name', 'status', 'created_at', 'updated_at', 'period', 'source_id', 'source_table', 'source_level', 'signature_token', 'validated_at', 'validated_by', 'statique', 'commune', 'centre'].includes(k)) {
                                headerSet.add(k);
                            }
                        });
                    });
                    const headers = Array.from(headerSet);
                    if (headers.length === 0) return;

                    const tableBody = dataItems.map(item => headers.map(h => {
                        const val = item[h];
                        if (val === null || val === undefined) return '-';
                        return (typeof val === 'number') ? val.toLocaleString('fr-DZ') : val.toString();
                    }));

                    autoTable(doc, {
                        head: [headers.map(formatKey)],
                        body: tableBody,
                        startY: currentY,
                        theme: 'striped',
                        styles: { fontSize: 7, cellPadding: 2, overflow: 'linebreak' },
                        headStyles: { fillColor: [51, 65, 85], textColor: 255 },
                        margin: { left: 15, right: 15 },
                        didDrawPage: (data) => {
                            // Sub-header for Centre on each page the table spans
                            doc.setFontSize(8);
                            doc.setTextColor(100, 116, 139);
                            doc.text(`Centre: ${centreName} (${uniteName})`, 15, 10);
                        }
                    });

                    currentY = (doc.lastAutoTable?.finalY || currentY) + 10;
                });
            });
        });

        doc.save(`RAPPORT_ZONE_${period.month}_${period.year}.pdf`);
    } catch (err) {
        console.error("PDF Export Error Details:", err);
        throw err; // Re-throw for the frontend catch block to show alert
    }
};
