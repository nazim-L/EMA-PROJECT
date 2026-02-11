import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Droplets, Zap, AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';
import ExploitationForm from '../components/Reporting/ExploitationForm';
import CostForm from '../components/Reporting/CostForm';

// Placeholder for other tabs
const PlaceholderTab = ({ title }) => (
    <div className="bg-white p-12 rounded-[2rem] border border-slate-100 shadow-lg text-center">
        <h3 className="text-xl font-bold text-slate-400 mb-2">Section {title}</h3>
        <p className="text-slate-400">En cours de développement...</p>
    </div>
);

const ReportDetailsPage = () => {
    const { monthId } = useParams();
    const [searchParams] = useSearchParams();
    const year = searchParams.get('year') || new Date().getFullYear();
    const navigate = useNavigate();
    const location = useLocation();

    // Determine context based on URL
    const isCostContext = location.pathname.includes('costs');
    const defaultTab = isCostContext ? 'costs' : 'exploitation';
    const [activeTab, setActiveTab] = useState(defaultTab);

    const monthName = new Date(year, monthId - 1).toLocaleString('fr-FR', { month: 'long' });

    const tabs = [
        { id: 'exploitation', label: 'Exploitation', icon: Droplets },
        { id: 'costs', label: 'Coûts & Consom.', icon: Zap },
        { id: 'shutdowns', label: 'Arrêts', icon: AlertTriangle },
        { id: 'highlights', label: 'Faits Marquants', icon: FileText },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate(-1)}
                    className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                >
                    <ChevronLeft className="w-5 h-5 text-slate-600" />
                </button>
                <div>
                    <h1 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">
                        Rapport : <span className="text-[#004d40] capitalize">{monthName} {year}</span>
                    </h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">
                        Saisie des données mensuelles
                    </p>
                </div>
            </div>

            {/* Tabs Navigation */}
            <div className="flex flex-wrap gap-2">
                {tabs.map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`
                                flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all duration-300
                                ${isActive
                                    ? 'bg-[#004d40] text-white shadow-lg scale-105'
                                    : 'bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 border border-slate-200'}
                            `}
                        >
                            <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Tab Content */}
            <div className="min-h-[500px]">
                {activeTab === 'exploitation' && <ExploitationForm month={monthId} year={year} />}
                {activeTab === 'costs' && <CostForm month={monthId} year={year} />}
                {activeTab === 'shutdowns' && <PlaceholderTab title="Arrêts" />}
                {activeTab === 'highlights' && <PlaceholderTab title="Faits Marquants" />}
            </div>
        </div>
    );
};

export default ReportDetailsPage;
