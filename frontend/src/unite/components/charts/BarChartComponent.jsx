import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

/**
 * Bar Chart Component
 * Displays comparative data in bar chart format
 * 
 * @param {Array} data - Chart data
 * @param {Array} bars - Bar configurations [{ dataKey, fill, name }]
 * @param {string} xKey - X-axis data key
 * @param {string} title - Chart title
 */
const BarChartComponent = ({ data, bars, xKey = 'name', title }) => {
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
            <div role="img" aria-label={title ? `Graphique: ${title}` : 'Graphique en barres'}>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis
                            dataKey={xKey}
                            tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
                        />
                        <YAxis
                            tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
                        />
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
                        {bars.map((bar, index) => (
                            <Bar
                                key={index}
                                dataKey={bar.dataKey}
                                fill={bar.fill}
                                name={bar.name}
                                radius={[8, 8, 0, 0]}
                            />
                        ))}
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default BarChartComponent;
