import React, { useState, useEffect, useMemo } from 'react';
import { Filter, Search, Calendar, ChevronDown, RotateCcw, CheckCircle2, Clock, FileEdit, XCircle, Building2, MapPin, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeIn, slideUp } from '../../utils/animations';
import uniteApi from '../../services/unite.api';

/**
 * ModuleFilters Component
 * A premium, responsive filter bar for module-level data management.
 */
const ModuleFilters = ({
    filters,
    onFilterChange,
    onSearch,
    totalCount = 0,
    showStats = true,
    showCentre = false,
    showCommune = false,
    showNature = false,
    type = 'monthly', // 'daily', 'monthly', 'weekly' or 'static'
    metadataType = 'centre', // 'centre' or 'centre_sr'
    searchValue,
    /** When true with type=weekly: hide semaine/année (filtre centre+commune uniquement) */
    hideWeeklyPeriodSelectors = false,
    /** When true with type=monthly: mois/année peuvent être « all » + reset → all (ex. Points noirs) */
    allowAllPeriods = false,
}) => {
    const [metadata, setMetadata] = useState({ centres: [], communes: [] });
    const [loadingMetadata, setLoadingMetadata] = useState(false);
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

    const months = [
        { value: 1, label: 'Janvier' },
        { value: 2, label: 'Février' },
        { value: 3, label: 'Mars' },
        { value: 4, label: 'Avril' },
        { value: 5, label: 'Mai' },
        { value: 6, label: 'Juin' },
        { value: 7, label: 'Juillet' },
        { value: 8, label: 'Août' },
        { value: 9, label: 'Septembre' },
        { value: 10, label: 'Octobre' },
        { value: 11, label: 'Novembre' },
        { value: 12, label: 'Décembre' },
    ];

    const statusTabs = [
        { id: 'all', label: 'Tous', icon: Filter, color: 'slate' },
        { id: 'submitted', label: 'Soumis', icon: Clock, color: 'amber' },
        { id: 'validated', label: 'Validés', icon: CheckCircle2, color: 'emerald' },
        { id: 'signed', label: 'Signés', icon: CheckCircle2, color: 'indigo' },
        { id: 'rejected', label: 'Rejetés', icon: XCircle, color: 'red' },
    ];

    useEffect(() => {
        const fetchMetadata = async () => {
            if (showCentre || showCommune) {
                setLoadingMetadata(true);
                try {
                    const data = await uniteApi.getFiltersMetadata(metadataType);
                    setMetadata({
                        centres: Array.isArray(data?.centres) ? data.centres : [],
                        communes: Array.isArray(data?.communes) ? data.communes : [],
                    });
                } catch (err) {
                    console.error('Failed to fetch filter metadata:', err);
                } finally {
                    setLoadingMetadata(false);
                }
            }
        };
        fetchMetadata();
    }, [showCentre, showCommune, metadataType]);

    const selectedCentre = String(filters.centre_id || 'all');
    const selectedCommune = String(filters.commune || 'all');

    const normalizedCentres = useMemo(() => {
        return (metadata.centres || []).map((centre) => ({
            id: String(centre.id),
            name: centre.name,
            communeIds: Array.isArray(centre.communes)
                ? centre.communes.map((commune) => String(commune.id))
                : [],
        }));
    }, [metadata.centres]);

    const normalizedCommunes = useMemo(() => {
        return (metadata.communes || []).map((commune) => ({
            id: String(commune.id),
            name: commune.name,
            centreIds: Array.isArray(commune.centre_ids)
                ? commune.centre_ids.map((centreId) => String(centreId))
                : [],
        }));
    }, [metadata.communes]);

    const availableCommunes = useMemo(() => {
        if (selectedCentre === 'all') {
            return normalizedCommunes;
        }

        const linkedFromCentre = normalizedCentres.find((centre) => centre.id === selectedCentre)?.communeIds || [];
        return normalizedCommunes.filter((commune) => {
            if (commune.centreIds.length > 0) {
                return commune.centreIds.includes(selectedCentre);
            }
            return linkedFromCentre.includes(commune.id);
        });
    }, [normalizedCentres, normalizedCommunes, selectedCentre]);

    const availableCentres = useMemo(() => {
        if (selectedCommune === 'all') {
            return normalizedCentres;
        }

        const linkedCentreIds = normalizedCommunes.find((commune) => commune.id === selectedCommune)?.centreIds || [];
        return normalizedCentres.filter((centre) => {
            if (linkedCentreIds.length > 0) {
                return linkedCentreIds.includes(centre.id);
            }
            return centre.communeIds.includes(selectedCommune);
        });
    }, [normalizedCentres, normalizedCommunes, selectedCommune]);

    useEffect(() => {
        if (!showCommune || selectedCommune === 'all') return;
        const communeExists = availableCommunes.some((commune) => commune.id === selectedCommune);
        if (!communeExists) {
            onFilterChange({ commune: 'all' });
        }
    }, [showCommune, selectedCommune, availableCommunes, onFilterChange]);

    useEffect(() => {
        if (!showCentre || selectedCentre === 'all') return;
        const centreExists = availableCentres.some((centre) => centre.id === selectedCentre);
        if (!centreExists) {
            onFilterChange({ centre_id: 'all' });
        }
    }, [showCentre, selectedCentre, availableCentres, onFilterChange]);

    const getLocalDate = (d = new Date()) => {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const handleReset = () => {
        const resetData = {
            status: 'all'
        };

        if (type === 'daily') resetData.date = getLocalDate();
        if (type === 'monthly' || (type === 'weekly' && !hideWeeklyPeriodSelectors)) {
            if (type === 'monthly' && allowAllPeriods) {
                resetData.month = 'all';
                resetData.year = 'all';
            } else {
                resetData.month = new Date().getMonth() + 1;
                resetData.year = new Date().getFullYear();
            }
        }
        if (type === 'weekly') resetData.week_number = '';

        if (showCentre) resetData.centre_id = 'all';
        if (showCommune) resetData.commune = 'all';
        if (showNature) resetData.nature = 'all';

        onFilterChange(resetData);
        if (onSearch) onSearch('');
    };

    return (
        <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="space-y-4"
        >
            {/* Main Action Bar */}
            <div className="flex flex-col xl:flex-row items-stretch xl:items-center gap-4">
                {/* Search Bar - Optimized */}
                <div className="relative flex-grow group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                    </div>
                    <input
                        type="text"
                        value={searchValue !== undefined ? searchValue : (filters.search || '')}
                        placeholder="Rechercher une commune, un centre..."
                        onChange={(e) => onSearch?.(e.target.value)}
                        className="block w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all font-medium text-slate-800 shadow-sm text-sm"
                    />
                </div>

                {/* Optional Filters: Centre, Commune, Nature */}
                <div className="flex flex-wrap items-center gap-2 lg:gap-3 flex-1 min-w-0">
                    {showCommune && (
                        <div className="relative min-w-[140px] flex-1">
                            <select
                                value={filters.commune || 'all'}
                                onChange={(e) => onFilterChange({ commune: e.target.value })}
                                className="appearance-none w-full pl-9 pr-8 py-2.5 lg:py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all font-bold text-slate-700 shadow-sm cursor-pointer text-xs lg:text-sm"
                            >
                                <option value="all">Communes</option>
                                {availableCommunes.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400 pointer-events-none" />
                        </div>
                    )}

                    {showCentre && (
                        <div className="relative min-w-[140px] flex-1">
                            <select
                                value={filters.centre_id || 'all'}
                                onChange={(e) => onFilterChange({ centre_id: e.target.value })}
                                className="appearance-none w-full pl-9 pr-8 py-2.5 lg:py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all font-bold text-slate-700 shadow-sm cursor-pointer text-xs lg:text-sm"
                            >
                                <option value="all">Centres</option>
                                {availableCentres.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400 pointer-events-none" />
                        </div>
                    )}

                    {showNature && (
                        <div className="relative min-w-[140px] flex-1">
                            <select
                                value={filters.nature || 'all'}
                                onChange={(e) => onFilterChange({ nature: e.target.value })}
                                className="appearance-none w-full pl-10 pr-8 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all font-bold text-slate-700 shadow-sm cursor-pointer text-sm"
                            >
                                <option value="all">Toutes natures</option>
                                {showNature === 'maintenance' ? (
                                    <>
                                        <option value="preventive">Préventive</option>
                                        <option value="curative">Curative</option>
                                    </>
                                ) : (
                                    <>
                                        <option value="Inondation">Inondation</option>
                                        <option value="Obstruction">Obstruction</option>
                                        <option value="Effondrement">Effondrement</option>
                                        <option value="Débordement">Débordement</option>
                                    </>
                                )}
                            </select>
                            <AlertCircle className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400 pointer-events-none" />
                        </div>
                    )}
                </div>

                {/* Period Selectors */}
                <div className="flex items-center gap-2">
                    {type === 'daily' ? (
                        <div className="flex items-center gap-2 flex-grow lg:flex-grow-0 min-w-0">
                            <div className="relative min-w-[140px] flex-1">
                                <input
                                    type="date"
                                    value={filters.date || ''}
                                    onChange={(e) => onFilterChange({ date: e.target.value })}
                                    className="w-full pl-9 pr-4 py-2.5 lg:py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 shadow-sm text-xs lg:text-sm"
                                />
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                            </div>
                            <button
                                onClick={() => onFilterChange({ date: getLocalDate() })}
                                className="px-3 lg:px-4 py-2.5 lg:py-3 bg-blue-50 text-blue-600 rounded-2xl font-bold text-xs lg:text-sm hover:bg-blue-100 transition-all shadow-sm border border-blue-100 whitespace-nowrap active:scale-95 flex-shrink-0"
                            >
                                <span className="hidden sm:inline">Aujourd'hui</span>
                                <span className="sm:hidden">Auj.</span>
                            </button>
                        </div>
                    ) : type === 'weekly' && hideWeeklyPeriodSelectors ? (
                        <p className="text-xs text-slate-500 font-semibold px-2 max-w-[220px] leading-snug hidden md:block">
                            Filtre par centre et commune (toutes les semaines disponibles)
                        </p>
                    ) : type === 'weekly' ? (
                        <div className="flex items-center gap-2">
                            <div className="relative w-32">
                                <input
                                    type="number"
                                    placeholder="Semaine"
                                    min="1"
                                    max="53"
                                    value={filters.week_number || ''}
                                    onChange={(e) => onFilterChange({ week_number: parseInt(e.target.value) })}
                                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all font-bold text-slate-700 shadow-sm text-sm"
                                />
                                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                            </div>
                            <div className="relative min-w-[120px]">
                                <select
                                    value={filters.year || currentYear}
                                    onChange={(e) => onFilterChange({ year: parseInt(e.target.value) })}
                                    className="w-full pl-10 pr-10 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all font-black text-slate-700 shadow-sm text-sm appearance-none cursor-pointer"
                                >
                                    {years.map(y => (
                                        <option key={y} value={y}>{y}</option>
                                    ))}
                                </select>
                                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                            </div>
                        </div>
                    ) : type === 'static' ? (
                        null // No period selectors for static data
                    ) : (
                        <>
                            <div className="relative min-w-[160px]">
                                <select
                                    value={filters.month === 'all' ? 'all' : (filters.month ?? '')}
                                    onChange={(e) => {
                                        const v = e.target.value;
                                        onFilterChange({ month: v === 'all' ? 'all' : parseInt(v, 10) });
                                    }}
                                    className="appearance-none pl-10 pr-8 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all font-bold text-slate-700 shadow-sm cursor-pointer text-sm"
                                >
                                    {allowAllPeriods && <option value="all">Tous les mois</option>}
                                    {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                                </select>
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400 pointer-events-none" />
                            </div>

                            <div className="relative">
                                <select
                                    value={filters.year === 'all' ? 'all' : (filters.year ?? '')}
                                    onChange={(e) => {
                                        const v = e.target.value;
                                        onFilterChange({ year: v === 'all' ? 'all' : parseInt(v, 10) });
                                    }}
                                    className="appearance-none pl-10 pr-8 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all font-bold text-slate-700 shadow-sm cursor-pointer text-sm"
                                >
                                    {allowAllPeriods && <option value="all">Toutes les années</option>}
                                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                                </select>
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400 pointer-events-none" />
                            </div>
                        </>
                    )}

                    <button
                        onClick={handleReset}
                        className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-emerald-500 hover:border-emerald-200 hover:bg-emerald-50 transition-all shadow-sm group"
                        title="Réinitialiser"
                    >
                        <RotateCcw className="h-4 w-4 group-hover:rotate-[-45deg] transition-transform" />
                    </button>
                </div>
            </div>

            {/* Bottom Bar: Tabs & Stats */}
            <div className="flex flex-col xl:flex-row items-center justify-between gap-6 p-2 bg-white/50 backdrop-blur-md border-2 border-slate-100 rounded-[28px] shadow-sm">
                {/* Status Tabs */}
                <div className="flex items-center gap-1 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide no-scrollbar w-full lg:w-auto text-nowrap">
                    {statusTabs.map((tab) => {
                        const isActive = filters.status === tab.id;
                        const Icon = tab.icon;

                        return (
                            <button
                                key={tab.id}
                                onClick={() => onFilterChange({ status: tab.id })}
                                className={`
                                    flex items-center gap-2 px-5 py-2.5 rounded-[20px] font-bold text-sm whitespace-nowrap transition-all duration-300
                                    ${isActive
                                        ? `bg-slate-900 text-white shadow-lg scale-[1.02]`
                                        : `text-slate-500 hover:bg-slate-100 hover:text-slate-700`
                                    }
                                `}
                            >
                                <Icon size={16} className={isActive ? 'text-white' : `text-${tab.color}-500`} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Stats Summary */}
                {showStats && (
                    <div className="px-6 py-2.5 bg-slate-100/50 rounded-[20px] flex items-center gap-3">
                        <div className="flex -space-x-2">
                            {[1, 2, 3].map(i => (
                                <div key={i} className={`w-6 h-6 rounded-full border-2 border-white bg-slate-${200 + i * 100}`}></div>
                            ))}
                        </div>
                        <p className="text-sm font-bold text-slate-600">
                            <span className="text-slate-900">{totalCount}</span> enregistrements trouvés
                        </p>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default ModuleFilters;
