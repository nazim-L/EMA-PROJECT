// SR Operations Management Page
import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Droplets, Zap, ChevronLeft, ChevronRight, AlertTriangle, Briefcase, Search, Filter, FileBarChart, DollarSign } from 'lucide-react';
import apiSr from '../../api/axios-sr';
import ExploitationForm from '../components/Reporting/ExploitationForm';
import ShutdownsForm from '../components/Reporting/ShutdownsForm';
import HighlightsForm from '../components/Reporting/HighlightsForm';
import ConsolidatedView from '../components/Reporting/ConsolidatedView';
import CostForm from '../components/Reporting/CostForm';

const SrOperationsPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    // Get initial state from URL or defaults
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;

    const initialMonth = parseInt(searchParams.get('month')) || currentMonth;
    const initialYear = parseInt(searchParams.get('year')) || currentYear;
    const initialTab = searchParams.get('tab') || 'exploitation';

    const [month, setMonth] = useState(initialMonth);
    const [year, setYear] = useState(initialYear);
    const [activeTab, setActiveTab] = useState(initialTab);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [filterSr, setFilterSr] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [srs, setSrs] = useState([]);
    const [showConsolidated, setShowConsolidated] = useState(false);

    useEffect(() => {
        fetchSrs();
    }, []);

    const fetchSrs = async () => {
        try {
            const response = await apiSr.get('/srs');
            const data = response.data.data || response.data || [];
            setSrs(data);
        } catch (error) {
            console.error("Error fetching SRs", error);
        }
    };

    // Update URL when state changes
    const updateUrl = (newMonth, newYear, newTab) => {
        setSearchParams({ month: newMonth, year: newYear, tab: newTab });
    };

    const handleTabChange = (tabId) => {
        setActiveTab(tabId);
        updateUrl(month, year, tabId);
    };

    const tabs = [
        { id: 'exploitation', label: 'Exploitation', icon: Droplets },
        { id: 'shutdowns', label: 'Arrêts SR', icon: AlertTriangle },
        { id: 'highlights', label: 'Faits Marquants', icon: Briefcase },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">
                        {activeTab === 'costs' ? 'Coûts SR' : 'Gestion SR'}
                    </h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">
                        Tableau de bord opérationnel
                    </p>
                </div>

                <button
                    onClick={() => setShowConsolidated(true)}
                    className="flex items-center gap-3 px-8 py-4 bg-gradient-to-br from-[#004d40] to-[#00695c] text-white font-black rounded-3xl hover:shadow-xl hover:shadow-[#004d40]/20 transition-all hover:-translate-y-1 group"
                >
                    <FileBarChart className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    <span>VUE CONSOLIDÉE</span>
                </button>
            </div>

            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-wrap items-center gap-4 print:hidden">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Rechercher une station (Nom ou Code)..."
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-[#004d40] outline-none transition-all font-bold text-slate-700"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex items-center gap-2 min-w-[200px]">
                    <div className="bg-slate-50 p-3 rounded-2xl border-2 border-slate-100">
                        <Filter className="w-5 h-5 text-slate-400" />
                    </div>
                    <select
                        className="flex-1 bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-3 font-bold text-slate-700 outline-none focus:border-[#004d40] transition-all"
                        value={filterSr}
                        onChange={(e) => setFilterSr(e.target.value)}
                    >
                        <option value="">Toutes les SR...</option>
                        {srs.map(sr => (
                            <option key={sr.id} value={sr.name}>{sr.name}</option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-2 min-w-[150px]">
                    <input
                        type="date"
                        className="flex-1 bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-3 font-bold text-slate-700 outline-none focus:border-[#004d40] transition-all"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                    />
                </div>

                {/* Optional Mini-Month Picker in Filter Bar if they still need to change it */}
                <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-2xl border-2 border-slate-100">
                    <select
                        className="bg-transparent px-3 py-2 font-black text-[#004d40] outline-none"
                        value={month}
                        onChange={(e) => {
                            const m = parseInt(e.target.value);
                            setMonth(m);
                            updateUrl(m, year, activeTab);
                        }}
                    >
                        {[...Array(12)].map((_, i) => (
                            <option key={i + 1} value={i + 1}>
                                {new Date(0, i).toLocaleString('fr-FR', { month: 'short' })}
                            </option>
                        ))}
                    </select>
                    <select
                        className="bg-transparent px-3 py-2 font-black text-slate-500 outline-none"
                        value={year}
                        onChange={(e) => {
                            const y = parseInt(e.target.value);
                            setYear(y);
                            updateUrl(month, y, activeTab);
                        }}
                    >
                        {[currentYear - 1, currentYear, currentYear + 1].map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Tabs Navigation - Hidden for Costs SR as requested */}
            {activeTab !== 'costs' && (
                <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-1 print:hidden">
                    {tabs.map(tab => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => handleTabChange(tab.id)}
                                className={`
                                    flex items-center gap-3 px-6 py-4 rounded-t-2xl font-bold transition-all duration-300 relative bottom-[-1px]
                                    ${isActive
                                        ? 'bg-white text-[#004d40] border-t border-x border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]'
                                        : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}
                                `}
                            >
                                <Icon className={`w-5 h-5 ${isActive ? 'text-[#004d40]' : 'text-slate-400'}`} />
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Content Area */}
            <div className="min-h-[500px]">
                {showConsolidated ? (
                    <ConsolidatedView
                        key={`consolidated-${month}-${year}`}
                        month={month}
                        year={year}
                        filterSr={filterSr}
                        filterDate={filterDate}
                        onBack={() => setShowConsolidated(false)}
                    />
                ) : (
                    <>
                        {activeTab === 'exploitation' && (
                            <ExploitationForm
                                key={`${month}-${year}`}
                                month={month}
                                year={year}
                                searchTerm={searchTerm}
                                filterSr={filterSr}
                                filterDate={filterDate}
                            />
                        )}
                        {activeTab === 'costs' && (
                            <CostForm
                                key={`${month}-${year}`}
                                month={month}
                                year={year}
                                searchTerm={searchTerm}
                                filterSr={filterSr}
                            />
                        )}
                        {activeTab === 'shutdowns' && (
                            <ShutdownsForm
                                key={`${month}-${year}`}
                                month={month}
                                year={year}
                                searchTerm={searchTerm}
                                filterSr={filterSr}
                                filterDate={filterDate}
                            />
                        )}
                        {activeTab === 'highlights' && (
                            <HighlightsForm
                                key={`${month}-${year}`}
                                month={month}
                                year={year}
                            />
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default SrOperationsPage;
