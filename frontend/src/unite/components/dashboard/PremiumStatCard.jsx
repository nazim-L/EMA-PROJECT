import React from 'react';

// High-End Premium Stat Card Component (Clean UI)
const PremiumStatCard = ({ label, value, icon, color, featured = false, delay = 0, suffix = 'Dinars (DA)' }) => {
    // Premium, hyper-clean styling
    const styles = {
        emerald: 'bg-white border-slate-200 hover:border-emerald-300 hover:shadow-[0_8px_30px_-12px_rgba(16,185,129,0.2)]',
        blue: 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-[0_8px_30px_-12px_rgba(59,130,246,0.2)]',
        amber: 'bg-white border-slate-200 hover:border-amber-300 hover:shadow-[0_8px_30px_-12px_rgba(245,158,11,0.2)]',
        indigo: 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-[0_8px_30px_-12px_rgba(79,70,229,0.2)]',
        dark: 'bg-slate-900 border-slate-800 shadow-xl shadow-slate-900/10 hover:shadow-slate-900/20 hover:border-slate-700'
    };

    const iconBg = {
        emerald: 'bg-emerald-50 text-emerald-600',
        blue: 'bg-blue-50 text-blue-600',
        amber: 'bg-amber-50 text-amber-600',
        indigo: 'bg-indigo-50 text-indigo-600',
        dark: 'bg-slate-800 text-emerald-400'
    };

    const isFeatured = color === 'dark';

    return (
        <div
            className={`group flex flex-col p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1 relative overflow-hidden
                ${styles[color] || styles.emerald}
                ${featured ? 'sm:col-span-2 lg:col-span-1 min-h-[140px]' : 'min-h-[140px]'}
            `}
            style={{ animation: `fadeIn .5s ease-out ${delay}ms both` }}
        >
            {/* Ambient background glow for featured card */}
            {isFeatured && (
                <div className="absolute -top-20 -right-20 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
            )}

            <div className="flex items-center gap-4 mb-4 relative z-10">
                <div className={`p-3 rounded-xl ${iconBg[color] || iconBg.emerald} transition-transform duration-300 group-hover:scale-110`}>
                    {React.cloneElement(icon, { size: 20, strokeWidth: 2.5 })}
                </div>
                <div className={`font-bold text-xs tracking-wider uppercase leading-snug ${isFeatured ? 'text-slate-400' : 'text-slate-500'}`}>
                    {label}
                </div>
            </div>

            <div className="mt-auto relative z-10">
                <div className="flex items-baseline gap-2">
                    <div className={`font-black tracking-tight ${isFeatured ? 'text-4xl text-white' : 'text-3xl text-slate-800'}`}>
                        {value?.toLocaleString() || '0'}
                    </div>
                </div>
                <div className={`text-[11px] font-bold uppercase tracking-wider mt-1 ${isFeatured ? 'text-emerald-500' : 'text-slate-400'}`}>
                    {suffix}
                </div>
            </div>
        </div>
    );
};

export default PremiumStatCard;
