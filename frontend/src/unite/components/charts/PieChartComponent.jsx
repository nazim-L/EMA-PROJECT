import React from 'react';
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

/**
 * Pie Chart Component
 * Displays distribution data in pie chart format
 * 
 * @param {Array} data - Chart data [{ name, value }]
 * @param {Array} colors - Color array for segments
 * @param {string} title - Chart title
 */
const PieChartComponent = ({ data, colors, title }) => {
    const COLORS = colors || ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#6366f1'];

    if (!data || data.length === 0) {
        return (
            <div className="bg-white rounded-2xl p-6 border-2 border-slate-200 h-80 flex items-center justify-center">
                <p className="text-slate-400 font-semibold">Aucune donnée disponible</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl p-6 border-2 border-slate-200 shadow-sm">
            {title && (
                <h3 className="text-lg font-black text-slate-900 mb-4">{title}</h3>
            )}
            <div role="img" aria-label={title ? `Graphique: ${title}` : 'Graphique circulaire'}>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#fff',
                                border: '2px solid #e2e8f0',
                                borderRadius: '12px',
                                fontWeight: 600
                            }}
                        />
                        <Legend
                            wrapperStyle={{
                                paddingTop: '20px',
                                fontWeight: 600
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default PieChartComponent;
