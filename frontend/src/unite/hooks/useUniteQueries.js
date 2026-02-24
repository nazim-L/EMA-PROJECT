import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

/**
 * Enterprise Data Fetching Hook using React Query
 */
export const useUniteDashboardQuery = (filters) => {
    return useQuery({
        queryKey: ['unite-dashboard', filters.month, filters.year],
        queryFn: async () => {
            const params = { month: filters.month, year: filters.year };

            const [collecte, couts, pointsNoirs, sr] = await Promise.all([
                axios.get('/api/v1/unite/consolidated/U2CollecteStatique', { params }),
                axios.get('/api/v1/unite/consolidated/U2CoutsCentres', { params }),
                axios.get('/api/v1/unite/consolidated/U2PointsNoirs', { params }),
                axios.get('/api/v1/unite/consolidated/U2SrStatique', { params })
            ]);

            return {
                collecte: collecte.data?.data || [],
                couts: couts.data?.data || [],
                pointsNoirs: pointsNoirs.data?.data || [],
                sr: sr.data?.data || []
            };
        },
        keepPreviousData: true,
    });
};

/**
 * Hook for previous month data (for trends)
 */
export const useUniteTrendsQuery = (filters) => {
    const previousMonth = filters.month === 1 ? 12 : filters.month - 1;
    const previousYear = filters.month === 1 ? filters.year - 1 : filters.year;

    return useQuery({
        queryKey: ['unite-dashboard-trends', previousMonth, previousYear],
        queryFn: async () => {
            const params = { month: previousMonth, year: previousYear };
            const [collecte, couts, pointsNoirs, sr] = await Promise.all([
                axios.get('/api/v1/unite/consolidated/U2CollecteStatique', { params }),
                axios.get('/api/v1/unite/consolidated/U2CoutsCentres', { params }),
                axios.get('/api/v1/unite/consolidated/U2PointsNoirs', { params }),
                axios.get('/api/v1/unite/consolidated/U2SrStatique', { params })
            ]);

            return {
                collecte: collecte.data?.data || [],
                couts: couts.data?.data || [],
                pointsNoirs: pointsNoirs.data?.data || [],
                sr: sr.data?.data || []
            };
        },
        staleTime: 30 * 60 * 1000, // 30 minutes for historical data
    });
};
