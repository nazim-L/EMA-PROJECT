import React from 'react';
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, PieChart, Pie, Cell
} from 'recharts';

export const KPICard = ({ label, value, unit, icon: Icon, color, bg, trend }) => (
    <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 group hover:-translate-y-2 transition-all duration-300">
        <div className="flex justify-between items-start mb-6">
            <div className={`${bg} p-4 rounded-2xl group-hover:rotate-12 transition-transform duration-500`}>
                <Icon className={`w-6 h-6 ${color}`} />
            </div>
            {trend && (
                <span className={`text-[10px] font-black px-3 py-1 bg-white border border-slate-100 rounded-full tracking-tighter ${trend.includes('+') ? 'text-emerald-500' : trend.includes('-') ? 'text-amber-500' : 'text-slate-400'
                    }`}>
                    {trend}
                </span>
            )}
        </div>
        <div className="space-y-1">
            <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-slate-800 tracking-tighter">{value}</span>
                <span className="text-xs font-bold text-slate-400 uppercase">{unit}</span>
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">{label}</p>
        </div>
    </div>
);

export const PerformanceChart = ({ data, title, subtitle }) => (
    <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-2xl">
        <div className="mb-8">
            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter">{title}</h3>
            <p className="text-xs text-slate-400 font-bold uppercase mt-1">{subtitle}</p>
        </div>
        <div className="h-[350px] w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fontWeight: 900, fill: '#64748b' }}
                    />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#64748b' }} />
                    <Tooltip
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '15px' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '10px', fontWeight: 'bold' }} />
                    <Bar name="Volume (m³)" dataKey="volume" fill="#0ea5e9" radius={[10, 10, 0, 0]} barSize={25} />
                    <Bar name="Énergie (kWh)" dataKey="energy" fill="#f59e0b" radius={[10, 10, 0, 0]} barSize={25} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    </div>
);

export const CostDistribution = ({ data, colors, total }) => (
    <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-2xl flex flex-col">
        <div className="mb-8">
            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Structure des Coûts</h3>
            <p className="text-xs text-slate-400 font-bold uppercase mt-1">Répartition Financière</p>
        </div>
        <div className="flex-1 flex flex-col justify-center">
            <div className="h-[200px] w-full min-h-[200px]">
                <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                    <PieChart>
                        <Pie
                            data={data}
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={8}
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-6">
                {data.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100/50">
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colors[i % colors.length] }} />
                            <span className="text-[10px] font-black text-slate-500 uppercase">{item.name}</span>
                        </div>
                        <span className="text-xs font-bold text-slate-800">{item.value.toLocaleString()} DA</span>
                    </div>
                ))}
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center text-[#004d40]">
                <span className="font-black text-[10px] uppercase tracking-widest">Budget Total</span>
                <span className="text-xl font-black">{total.toLocaleString()} DA</span>
            </div>
        </div>
    </div>
);
