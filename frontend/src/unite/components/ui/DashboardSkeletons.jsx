import React from 'react';
import Skeleton from './Skeleton';

/**
 * Specialized Skeleton for KPI Cards
 */
export const KpiCardSkeleton = () => (
    <div className="bg-white rounded-2xl p-6 border-2 border-slate-100 shadow-sm">
        <div className="flex items-start justify-between mb-4">
            <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-32" />
            </div>
            <Skeleton className="h-12 w-12 rounded-xl" />
        </div>
        <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-12" />
        </div>
    </div>
);

/**
 * Specialized Skeleton for Charts
 */
const chartHeights = [40, 75, 50, 95, 30, 85, 60, 45];
export const ChartSkeleton = () => (
    <div className="bg-white rounded-2xl p-6 border-2 border-slate-100 shadow-sm">
        <Skeleton className="h-6 w-48 mb-6" />
        <div className="flex items-end gap-2 h-[250px] px-4">
            {chartHeights.map((h, i) => (
                <Skeleton
                    key={i}
                    className="flex-1"
                    style={{ height: `${h}%` }}
                />
            ))}
        </div>
    </div>
);

/**
 * Specialized Skeleton for Table rows
 */
export const TableSkeleton = ({ rows = 5 }) => (
    <div className="space-y-4">
        <div className="flex gap-4 pb-2 border-b">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-4 flex-1" />)}
        </div>
        {[...Array(rows)].map((_, i) => (
            <div key={i} className="flex gap-4">
                {[...Array(4)].map((_, j) => <Skeleton key={j} className="h-10 flex-1" />)}
            </div>
        ))}
    </div>
);
