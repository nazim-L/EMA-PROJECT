import jsPDF from 'jspdf';
import 'jspdf-autotable';

/**
 * Service to generate professional PDF Reports for Niveau Unité
 */
export const generateUnitePDF = (data) => {
    const { reportMetadata, formattedKpis, tableData } = data;
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();

    // --- COLOR PALETTE ---
    const colors = {
        primary: [16, 185, 129], // Emerald 500
        secondary: [59, 130, 246], // Blue 500
        dark: [30, 41, 59],      // Slate 800
        light: [248, 250, 252],  // Slate 50
        border: [226, 232, 240]  // Slate 200
    };

    // --- HEADER SECTION ---
    doc.setFillColor(...colors.dark);
    doc.rect(0, 0, pageWidth, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('EMA - Rapport de Performance', 15, 18);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`${reportMetadata.generatedAt} | ${reportMetadata.unite}`, 15, 25);

    // Badge Période
    doc.setFillColor(...colors.primary);
    doc.roundedRect(pageWidth - 65, 12, 50, 10, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text(reportMetadata.period, pageWidth - 40, 18.5, { align: 'center' });

    // --- KPI SECTION ---
    doc.setTextColor(...colors.dark);
    doc.setFontSize(14);
    doc.text('Synthèse des Indicateurs Clés (KPIs)', 15, 55);

    let kpiY = 65;
    const kpiWidth = (pageWidth - 40) / 4;

    formattedKpis.forEach((kpi, index) => {
        const x = 15 + (index * (kpiWidth + 3.3));

        // Card Style
        doc.setDrawColor(...colors.border);
        doc.setFillColor(...colors.light);
        doc.roundedRect(x, kpiY, kpiWidth, 25, 2, 2, 'FD');

        // Title
        doc.setFontSize(7);
        doc.setTextColor(100, 116, 139); // Slate 500
        doc.text(kpi.label.toUpperCase(), x + 5, kpiY + 7);

        // Value
        doc.setFontSize(12);
        doc.setTextColor(...colors.dark);
        doc.text(`${kpi.value}`, x + 5, kpiY + 16);

        // Trend
        if (kpi.trend !== null) {
            const isPositive = kpi.trend > 0;
            doc.setFontSize(7);
            const tc = isPositive ? [22, 163, 74] : [220, 38, 38];
            doc.setTextColor(tc[0], tc[1], tc[2]);
            const symbol = isPositive ? '▲' : kpi.trend < 0 ? '▼' : '▬';
            doc.text(`${symbol} ${Math.abs(kpi.trend)}%`, x + 5, kpiY + 22);
        }
    });

    // --- TABLES SECTION ---
    let currentY = 105;

    const addModuleTable = (title, headers, rows, color) => {
        if (rows.length === 0) return;

        if (currentY > 240) {
            doc.addPage();
            currentY = 20;
        }

        doc.setFontSize(12);
        doc.setTextColor(...colors.dark);
        doc.text(title, 15, currentY);

        doc.autoTable({
            head: [headers],
            body: rows,
            startY: currentY + 5,
            styles: { fontSize: 8, cellPadding: 3 },
            headStyles: { fillColor: color || colors.dark, textColor: 255 },
            alternateRowStyles: { fillColor: [249, 250, 251] },
            margin: { left: 15, right: 15 },
            didDrawPage: (data) => {
                currentY = data.cursor.y + 15;
            }
        });

        currentY = doc.lastAutoTable.finalY + 15;
    };

    addModuleTable('1. Détail de la Collecte Statique', tableData.collecte.headers, tableData.collecte.rows, colors.primary);
    addModuleTable('2. Suivi des Coûts d\'Exploitation', tableData.couts.headers, tableData.couts.rows, colors.secondary);
    addModuleTable('3. Incidents & Points Noirs', tableData.pointsNoirs.headers, tableData.pointsNoirs.rows, [185, 28, 28]); // Red
    addModuleTable('4. État des Stations de Reprise (SR)', tableData.sr.headers, tableData.sr.rows, [217, 119, 6]); // Amber

    // --- FOOTER ---
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184); // Slate 400
        doc.text(`Page ${i} sur ${totalPages} | EMA Reporting System - Niveau Unité`, pageWidth / 2, 285, { align: 'center' });
        doc.text(`Filtre actif : ${reportMetadata.statusFilter}`, pageWidth - 15, 285, { align: 'right' });
    }

    // --- SAVE ---
    const filename = `Rapport_Unite_${reportMetadata.period.replace(' ', '_')}.pdf`;
    doc.save(filename);
};
