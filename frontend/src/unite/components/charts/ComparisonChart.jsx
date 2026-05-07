import React, { useState } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
    Area,
    AreaChart,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar,
} from 'recharts';
import { BarChart2, TrendingUp, Activity, Radio } from 'lucide-react';

const CHART_TYPES = [
    { id: 'bar', label: 'Barres', icon: BarChart2 },
    { id: 'line', label: 'Lignes', icon: TrendingUp },
    { id: 'area', label: 'Aire', icon: Activity },
    { id: 'radar', label: 'Radar', icon: Radio },
];

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#6366f1', '#ec4899', '#14b8a6', '#f97316'];

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white/95 backdrop-blur-xl border border-slate-200 rounded-2xl shadow-2xl p-4 min-w-[200px]">
                <p className="font-black text-slate-900 mb-3 text-sm border-b border-slate-100 pb-2">{label}</p>
                {payload.map((entry, i) => (
                    <div key={i} className="flex items-center gap-2 py-1">
                        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
                        <span className="text-slate-600 text-xs font-medium">{entry.name}:</span>
                        <span className="font-black text-slate-900 text-xs ml-auto pl-2">
                            {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
                        </span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

/**
 * Interactive Comparison Chart
 * Allows users to choose what to compare and how to visualize it.
 */
const ComparisonChart = ({ data, bars, xKey = 'name', title, subtitle, allowTypeSwitch = true }) => {
    const [chartType, setChartType] = useState('bar');

    if (!data || data.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 py-16">
                <div className="bg-slate-100 p-4 rounded-2xl">
                    <BarChart2 className="w-8 h-8 text-slate-300" />
                </div>
                <p className="text-slate-400 font-semibold text-sm">Aucune donnée à afficher</p>
                <p className="text-slate-300 text-xs">Modifiez les filtres pour voir les données</p>
            </div>
        );
    }

    const allBars = bars || [{ dataKey: 'value', name: 'Valeur', fill: COLORS[0] }];

    const chartProps = {
        data,
        margin: { top: 5, right: 10, left: 10, bottom: 5 },
    };

    const axisStyle = { fontSize: 11, fontWeight: 600, fill: '#94a3b8' };
    const gridStyle = { strokeDasharray: '3 3', stroke: '#f1f5f9', vertical: false };

    const renderChart = () => {
        switch (chartType) {
            case 'line':
                return (
                    <LineChart {...chartProps}>
                        <CartesianGrid {...gridStyle} />
                        <XAxis dataKey={xKey} tick={axisStyle} axisLine={false} tickLine={false} />
                        <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend wrapperStyle={{ paddingTop: 16, fontSize: 12, fontWeight: 700 }} />
                        {allBars.map((bar, i) => (
                            <Line key={i} type="monotone" dataKey={bar.dataKey} stroke={bar.fill || COLORS[i]} name={bar.name} strokeWidth={3} dot={{ r: 5, strokeWidth: 2, fill: '#fff', stroke: bar.fill || COLORS[i] }} activeDot={{ r: 7 }} />
                        ))}
                    </LineChart>
                );
            case 'area':
                return (
                    <AreaChart {...chartProps}>
                        <defs>
                            {allBars.map((bar, i) => (
                                <linearGradient key={i} id={`grad-${i}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={bar.fill || COLORS[i]} stopOpacity={0.2} />
                                    <stop offset="95%" stopColor={bar.fill || COLORS[i]} stopOpacity={0} />
                                </linearGradient>
                            ))}
                        </defs>
                        <CartesianGrid {...gridStyle} />
                        <XAxis dataKey={xKey} tick={axisStyle} axisLine={false} tickLine={false} />
                        <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend wrapperStyle={{ paddingTop: 16, fontSize: 12, fontWeight: 700 }} />
                        {allBars.map((bar, i) => (
                            <Area key={i} type="monotone" dataKey={bar.dataKey} stroke={bar.fill || COLORS[i]} fill={`url(#grad-${i})`} name={bar.name} strokeWidth={2.5} />
                        ))}
                    </AreaChart>
                );
            case 'radar':
                return (
                    <RadarChart {...chartProps} cx="50%" cy="50%" outerRadius="70%">
                        <PolarGrid stroke="#e2e8f0" />
                        <PolarAngleAxis dataKey={xKey} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }} />
                        <PolarRadiusAxis tick={false} axisLine={false} />
                        {allBars.map((bar, i) => (
                            <Radar key={i} dataKey={bar.dataKey} stroke={bar.fill || COLORS[i]} fill={bar.fill || COLORS[i]} fillOpacity={0.2} name={bar.name} />
                        ))}
                        <Legend wrapperStyle={{ paddingTop: 16, fontSize: 12, fontWeight: 700 }} />
                        <Tooltip content={<CustomTooltip />} />
                    </RadarChart>
                );
            default: // bar
                return (
                    <BarChart {...chartProps}>
                        <CartesianGrid {...gridStyle} />
                        <XAxis dataKey={xKey} tick={axisStyle} axisLine={false} tickLine={false} />
                        <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend wrapperStyle={{ paddingTop: 16, fontSize: 12, fontWeight: 700 }} />
                        {allBars.map((bar, i) => (
                            <Bar key={i} dataKey={bar.dataKey} fill={bar.fill || COLORS[i]} name={bar.name} radius={[6, 6, 0, 0]} maxBarSize={60} />
                        ))}
                    </BarChart>
                );
        }
    };

    return (
        <div className="flex flex-col h-full">
            {(title || allowTypeSwitch) && (
                <div className="flex items-start justify-between mb-6 gap-4">
                    <div>
                        {title && <h4 className="font-black text-slate-800 text-sm">{title}</h4>}
                        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
                    </div>
                    {allowTypeSwitch && (
                        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl flex-shrink-0">
                            {CHART_TYPES.map(({ id, label, icon: Icon }) => (
                                <button
                                    key={id}
                                    onClick={() => setChartType(id)}
                                    title={label}
                                    className={`p-2 rounded-lg transition-all ${chartType === id ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    <Icon className="w-4 h-4" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
            <div className="flex-1 min-h-[280px]">
                <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                    {renderChart()}
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export { COLORS };
export default ComparisonChart;
