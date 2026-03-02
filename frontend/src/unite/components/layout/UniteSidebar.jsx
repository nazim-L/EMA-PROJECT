import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Database,
    AlertTriangle,
    Radio,
    Stethoscope,
    Wrench,
    DollarSign,
    ChevronDown,
    ChevronRight,
    Building2
} from 'lucide-react';

const UniteSidebar = () => {
    const location = useLocation();
    const [expandedSections, setExpandedSections] = useState({
        collecte: true,
        gestionSR: true,
        couts: true,
    });

    const toggleSection = (section) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    const isActive = (path) => location.pathname === path;

    const menuItems = [
        {
            id: 'dashboard',
            label: 'Dashboard',
            icon: LayoutDashboard,
            path: '/unite/dashboard',
        },
        {
            id: 'collecte',
            label: 'Collecte',
            icon: Database,
            expandable: true,
            children: [
                { label: 'Données statiques', path: '/unite/collecte/statique' },
                { label: 'Interventions quotidiennes', path: '/unite/collecte/daily' },
                { label: 'Travaux & prestations', path: '/unite/collecte/travaux' },
                { label: 'Hebdomadaire préventif', path: '/unite/collecte/preventive' },
                { label: 'Hebdomadaire curatif', path: '/unite/collecte/curative' },
            ],
        },
        {
            id: 'points-noirs',
            label: 'Points Noirs',
            icon: AlertTriangle,
            path: '/unite/points-noirs',
        },
        {
            id: 'gestionSR',
            label: 'Gestion des SR',
            icon: Radio,
            expandable: true,
            children: [
                { label: 'Données statiques', path: '/unite/sr/statique' },
                { label: 'Exploitation mensuelle', path: '/unite/sr/exploitation' },
                { label: 'SR à l\'arrêt', path: '/unite/sr/arrets' },
                { label: 'Faits marquants', path: '/unite/sr/highlights' },
            ],
        },
        {
            id: 'diagnostic',
            label: 'Diagnostic SR',
            icon: Stethoscope,
            path: '/unite/diagnostic',
        },
        {
            id: 'maintenance',
            label: 'Maintenance',
            icon: Wrench,
            expandable: true,
            children: [
                { label: 'Bilans interventions', path: '/unite/maintenance/interventions' },
                { label: 'Énergie STEP', path: '/unite/maintenance/energie-step' },
                { label: 'Énergie SR', path: '/unite/maintenance/energie-sr' },
            ],
        },
        {
            id: 'couts',
            label: 'Coûts d\'exploitation',
            icon: DollarSign,
            expandable: true,
            children: [
                { label: 'Effectifs', path: '/unite/couts/effectifs' },
                { label: 'Ratios d\'Exploitation', path: '/unite/couts/ratios' },
                { label: 'Frais d\'Exploitation STEP', path: '/unite/couts/saisie-step' },
                { label: 'Frais d\'Exploitation SR', path: '/unite/couts/saisie-sr' },
                { label: 'Frais d\'Exploitation Centres', path: '/unite/couts/centres' },
                { label: 'Moyens d\'Intervention', path: '/unite/couts/moyens-materiels' },
            ],
        },
    ];

    return (
        <aside className="w-72 bg-gradient-to-b from-slate-900 to-slate-800 text-white min-h-screen flex flex-col shadow-2xl">
            {/* Header */}
            <div className="p-6 border-b border-slate-700">
                <div className="flex items-center gap-3">
                    <div className="bg-emerald-500 p-2.5 rounded-xl shadow-lg">
                        <Building2 className="w-6 h-6 text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black tracking-tight">Niveau Unité</h2>
                        <p className="text-xs text-slate-400 font-medium">Gestion & Validation</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isExpanded = expandedSections[item.id];
                    const hasChildren = item.expandable && item.children;

                    return (
                        <div key={item.id}>
                            {hasChildren ? (
                                <>
                                    <button
                                        onClick={() => toggleSection(item.id)}
                                        className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-slate-700/50 transition-all group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Icon className="w-5 h-5 text-emerald-400" strokeWidth={2} />
                                            <span className="font-semibold text-sm">{item.label}</span>
                                        </div>
                                        {isExpanded ? (
                                            <ChevronDown className="w-4 h-4 text-slate-400" />
                                        ) : (
                                            <ChevronRight className="w-4 h-4 text-slate-400" />
                                        )}
                                    </button>
                                    {isExpanded && (
                                        <div className="ml-4 mt-1 space-y-1">
                                            {item.children.map((child) => (
                                                <Link
                                                    key={child.path}
                                                    to={child.path}
                                                    className={`block px-4 py-2 rounded-lg text-sm transition-all ${isActive(child.path)
                                                        ? 'bg-emerald-500 text-white font-bold shadow-lg'
                                                        : 'text-slate-300 hover:bg-slate-700/30 hover:text-white'
                                                        }`}
                                                >
                                                    {child.label}
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <Link
                                    to={item.path}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive(item.path)
                                        ? 'bg-emerald-500 text-white font-bold shadow-lg'
                                        : 'hover:bg-slate-700/50 text-slate-200'
                                        }`}
                                >
                                    <Icon className="w-5 h-5" strokeWidth={2} />
                                    <span className="font-semibold text-sm">{item.label}</span>
                                </Link>
                            )}
                        </div>
                    );
                })}
            </nav>
        </aside>
    );
};

export default UniteSidebar;
