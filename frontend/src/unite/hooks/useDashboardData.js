import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

/**
 * Custom hook for fetching all dashboard data
 * Fetches from multiple endpoints and aggregates results
 * 
 * @param {Object} filters - Filter values (month, year, status)
 * @returns {Object} { data, loading, error, refetch }
 */
const useDashboardData = (filters) => {
    const [data, setData] = useState({
        collecte: [],
        couts: [],
        pointsNoirs: [],
        sr: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const params = {
                month: filters.month,
                year: filters.year
            };

            // Fetch all data sources in parallel
            const [collecteRes, coutsRes, pointsNoirsRes, srRes] = await Promise.allSettled([
                axios.get('/api/v1/unite/consolidated/U2CollecteStatique', { params }),
                axios.get('/api/v1/unite/consolidated/U2CoutsCentres', { params }),
                axios.get('/api/v1/unite/consolidated/U2PointsNoirs', { params }),
                axios.get('/api/v1/unite/consolidated/U2SrStatique', { params })
            ]);

            // Extract data from successful responses
            const newData = {
                collecte: collecteRes.status === 'fulfilled' ? (collecteRes.value?.data?.data || []) : [],
                couts: coutsRes.status === 'fulfilled' ? (coutsRes.value?.data?.data || []) : [],
                pointsNoirs: pointsNoirsRes.status === 'fulfilled' ? (pointsNoirsRes.value?.data?.data || []) : [],
                sr: srRes.status === 'fulfilled' ? (srRes.value?.data?.data || []) : []
            };

            setData(newData);

            // Check if all requests failed
            const allFailed = [collecteRes, coutsRes, pointsNoirsRes, srRes]
                .every(res => res.status === 'rejected');

            if (allFailed) {
                setError('Impossible de charger les données. Vérifiez votre connexion.');
            } else {
                // Check for partial failures
                const failures = [];
                if (collecteRes.status === 'rejected') failures.push('Collecte');
                if (coutsRes.status === 'rejected') failures.push('Coûts');
                if (pointsNoirsRes.status === 'rejected') failures.push('Points Noirs');
                if (srRes.status === 'rejected') failures.push('SR');

                if (failures.length > 0) {
                    setError(`Erreur partielle: ${failures.join(', ')} non disponible(s)`);
                }
            }
        } catch (err) {
            console.error('Dashboard data fetch error:', err);
            setError('Une erreur inattendue est survenue');
        } finally {
            setLoading(false);
        }
    }, [filters.month, filters.year]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const refetch = useCallback(() => {
        fetchData();
    }, [fetchData]);

    return { data, loading, error, refetch };
};

export default useDashboardData;
