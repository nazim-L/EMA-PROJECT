import { useMemo } from 'react';
import { format } from 'date-fns';

/**
 * Custom hook to prepare data for professional reporting (PDF/Excel)
 * 
 * @param {Object} currentData - Aggregated data from useDashboardData
 * @param {Object} kpis - Calculated KPIs from useDashboardKPIs
 * @param {Object} trends - Calculated trends from useDashboardKPIs
 * @param {Object} filters - Current dashboard filters
 */
const useReportData = (currentData, kpis, trends, filters) => {

    // Format current date and report period
    const reportMetadata = useMemo(() => {
        const months = [
            'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
            'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
        ];

        return {
            title: 'Rapport d\'Activités Mensuel - Niveau Unité',
            period: `${months[filters.month - 1]} ${filters.year}`,
            generatedAt: new Date().toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', ''),
            statusFilter: filters.status === 'all' ? 'Tous les statuts' : filters.status,
            unite: 'Unité Territoriale ONA' // Placeholder, could be dynamic
        };
    }, [filters]);

    // Normalize KPI data for tabular display in reports
    const formattedKpis = useMemo(() => {
        return [
            { label: 'Total Collecte', value: kpis.totalCollecte, trend: trends.collecteTrend, unit: 'Enregistrements' },
            { label: 'Total Coûts', value: kpis.totalCouts.toLocaleString(), trend: trends.coutsTrend, unit: 'DH' },
            { label: 'Total Rapports', value: kpis.totalRecords, trend: trends.recordsTrend, unit: 'Modules consolidés' },
            { label: 'Taux de Signature', value: `${kpis.signedPercentage}%`, trend: trends.signedTrend, unit: 'Validation finale' }
        ];
    }, [kpis, trends]);

    // Normalize Module Data for Tables
    const tableData = useMemo(() => {
        return {
            collecte: {
                headers: ['Commune', 'Période', 'Source', 'Statut', 'Observations'],
                rows: (currentData.collecte || []).map(r => [
                    r.commune_name || `ID: ${r.commune_id}`,
                    `${r.month}/${r.year}`,
                    r.source || 'N/A',
                    r.status,
                    r.observations_unite || r.observations || '-'
                ])
            },
            couts: {
                headers: ['Centre', 'Période', 'Coût L1', 'Additionnel', 'Total', 'Statut'],
                rows: (currentData.couts || []).map(r => [
                    r.centre_name || `ID: ${r.centre_id}`,
                    `${r.month}/${r.year}`,
                    `${(parseFloat(r.total_cout) - parseFloat(r.cout_additionnel || 0)).toLocaleString()} DH`,
                    `${(parseFloat(r.cout_additionnel || 0)).toLocaleString()} DH`,
                    `${(parseFloat(r.total_cout)).toLocaleString()} DH`,
                    r.status
                ])
            },
            pointsNoirs: {
                headers: ['Commune', 'Type', 'Gravité', 'Statut', 'Actions'],
                rows: (currentData.pointsNoirs || []).map(r => [
                    r.commune_name || '-',
                    r.type || '-',
                    r.gravite || '-',
                    r.status,
                    r.actions_prises || '-'
                ])
            },
            sr: {
                headers: ['SR', 'Commune', 'Disponibilité', 'Statut', 'Observations'],
                rows: (currentData.sr || []).map(r => [
                    r.sr_name || '-',
                    r.commune_name || '-',
                    r.is_available ? 'OUI' : 'NON',
                    r.status,
                    r.observations || '-'
                ])
            }
        };
    }, [currentData]);

    return {
        reportMetadata,
        formattedKpis,
        tableData
    };
};

export default useReportData;
