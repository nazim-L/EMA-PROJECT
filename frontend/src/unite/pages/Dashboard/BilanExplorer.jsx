import React, { useState, useMemo } from 'react';
import {
    X, Download, FileText, LayoutDashboard, Droplets,
    Network, AlertCircle, Zap, ShieldAlert, Wrench,
    DollarSign, Calendar, Filter, Search, ChevronDown,
    Activity, Building2, BarChart3, Layers, Printer,
    FileSpreadsheet, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import uniteApi from '../../services/unite.api';
import HierarchicalTable from '../../components/dashboard/HierarchicalTable';
import BilanFilters from '../../components/dashboard/BilanFilters';
import BilanAlerts from '../../components/dashboard/BilanAlerts';
import { exportBilanToExcel, exportBilanToPDF } from '../../utils/bilanExportUtils';
import { containerVariants, fadeIn, slideUp } from '../../utils/animations';

const TABS = [
    { id: 'collecte', label: 'Collecte', icon: Network, color: 'indigo' },
    { id: 'points_noirs', label: 'Points Noirs', icon: ShieldAlert, color: 'rose' },
    { id: 'gestion_sr', label: 'Gestion SR', icon: Zap, color: 'amber' },
    { id: 'diagnostic_sr', label: 'Diag. SR', icon: Activity, color: 'violet' },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench, color: 'slate' },
    { id: 'couts', label: 'Coûts & Ratios', icon: DollarSign, color: 'emerald' },
];

const BilanExplorer = ({ onClose, initialFilters }) => {
    const [activeTab, setActiveTab] = useState('collecte');
    const [filters, setFilters] = useState(initialFilters || { month: new Date().getMonth() + 1, year: new Date().getFullYear() });
    const [searchTerm, setSearchTerm] = useState('');
    const [isPrintMode, setIsPrintMode] = useState(false);

    const { data: bilanData, isLoading, refetch } = useQuery({
        queryKey: ['unite-bilan', filters.month, filters.year],
        queryFn: async () => {
            const r = await uniteApi.getBilanData(filters);
            return r.data;
        }
    });

    const activeTabData = useMemo(() => {
        if (!bilanData) return null;
        return bilanData[activeTab];
    }, [bilanData, activeTab]);

    const handleExportExcel = () => {
        if (!bilanData) return;
        exportBilanToExcel(bilanData, filters);
    };

    const handleExportPDF = () => {
        if (!bilanData) return;
        exportBilanToPDF(bilanData, filters);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-[100] flex flex-col transition-all duration-500 ${isPrintMode ? 'bg-white p-0 overflow-auto' : 'bg-slate-900/60 backdrop-blur-md'}`}
        >
            <div className={`flex flex-col h-full bg-white transition-all duration-700 ${isPrintMode ? 'max-w-5xl mx-auto shadow-none p-10 border-0' : ''}`}>

                {/* Header / Top Bar (Hidden in Print Mode if needed, but let's keep it clean) */}
                <header className={`bg-white/95 backdrop-blur-xl border-b border-slate-200 px-8 py-4 flex items-center justify-between shadow-sm ${isPrintMode ? 'hidden' : ''}`}>
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl">
                            <BarChart3 className="w-6 h-6 text-emerald-400" />
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-slate-900 leading-tight">Bilan Opérationnel de l'Unité</h1>
                            <p className="text-sm text-slate-500 font-medium tracking-tight">Exploration complète des بيانات مجمعة</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsPrintMode(!isPrintMode)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all
                                ${isPrintMode
                                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        >
                            <Printer className="w-4 h-4" />
                            <span>{isPrintMode ? 'Quitter Mode Impression' : 'Mode Impression Pro'}</span>
                        </button>

                        <button
                            onClick={onClose}
                            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 transition-all active:scale-90"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </header>

                {/* Main Content Area */}
                <div className={`flex-1 flex overflow-hidden ${isPrintMode ? 'overflow-visible' : ''}`}>
                    {/* Lateral Tab Navigation */}
                    <aside className={`w-80 bg-slate-50 border-r border-slate-200 p-6 flex flex-col gap-2 overflow-y-auto ${isPrintMode ? 'hidden' : ''}`}>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 px-2">Catégories du Bilan</p>
                        {TABS.map(tab => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-4 px-4 py-4 rounded-2xl text-sm font-bold transition-all duration-300 group
                                    ${isActive
                                            ? 'bg-white text-slate-900 shadow-lg shadow-slate-200/60 border border-slate-100'
                                            : 'text-slate-500 hover:bg-white/50 hover:text-slate-700'
                                        }`}
                                >
                                    <div className={`p-2 rounded-xl transition-all ${isActive ? `bg-emerald-500 text-white` : `bg-slate-200 text-slate-400 group-hover:bg-slate-300 group-hover:text-slate-500`}`}>
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <span>{tab.label}</span>
                                    {isActive && <motion.div layoutId="active-indicator" className="ml-auto w-1.5 h-6 bg-emerald-500 rounded-full" />}
                                </button>
                            );
                        })}

                        <div className="mt-auto pt-8 border-t border-slate-200">
                            <button className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-emerald-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-emerald-500 transition-all shadow-xl shadow-emerald-200">
                                <Download className="w-5 h-5" />
                                Exporter PDF
                            </button>
                        </div>
                    </aside>

                    {/* Main View Area */}
                    <main className="flex-1 overflow-y-auto custom-scrollbar bg-white">
                        {/* Header with Print Logic */}
                        {isPrintMode && (
                            <div className="mb-10 flex items-center justify-between border-b-2 border-slate-900 pb-8">
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-white">
                                        <Sparkles className="w-8 h-8 text-emerald-400" />
                                    </div>
                                    <div>
                                        <h1 className="text-2xl font-black text-slate-900 uppercase">Rapport de Performance - Unité</h1>
                                        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Office National de l'Assainissement (ONA)</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-black text-slate-900">{['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'][filters.month - 1]} {filters.year}</p>
                                    <p className="text-xs text-slate-400 font-bold">Document interne et confidentiel</p>
                                </div>
                            </div>
                        )}

                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center h-full py-20 px-10">
                                <div className="relative">
                                    <div className="w-24 h-24 border-4 border-slate-100 border-t-emerald-500 rounded-full animate-spin" />
                                    <BarChart3 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-slate-300" />
                                </div>
                                <p className="mt-6 text-slate-500 font-bold animate-pulse uppercase tracking-widest text-xs">Consultation des données en cours...</p>
                            </div>
                        ) : (
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeTab + isPrintMode}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`p-8 lg:p-12 ${isPrintMode ? 'p-0' : ''}`}
                                >
                                    {/* Advanced Global Filter Bar */}
                                    {!isPrintMode && (
                                        <BilanFilters
                                            filters={filters}
                                            setFilters={setFilters}
                                            searchTerm={searchTerm}
                                            setSearchTerm={setSearchTerm}
                                            onExportExcel={handleExportExcel}
                                            onExportPDF={handleExportPDF}
                                        />
                                    )}

                                    {/* Automated Insights Bar */}
                                    <BilanAlerts data={bilanData} />

                                    <div className={`flex items-center justify-between pb-6 border-b border-slate-100 mb-8 ${isPrintMode ? 'border-slate-800 border-b-2 pb-4 mb-10' : ''}`}>
                                        <div>
                                            <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
                                                {TABS.find(t => t.id === activeTab)?.label}
                                            </h2>
                                            <p className="text-slate-500 mt-1 font-medium">Visualisation détaillée des records consolidés</p>
                                        </div>
                                        {!isPrintMode && (
                                            <div className="flex items-center gap-3">
                                                <div className="px-5 py-2.5 bg-slate-50 rounded-2xl border border-slate-200">
                                                    <p className="text-[10px] font-black uppercase text-slate-400">Total Records</p>
                                                    <p className="text-lg font-black text-slate-900">
                                                        {Object.values(activeTabData || {}).reduce((acc, curr) => acc + (Array.isArray(curr) ? curr.length : 0), 0)}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Dynamic Page Content */}
                                    <TabContent tab={activeTab} data={activeTabData} searchTerm={searchTerm} />
                                </motion.div>
                            </AnimatePresence>
                        )}
                    </main>
                </div>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 10px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; border: 3px solid #fff; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
            `}</style>
        </motion.div>
    );
};

const TabContent = ({ tab, data, searchTerm }) => {
    if (!data) return <EmptyState />;

    switch (tab) {
        case 'collecte': return <CollecteView data={data} searchTerm={searchTerm} />;
        case 'points_noirs': return <PointsNoirsView data={data} searchTerm={searchTerm} />;
        case 'gestion_sr': return <GestionSrView data={data} searchTerm={searchTerm} />;
        case 'maintenance': return <MaintenanceView data={data} searchTerm={searchTerm} />;
        case 'couts': return <CoutsView data={data} searchTerm={searchTerm} />;
        default: return <GenericTableView data={data} searchTerm={searchTerm} />;
    }
};

const EmptyState = () => (
    <div className="py-20 flex flex-col items-center justify-center text-center">
        <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
            <Layers className="w-10 h-10 text-slate-200" />
        </div>
        <h3 className="text-xl font-black text-slate-900">Aucune donnée trouvée</h3>
        <p className="text-slate-500 max-w-sm mt-2 font-medium">Il semble qu'aucune donnée n'ait été consolidée pour ce mois et cette catégorie.</p>
    </div>
);

// --- Sub-Views (Simplified for now) ---

const GenericTableView = ({ data, searchTerm }) => {
    const sections = Object.entries(data);

    if (sections.length === 0) return <EmptyState />;

    return (
        <div className="space-y-16">
            {sections.map(([title, rows]) => (
                <div key={title} className="space-y-6">
                    <div className="flex items-center gap-4">
                        <div className="h-6 w-1.5 bg-emerald-500 rounded-full" />
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">{title.replace(/_/g, ' ')}</h3>
                    </div>
                    {Array.isArray(rows) && rows.length > 0 ? (
                        <div className="rounded-[2.5rem] border border-slate-200 overflow-hidden bg-white shadow-sm overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200">
                                        {Object.keys(rows[0]).filter(k => !['id', 'unite_id', 'created_at', 'updated_at', 'source_id', 'source_level', 'source_table', 'validated_by', 'validated_at', 'status', 'signature_token', 'rejection_reason', 'centre_id', 'commune_id'].includes(k)).map(key => (
                                            <th key={key} className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">{key.replace(/_/g, ' ')}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.filter(row => JSON.stringify(row).toLowerCase().includes(searchTerm.toLowerCase())).map((row, i) => (
                                        <tr key={i} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                                            {Object.entries(row).filter(([k]) => !['id', 'unite_id', 'created_at', 'updated_at', 'source_id', 'source_level', 'source_table', 'validated_by', 'validated_at', 'status', 'signature_token', 'rejection_reason', 'centre_id', 'commune_id'].includes(k)).map(([k, v], j) => (
                                                <td key={j} className="px-6 py-4 text-sm font-bold text-slate-700">
                                                    {typeof v === 'number' ? v.toLocaleString() : (typeof v === 'object' ? JSON.stringify(v) : (v || '—'))}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="p-10 bg-slate-50/50 rounded-[2.5rem] border border-dashed border-slate-200 flex flex-col items-center justify-center text-center">
                            <Layers className="w-8 h-8 text-slate-200 mb-3" />
                            <p className="text-sm font-bold text-slate-400 italic">Aucune donnée consolidée pour cette sous-catégorie</p>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

// Specialized Views with Hierarchy
const CollecteView = ({ data, searchTerm }) => (
    <div className="space-y-16">
        {Object.entries(data).map(([title, rows]) => (
            <div key={title} className="space-y-6">
                <div className="flex items-center gap-4">
                    <div className="h-6 w-1.5 bg-indigo-500 rounded-full" />
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">{title.replace(/_/g, ' ')}</h3>
                </div>
                <HierarchicalTable data={rows} searchTerm={searchTerm} />
            </div>
        ))}
    </div>
);

const PointsNoirsView = ({ data, searchTerm }) => (
    <div className="space-y-16">
        <div className="flex items-center gap-4">
            <div className="h-6 w-1.5 bg-rose-500 rounded-full" />
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Inventaire des Points Noirs</h3>
        </div>
        <HierarchicalTable data={data.records || []} searchTerm={searchTerm} />
    </div>
);

const MaintenanceView = ({ data, searchTerm }) => (
    <div className="space-y-16">
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <div className="h-6 w-1.5 bg-slate-800 rounded-full" />
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Bilan des Interventions</h3>
            </div>
            <HierarchicalTable data={data.bilan_interventions || []} searchTerm={searchTerm} />
        </div>
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <div className="h-6 w-1.5 bg-slate-500 rounded-full" />
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Moyens Matériels</h3>
            </div>
            <GenericTableView data={{ moyens: data.moyens_materiels }} searchTerm={searchTerm} />
        </div>
    </div>
);

const GestionSrView = ({ data, searchTerm }) => (
    <div className="space-y-16">
        {Object.entries(data).map(([title, rows]) => (
            <div key={title} className="space-y-6">
                <div className="flex items-center gap-4">
                    <div className="h-6 w-1.5 bg-amber-500 rounded-full" />
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">{title.replace(/_/g, ' ')}</h3>
                </div>
                {/* For SR, maybe only Centre grouping makes sense */}
                <HierarchicalTable data={rows} searchTerm={searchTerm} />
            </div>
        ))}
    </div>
);

const CoutsView = ({ data, searchTerm }) => <GenericTableView data={data} searchTerm={searchTerm} />;

export default BilanExplorer;
