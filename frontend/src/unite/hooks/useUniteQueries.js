import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import uniteApi from '../services/unite.api';

/**
 * Enterprise Data Fetching Hook using React Query
 */
export const useUniteDashboardQuery = (filters) => {
    return useQuery({
        queryKey: ['unite-dashboard-v2', filters.month, filters.year],
        queryFn: async () => {
            const data = await uniteApi.fetchDashboardStats({ month: filters.month, year: filters.year });
            return data.data;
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
        queryKey: ['unite-dashboard-trends-v2', previousMonth, previousYear],
        queryFn: async () => {
            const data = await uniteApi.fetchDashboardStats({ month: previousMonth, year: previousYear });
            return data.data;
        },
        staleTime: 30 * 60 * 1000,
    });
};
