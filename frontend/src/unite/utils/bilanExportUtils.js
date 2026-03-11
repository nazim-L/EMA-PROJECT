import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

/**
 * Professional Export Utilities for Bilan Explorer (Premium Upgrade)
 */

// Helper to format keys for display
const formatKey = (key) => key.replace(/_/g, ' ').toUpperCase();

/**
 * Export Bilan Data to Excel (Corporate Report Style using ExcelJS)
 */
export const exportBilanToExcel = async (bilanData, period) => {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'EMA Unit Reporting';
    workbook.lastModifiedBy = 'ONA System';
    workbook.created = new Date();

    const categories = [
        { key: 'collecte', label: 'Collecte', color: '3b82f6' }, // Blue
        { key: 'points_noirs', label: 'Points Noirs', color: 'f43f5e' }, // Rose
        { key: 'gestion_sr', label: 'Gestion SR', color: 'f59e0b' }, // Amber
        { key: 'diagnostic_sr', label: 'Diagnostic SR', color: '8b5cf6' }, // Violet
        { key: 'maintenance', label: 'Maintenance', color: '64748b' }, // Slate
        { key: 'couts', label: 'Coûts & Ratios', color: '10b981' } // Emerald
    ];

    // --- 0. TABLE OF CONTENTS / SUMMARY SHEET ---
    const summarySheet = workbook.addWorksheet('SOMMAIRE', {
        views: [{ showGridLines: false }]
    });

    summarySheet.columns = [{ width: 5 }, { width: 30 }, { width: 50 }];

    summarySheet.mergeCells('B2', 'C2');
    const headCell = summarySheet.getCell('B2');
    headCell.value = 'EMA - RÉSURMÉ DU RAPPORT OPÉRATIONNEL';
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

    // --- 1. DATA SHEETS ---
    for (const { key, label, color } of categories) {
        const subCategories = bilanData[key] || {};
        if (Object.keys(subCategories).length === 0) continue;

        const sheet = workbook.addWorksheet(label.substring(0, 31), {
            views: [{ state: 'frozen', ySplit: 2 }]
        });

        // 1. Header Styling (Title of the Sheet)
        sheet.mergeCells('A1', 'H1');
        const titleCell = sheet.getCell('A1');
        titleCell.value = `OFFICE NATIONAL DE L'ASSAINISSEMENT - BILAN ${label.toUpperCase()} - ${period.month}/${period.year}`;
        titleCell.font = { name: 'Arial Black', size: 14, color: { argb: 'FFFFFFFF' } };
        titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } }; // Slate 900
        titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
        sheet.getRow(1).height = 40;

        let currentRow = 2;

        Object.entries(subCategories).forEach(([subKey, rows]) => {
            if (Array.isArray(rows) && rows.length > 0) {
                // Spacer + Sub-category Header
                currentRow++;
                sheet.mergeCells(`A${currentRow}`, `H${currentRow}`);
                const subHeaderCell = sheet.getCell(`A${currentRow}`);
                subHeaderCell.value = formatKey(subKey);
                subHeaderCell.font = { bold: true, size: 12, color: { argb: `FF${color}` } };
                subHeaderCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
                sheet.getRow(currentRow).height = 25;

                currentRow++;

                const headers = Object.keys(rows[0]).filter(k =>
                    !['id', 'unite_id', 'created_at', 'updated_at', 'status', 'centre_id', 'commune_id', 'source_id', 'source_table', 'source_level', 'centre', 'commune', 'statique'].includes(k)
                );

                // Add "Centre" and "Commune" explicitly if they exist in the model
                const finalHeaders = [];
                if (rows[0].centre) finalHeaders.push('CENTRE');
                if (rows[0].commune) finalHeaders.push('COMMUNE');
                if (rows[0].statique) finalHeaders.push('STATION');
                finalHeaders.push(...headers.map(formatKey));

                const headerRow = sheet.getRow(currentRow);
                headerRow.values = finalHeaders;
                headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
                headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF334155' } }; // Slate 700
                headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
                headerRow.height = 20;

                // Add Borders to Header
                headerRow.eachCell(cell => {
                    cell.border = {
                        top: { style: 'medium' },
                        left: { style: 'thin' },
                        bottom: { style: 'medium' },
                        right: { style: 'thin' }
                    };
                });

                currentRow++;

                // Data Rows
                rows.forEach((row, index) => {
                    const dataRowValues = [];
                    if (row.centre) dataRowValues.push(row.centre.name);
                    if (row.commune) dataRowValues.push(row.commune.name);
                    if (row.statique) dataRowValues.push(row.statique.nom_sr);

                    headers.forEach(h => {
                        dataRowValues.push(row[h] ?? '-');
                    });

                    const excelRow = sheet.getRow(currentRow);
                    excelRow.values = dataRowValues;

                    // Zebra Striping + Borders
                    const isEven = index % 2 === 0;
                    excelRow.eachCell((cell, colNumber) => {
                        cell.border = {
                            top: { style: 'thin' },
                            left: { style: 'thin' },
                            bottom: { style: 'thin' },
                            right: { style: 'thin' }
                        };

                        if (!isEven) {
                            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } }; // Slate 100
                        }

                        // Right align numbers, left align text
                        const val = cell.value;
                        cell.alignment = {
                            vertical: 'middle',
                            horizontal: typeof val === 'number' ? 'right' : 'left'
                        };
                    });

                    currentRow++;
                });

                // Auto-fit Columns (Simulated)
                sheet.columns.forEach(column => {
                    column.width = 25;
                });
            }
        });
    }

    // Write to Buffer and save
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `RAPPORT_EMA_PRO_${period.month}_${period.year}.xlsx`);
};

/**
 * Export Bilan Data to PDF (Comprehensive Professional Report)
 */
export const exportBilanToPDF = (bilanData, period, logoBase64 = null) => {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // --- TITLE PAGE ---
    doc.setFillColor(15, 23, 42); // Slate 900
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    // Decorative lines
    doc.setDrawColor(16, 185, 129); // Emerald 500
    doc.setLineWidth(1);
    doc.line(20, 40, pageWidth - 20, 40);
    doc.line(20, pageHeight - 40, pageWidth - 20, pageHeight - 40);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(30);
    doc.setFont('helvetica', 'bold');
    doc.text('EMA - UNITÉ DE GESTION', pageWidth / 2, 70, { align: 'center' });

    doc.setFontSize(22);
    doc.text('BILAN OPÉRATIONNEL COMPLET', pageWidth / 2, 85, { align: 'center' });

    doc.setFontSize(16);
    doc.setTextColor(148, 163, 184); // Slate 400
    doc.text(`PÉRIODE : ${period.month}/${period.year}`, pageWidth / 2, 100, { align: 'center' });

    doc.setFontSize(10);
    doc.text('OFFICE NATIONAL DE L\'ASSAINISSEMENT', pageWidth / 2, pageHeight - 55, { align: 'center' });
    doc.text(`Document généré le ${new Date().toLocaleDateString()}`, pageWidth / 2, pageHeight - 50, { align: 'center' });

    // --- DATA CATEGORIES ---
    const categories = [
        { key: 'collecte', label: '1. COLLECTE ET ASSAINISSEMENT' },
        { key: 'points_noirs', label: '2. POINTS NOIRS ET INCIDENTS' },
        { key: 'gestion_sr', label: '3. GESTION DES STATIONS DE REPRISE' },
        { key: 'diagnostic_sr', label: '4. DIAGNOSTIC ET ARRÊTS SR' },
        { key: 'maintenance', label: '5. MAINTENANCE ET INTERVENTIONS' },
        { key: 'couts', label: '6. COÛTS ET RATIOS D\'EXPLOITATION' }
    ];

    categories.forEach(({ key, label }) => {
        doc.addPage();
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text(label, 15, 20);

        let currentY = 30;
        const subCategories = bilanData[key] || {};

        Object.entries(subCategories).forEach(([subKey, rows]) => {
            if (Array.isArray(rows) && rows.length > 0) {
                doc.setFontSize(12);
                doc.setTextColor(71, 85, 105);
                doc.text(formatKey(subKey), 15, currentY);
                currentY += 5;

                const headers = Object.keys(rows[0]).filter(k =>
                    !['id', 'unite_id', 'created_at', 'updated_at', 'status', 'centre_id', 'commune_id', 'source_id', 'source_table', 'source_level'].includes(k)
                );
                const body = rows.map(r => headers.map(h => r[h] ?? '-'));

                doc.autoTable({
                    head: [headers.map(formatKey)],
                    body: body,
                    startY: currentY,
                    theme: 'striped',
                    styles: { fontSize: 6.5, cellPadding: 1.5, overflow: 'linebreak' },
                    headStyles: { fillColor: [30, 41, 59], textColor: 255, fontStyle: 'bold' },
                    alternateRowStyles: { fillColor: [248, 250, 252] },
                    margin: { left: 15, right: 15 },
                    didDrawPage: (data) => {
                        // Footer for each data page
                        doc.setFontSize(8);
                        doc.setTextColor(148, 163, 184);
                        doc.text(`Rapport EMA - ${period.month}/${period.year} | Page ${doc.internal.getNumberOfPages()}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
                    }
                });

                currentY = doc.lastAutoTable.finalY + 15;
            }
        });
    });

    const filename = `Rapport_EMA_Complet_${period.month}_${period.year}.pdf`;
    doc.save(filename);
};
