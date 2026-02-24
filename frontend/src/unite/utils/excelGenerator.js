import * as XLSX from 'xlsx';

/**
 * Service to generate professional Excel workbooks for Niveau Unité
 */
export const generateUniteExcel = (data) => {
    const { reportMetadata, formattedKpis, tableData } = data;
    const wb = XLSX.utils.book_new();

    // --- SHEET 1: SYNTHÈSE ---
    const summaryRows = [
        ['EMA - Rapport de Performance Unité'],
        ['Généré le:', reportMetadata.generatedAt],
        ['Période:', reportMetadata.period],
        ['Unité:', reportMetadata.unite],
        ['Filtre Statut:', reportMetadata.statusFilter],
        [],
        ['INDICATEURS CLÉS (KPIs)'],
        ['Indicateur', 'Valeur', 'Tendance (%)', 'Unité']
    ];

    formattedKpis.forEach(kpi => {
        summaryRows.push([
            kpi.label,
            kpi.value,
            kpi.trend !== null ? `${kpi.trend}%` : '-',
            kpi.unit
        ]);
    });

    const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Synthèse');

    // --- HELPER TO ADD MODULE SHEETS ---
    const addModuleSheet = (sheetName, headers, rows) => {
        if (rows.length === 0) return;
        const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);

        // Basic Column Width Adjustment
        const wscols = headers.map(() => ({ wch: 20 }));
        ws['!cols'] = wscols;

        XLSX.utils.book_append_sheet(wb, ws, sheetName);
    };

    addModuleSheet('Collecte', tableData.collecte.headers, tableData.collecte.rows);
    addModuleSheet('Coûts', tableData.couts.headers, tableData.couts.rows);
    addModuleSheet('Points_Noirs', tableData.pointsNoirs.headers, tableData.pointsNoirs.rows);
    addModuleSheet('SR', tableData.sr.headers, tableData.sr.rows);

    // --- EXPORT ---
    const filename = `Export_Unite_${reportMetadata.period.replace(' ', '_')}.xlsx`;
    XLSX.writeFile(wb, filename);
};
