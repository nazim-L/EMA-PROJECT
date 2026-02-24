import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

/**
 * KPI Card Component
 * Displays a key performance indicator with icon, value, and trend
 * 
 * @param {string} title - Card title
 * @param {string|number} value - Main value to display
 * @param {string} subtitle - Optional subtitle/description
 * @param {ReactNode} icon - Icon component
 * @param {string} color - Color theme (emerald, blue, amber, red, slate)
 * @param {number} trend - Trend percentage (positive/negative)
 * @param {boolean} loading - Loading state
 */
const KpiCard = ({
    title,
    value,
    subtitle,
    icon: Icon,
    color = 'emerald',
    trend = null,
    loading = false
}) => {
    const colorClasses = {
        emerald: {
            bg: 'bg-emerald-500',
            light: 'bg-emerald-50',
            text: 'text-emerald-600',
            border: 'border-emerald-200'
        },
        blue: {
            bg: 'bg-blue-500',
            light: 'bg-blue-50',
            text: 'text-blue-600',
            border: 'border-blue-200'
        },
        amber: {
            bg: 'bg-amber-500',
            light: 'bg-amber-50',
            text: 'text-amber-600',
            border: 'border-amber-200'
        },
        red: {
            bg: 'bg-red-500',
            light: 'bg-red-50',
            text: 'text-red-600',
            border: 'border-red-200'
        },
        slate: {
            bg: 'bg-slate-500',
            light: 'bg-slate-50',
            text: 'text-slate-600',
            border: 'border-slate-200'
        }
    };

    const colors = colorClasses[color] || colorClasses.emerald;

    const getTrendIcon = () => {
        if (trend === null || trend === 0) return <Minus className="w-4 h-4" />;
        return trend > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />;
    };

    const getTrendColor = () => {
        if (trend === null || trend === 0) return 'text-slate-500';
        return trend > 0 ? 'text-green-600' : 'text-red-600';
    };

    if (loading) {
        return (
            <div className="bg-white rounded-2xl p-6 border-2 border-slate-200 shadow-sm">
                <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                    <div className="h-8 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-3 bg-slate-200 rounded w-1/3"></div>
                </div>
            </div>
        );
    }

    return (
        <div
            className={`bg-white rounded-2xl p-6 border-2 ${colors.border} shadow-sm hover:shadow-md transition-shadow`}
            role="region"
            aria-label={`Indicateur: ${title}`}
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">
                        {title}
                    </p>
                    <h3
                        className="text-3xl font-black text-slate-900"
                        aria-live="polite"
                    >
                        {value}
                    </h3>
                </div>

                {Icon && (
                    <div className={`${colors.bg} p-3 rounded-xl shadow-lg`} aria-hidden="true">
                        <Icon className="w-6 h-6 text-white" strokeWidth={2.5} />
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between">
                {subtitle && (
                    <p className="text-sm text-slate-600 font-medium">
                        {subtitle}
                    </p>
                )}

                {trend !== null && (
                    <div
                        className={`flex items-center gap-1 ${getTrendColor()} font-bold text-sm`}
                        aria-label={`Tendance: ${trend > 0 ? 'hausse' : trend < 0 ? 'baisse' : 'stable'} de ${Math.abs(trend)} pourcent`}
                    >
                        {getTrendIcon()}
                        <span>{Math.abs(trend)}%</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default KpiCard;
