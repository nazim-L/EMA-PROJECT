import { useMemo } from 'react';

/**
 * Custom hook for calculating dashboard KPIs and trends
 * 
 * @param {Object} currentData - Current month data
 * @param {Object} previousData - Previous month data (for trends)
 * @param {Object} filters - Current filters
 * @returns {Object} { kpis, trends }
 */
const useDashboardKPIs = (currentData, previousData = null, filters) => {
    // Filter data by status
    const filteredData = useMemo(() => {
        const filterByStatus = (data) => {
            if (filters.status === 'all') return data;
            return data.filter(item => item.status === filters.status);
        };

        return {
            collecte: filterByStatus(currentData.collecte || []),
            couts: filterByStatus(currentData.couts || []),
            pointsNoirs: filterByStatus(currentData.pointsNoirs || []),
            sr: filterByStatus(currentData.sr || [])
        };
    }, [currentData, filters.status]);

    // Calculate current KPIs
    const kpis = useMemo(() => {
        const allRecords = [
            ...filteredData.collecte,
            ...filteredData.couts,
            ...filteredData.pointsNoirs,
            ...filteredData.sr
        ];

        const totalRecords = allRecords.length;
        const signedRecords = allRecords.filter(r => r.status === 'signed').length;
        const signedPercentage = totalRecords > 0 ? ((signedRecords / totalRecords) * 100).toFixed(1) : 0;

        const totalCollecte = filteredData.collecte.length;
        const totalCouts = filteredData.couts.reduce((sum, item) => {
            return sum + (parseFloat(item.total_cout) || 0);
        }, 0);

        return {
            totalCollecte,
            totalCouts,
            totalRecords,
            signedPercentage,
            signedRecords
        };
    }, [filteredData]);

    // Calculate trends (month-over-month)
    const trends = useMemo(() => {
        if (!previousData) {
            return {
                collecteTrend: null,
                coutsTrend: null,
                recordsTrend: null,
                signedTrend: null
            };
        }

        const calculateTrend = (current, previous) => {
            if (!previous || previous === 0) return null;
            return parseFloat(((current - previous) / previous * 100).toFixed(1));
        };

        // Calculate previous month KPIs
        const prevAllRecords = [
            ...(previousData.collecte || []),
            ...(previousData.couts || []),
            ...(previousData.pointsNoirs || []),
            ...(previousData.sr || [])
        ];

        const prevTotalRecords = prevAllRecords.length;
        const prevSignedRecords = prevAllRecords.filter(r => r.status === 'signed').length;
        const prevTotalCollecte = (previousData.collecte || []).length;
        const prevTotalCouts = (previousData.couts || []).reduce((sum, item) => {
            return sum + (parseFloat(item.total_cout) || 0);
        }, 0);

        return {
            collecteTrend: calculateTrend(kpis.totalCollecte, prevTotalCollecte),
            coutsTrend: calculateTrend(kpis.totalCouts, prevTotalCouts),
            recordsTrend: calculateTrend(kpis.totalRecords, prevTotalRecords),
            signedTrend: calculateTrend(kpis.signedRecords, prevSignedRecords)
        };
    }, [kpis, previousData]);

    return { kpis, trends, filteredData };
};

export default useDashboardKPIs;
