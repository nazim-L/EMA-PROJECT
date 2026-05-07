import React, { useState, useEffect, useMemo } from 'react';
import { 
    Layers, 
    Activity, 
    Coins, 
    Zap, 
    Skull, 
    Wrench,
    ClipboardCheck,
    TrendingUp,
    TrendingDown,
    LayoutDashboard,
    ArrowUpRight,
    Trophy,
    Download,
    Calendar,
    MapPin,
    AlertCircle,
    CheckCircle2,
    Clock3,
    Database,
    Building2,
    ChevronDown,
    RotateCcw
} from 'lucide-react';
import dgService from '../services/dgService';

const MODULE_TABS = [
    { id: 'collecte', name: 'Collecte', icon: Layers, submodules: [
        { id: 'collecte_daily', name: 'Quotidien', defaultCols: ['date_reference', 'nb_reclamations_total', 'nb_reclamations_traitees', 'volume_collecte_m3', 'lineaire_reseau_cure_ml']},
        { id: 'collecte_statique', name: 'Statique', defaultCols: ['nom_commune', 'lineaire_total', 'population_raccordee']},
        { id: 'collecte_travaux', name: 'Travaux', defaultCols: ['date_reference', 'pose_conduites_ml', 'montant_ht']}
    ]},
    { id: 'costs', name: 'Coûts', icon: Coins, submodules: [
        { id: 'costs_centre', name: 'Centres', defaultCols: ['frais_personnel_cadre', 'frais_personnel_maitrise', 'total_general_da']},
        { id: 'costs_sr', name: 'SR', defaultCols: ['sr_name', 'cost_personnel_da', 'total_da']},
        { id: 'costs_step', name: 'STEP', defaultCols: ['step_name', 'cost_personnel_da', 'total_da']}
    ]},
    { id: 'points_noirs', name: 'Points Noirs', icon: Skull, submodules: [
        { id: 'points_noirs', name: 'Points Noirs', defaultCols: ['commune', 'nb_points_noirs', 'nature', 'impact', 'estimation_cout_ht']}
    ]},
    { id: 'maintenance', name: 'Maintenance', icon: Wrench, submodules: [
        { id: 'maintenance', name: 'Bilan Maint.', defaultCols: ['step_sr_name', 'designation_operation', 'nature_intervention', 'couts_directs_da']}
    ]},
    { id: 'energie', name: 'Energie', icon: Zap, submodules: [
        { id: 'energie_sr', name: 'Energie SR', defaultCols: ['consommation_kwh', 'montant_facture']},
        { id: 'energie_step', name: 'Energie STEP', defaultCols: ['consommation_kwh', 'montant_facture']}
    ]},
    { id: 'sr', name: 'Gestion SR', icon: Activity, submodules: [
        { id: 'sr_exploitation', name: 'Exploitation', defaultCols: ['volume_releve_m3', 'energie_kwh']},
        { id: 'sr_diagnostics', name: 'Diagnostics', defaultCols: ['nom_sr', 'ouvrage', 'equipement', 'quantite', 'etat_detaille']}
    ]},
    { id: 'monitoring', name: 'Suivi', icon: ClipboardCheck, submodules: [
         { id: 'ratios', name: 'Ratios', defaultCols: ['volume_epure_m3', 'volume_releve_m3', 'volume_collecte_m3']},
         { id: 'materiel', name: 'Matériels', defaultCols: ['moyen_type', 'centre_total', 'centre_panne']}
    ]},
    { id: 'hebdomadaire', name: 'Hebdo', icon: Layers, submodules: [
         { id: 'weekly_curative', name: 'Curatif', defaultCols: ['week_number', 'nature_incident', 'mesures_prises', 'dechets_evacues_m3', 'epuisement_eaux_m3']},
         { id: 'weekly_preventive', name: 'Préventif', defaultCols: ['week_number', 'lineaire_cure_ml', 'nb_regards_cures', 'nb_avaloirs_cures', 'dechets_evacues_m3']}
    ]}
];

const COLLECTE_SUBMODULES = ['collecte_daily', 'collecte_statique', 'collecte_travaux'];

const COLUMN_LABELS = {
    date_reference: 'Date',
    nb_reclamations_total: 'Total Récl.',
    nb_reclamations_traitees: 'Traitées',
    volume_collecte_m3: 'Collecte (m³)',
    lineaire_reseau_cure_ml: 'Curé (ml)',
    nom_commune: 'Commune',
    lineaire_total: 'Linéaire (ml)',
    population_raccordee: 'Population',
    pose_conduites_ml: 'Conduites (ml)',
    montant_ht: 'Montant (DA)',
    frais_personnel_cadre: 'Pers. Cadre',
    frais_personnel_maitrise: 'Pers. Maitrise',
    total_general_da: 'Total (DA)',
    sr_name: 'Nom SR',
    cost_personnel_da: 'Coût Pers.',
    total_da: 'Total (DA)',
    step_name: 'Nom STEP',
    consommation_kwh: 'kWh',
    montant_facture: 'Facture (DA)',
    nb_points_noirs: 'Nb P.N.',
    nature: 'Nature',
    impact: 'Impact',
    estimation_cout_ht: 'Est. Coût',
    couts_directs_da: 'Coût Maint.',
    moyen_type: 'Matériel',
    centre_total: 'Total',
    centre_panne: 'Panne',
    volume_epure_m3: 'Épuré (m³)',
    volume_releve_m3: 'Reléve (m³)',
    energie_kwh: 'kWh',
    step_sr_name: 'Site',
    designation_operation: 'Opération',
    nature_intervention: 'Nature',
    nom_sr: 'Nom Station',
    ouvrage: 'Ouvrage',
    equipement: 'Équipement',
    quantite: 'Qté',
    etat_detaille: 'État Détaillé',
    adresse: 'Adresse',
    week_number: 'Semaine',
    nature_incident: 'Incident / Nature',
    mesures_prises: 'Mesures Prises',
    lineaire_cure_ml: 'Linéaire Curé (ml)',
    nb_regards_cures: 'Regards Curés',
    nb_avaloirs_cures: 'Avaloirs Curés',
    dechets_evacues_m3: 'Déchets (m³)',
    epuisement_eaux_m3: 'Eaux Épuisées (m³)',
    centre_name: 'Centre',
    commune_name: 'Commune'
};

const EXCLUDED_COLS = ['id', 'created_at', 'updated_at', 'unite_id', 'centre_id', 'commune_id', 'source_id', 'source_level', 'source_table', 'month', 'year', 'validated_by', 'validated_at', 'rejection_reason', 'signature_token', 'unite', 'zone', 'u2_sr_statique_id', 'zone_submission'];

const DGBilanExplorer = () => {
    const [activeTab, setActiveTab] = useState('collecte');
    const [activeSubmodule, setActiveSubmodule] = useState('collecte_daily');
    const [data, setData] = useState([]);
    const [stats, setStats] = useState(null);
    const [ranking, setRanking] = useState([]);
    const [consolidated, setConsolidated] = useState(true);
    const [officialOnly, setOfficialOnly] = useState(false);
    const [discoveredCols, setDiscoveredCols] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ month: new Date().getMonth() + 1, year: new Date().getFullYear(), zone_id: '', unite_id: '' });

    // Centre / Commune filter state
    const [selectedCentre, setSelectedCentre] = useState('all');
    const [selectedCommune, setSelectedCommune] = useState('all');
    const [metadata, setMetadata] = useState({ centres: [], communes: [] });
    const [loadingMetadata, setLoadingMetadata] = useState(false);

    // Whether current submodule supports centre/commune filtering
    const showLocationFilters = COLLECTE_SUBMODULES.includes(activeSubmodule);

    // Fetch centres/communes metadata once
    useEffect(() => {
        const fetchMetadata = async () => {
            setLoadingMetadata(true);
            try {
                const res = await dgService.getFiltersMetadata();
                setMetadata({
                    centres: Array.isArray(res.data?.centres) ? res.data.centres : [],
                    communes: Array.isArray(res.data?.communes) ? res.data.communes : [],
                });
            } catch (e) {
                console.error('Failed to fetch DG filter metadata:', e);
            } finally {
                setLoadingMetadata(false);
            }
        };
        fetchMetadata();
    }, []);

    // Normalize centres: each has id, name, communeIds[]
    const normalizedCentres = useMemo(() => {
        return (metadata.centres || []).map(centre => ({
            id: String(centre.id),
            name: centre.name,
            communeIds: Array.isArray(centre.communes) ? centre.communes.map(c => String(c.id)) : [],
        }));
    }, [metadata.centres]);

    // Normalize communes: each has id, name, centreIds[]
    const normalizedCommunes = useMemo(() => {
        return (metadata.communes || []).map(commune => ({
            id: String(commune.id),
            name: commune.name,
            centreIds: Array.isArray(commune.centre_ids) ? commune.centre_ids.map(cid => String(cid)) : [],
        }));
    }, [metadata.communes]);

    // Available communes filtered by selected centre
    const availableCommunes = useMemo(() => {
        if (selectedCentre === 'all') return normalizedCommunes;
        const linkedIds = normalizedCentres.find(c => c.id === selectedCentre)?.communeIds || [];
        return normalizedCommunes.filter(commune => {
            if (commune.centreIds.length > 0) return commune.centreIds.includes(selectedCentre);
            return linkedIds.includes(commune.id);
        });
    }, [normalizedCentres, normalizedCommunes, selectedCentre]);

    // Available centres filtered by selected commune
    const availableCentres = useMemo(() => {
        if (selectedCommune === 'all') return normalizedCentres;
        const linkedIds = normalizedCommunes.find(c => c.id === selectedCommune)?.centreIds || [];
        return normalizedCentres.filter(centre => {
            if (linkedIds.length > 0) return linkedIds.includes(centre.id);
            return centre.communeIds.includes(selectedCommune);
        });
    }, [normalizedCentres, normalizedCommunes, selectedCommune]);

    // Reset commune if it's no longer valid for the selected centre
    useEffect(() => {
        if (selectedCommune === 'all') return;
        const exists = availableCommunes.some(c => c.id === selectedCommune);
        if (!exists) setSelectedCommune('all');
    }, [selectedCommune, availableCommunes]);

    // Reset centre/commune when switching away from collecte modules
    useEffect(() => {
        if (!showLocationFilters) {
            setSelectedCentre('all');
            setSelectedCommune('all');
        }
    }, [showLocationFilters]);

    useEffect(() => { fetchNationalStats(); fetchModuleData(); }, [activeSubmodule, filters, consolidated, activeTab, officialOnly, selectedCentre, selectedCommune]);

    const fetchNationalStats = async () => {
        try {
            const [sRes, rRes] = await Promise.all([dgService.getDashboardStats(filters), dgService.getRanking(filters)]);
            setStats(sRes.data.kpis);
            setRanking(Array.isArray(rRes.data) ? rRes.data : []);
        } catch (e) { console.error(e); setRanking([]); }
    };

    const fetchModuleData = async () => {
        setLoading(true);
        try {
            const params = { module: activeSubmodule, consolidated, ...filters };
            // Add centre/commune filters for collecte modules
            if (showLocationFilters) {
                if (selectedCentre !== 'all') params.centre_id = selectedCentre;
                if (selectedCommune !== 'all') params.commune_id = selectedCommune;
            }
            const res = await dgService.getModuleData(params);
            let records = res.data.records || [];
            
            // Critical: If table is empty, fall back to default columns
            const sub = MODULE_TABS.find(t => t.id === activeTab)?.submodules.find(s => s.id === activeSubmodule);
            let cols = sub?.defaultCols || [];
            if (records.length > 0) {
                const autoCols = Object.keys(records[0]).filter(k => !EXCLUDED_COLS.includes(k));
                if (autoCols.length > 0) cols = autoCols;
            }
            setDiscoveredCols(cols);

            if (officialOnly) {
                records = records.filter(r => r.zone_submission?.status === 'submitted_to_dg');
            }
            setData(records);
        } catch (e) { console.error(e); setData([]); } finally { setLoading(false); }
    };

    const renderValue = (val, col) => {
        if (val === null || val === undefined) return '-';
        if (typeof val === 'number') return val.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
        return val.toString();
    };

    const handleResetLocationFilters = () => {
        setSelectedCentre('all');
        setSelectedCommune('all');
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            {/* COMPACT DASHBOARD HEADER */}
            <div className="flex flex-col lg:flex-row gap-4 mb-6">
                 {stats && Object.entries(stats).map(([k, v]) => (
                    <div key={k} className="flex-1 bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                        <div className={`p-2 rounded-xl ${k === 'collecte' ? 'bg-blue-50 text-blue-600' : k === 'costs' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-600'}`}>
                            {k === 'collecte' ? <Layers className="w-5 h-5" /> : k === 'costs' ? <Coins className="w-5 h-5" /> : <Activity className="w-5 h-5" />}
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{k.replace('_', ' ')}</p>
                            <div className="flex items-baseline gap-2">
                                <span className="text-lg font-black text-slate-900">{v.value.toLocaleString()}</span>
                                <span className={`text-[9px] font-bold ${v.trend >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                    {v.trend >= 0 ? '↑' : '↓'}{Math.abs(v.trend).toFixed(0)}%
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* MAIN CONTAINER: FULL WIDTH */}
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <h1 className="text-2xl font-black text-indigo-900 tracking-tighter">Bilan National ONA</h1>
                        <div className="flex bg-slate-100 p-1 rounded-xl">
                            <button onClick={() => setConsolidated(true)} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${consolidated ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}>Totals</button>
                            <button onClick={() => setConsolidated(false)} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${!consolidated ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}>Audit</button>
                        </div>
                        <button 
                            onClick={() => setOfficialOnly(!officialOnly)} 
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all ${officialOnly ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/30' : 'bg-white text-slate-400 border-slate-200 hover:border-indigo-300'}`}
                        >
                            {officialOnly ? <CheckCircle2 className="w-3 h-3" /> : <Clock3 className="w-3 h-3" />}
                            {officialOnly ? 'Officiel' : 'Surveillance'}
                        </button>
                    </div>
                    
                    <div className="flex items-center gap-3">
                         <div className="flex items-center gap-1 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                             <Database className="w-3 h-3 text-slate-400" />
                             <span className="text-[10px] font-black text-indigo-600">{data.length} records</span>
                        </div>
                        <select value={filters.month} onChange={(e) => setFilters({...filters, month: parseInt(e.target.value)})} className="px-3 py-2 bg-slate-50 rounded-lg text-[10px] font-black uppercase tracking-widest outline-none border border-slate-100">
                             {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{new Intl.DateTimeFormat('fr-FR', { month: 'long' }).format(new Date(2024, i))}</option>)}
                        </select>
                        <button className="p-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800"><Download className="w-4 h-4" /></button>
                    </div>
                </div>

                <div className="flex overflow-x-auto bg-slate-50/50 p-3 gap-2 border-b border-slate-100 scrollbar-hide">
                    {MODULE_TABS.map(tab => (
                        <button key={tab.id} onClick={() => { setActiveTab(tab.id); setActiveSubmodule(tab.submodules[0].id); }} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-500 border border-slate-100 hover:bg-slate-50'}`}>
                            <tab.icon className="w-3.5 h-3.5" /> {tab.name}
                        </button>
                    ))}
                </div>

                <div className="p-6">
                    <div className="flex gap-4 mb-6 border-b border-slate-100">
                        {MODULE_TABS.find(t => t.id === activeTab)?.submodules.map(sub => (
                            <button key={sub.id} onClick={() => setActiveSubmodule(sub.id)} className={`pb-4 px-2 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeSubmodule === sub.id ? 'text-indigo-600' : 'text-slate-400'}`}>
                                {sub.name}
                                {activeSubmodule === sub.id && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-full"></div>}
                            </button>
                        ))}
                    </div>

                    {/* CENTRE / COMMUNE FILTERS — Only for collecte modules */}
                    {showLocationFilters && (
                        <div className="mb-6 flex flex-wrap items-center gap-3 p-4 bg-gradient-to-r from-indigo-50/80 to-slate-50/80 rounded-2xl border border-indigo-100/60">
                            <div className="flex items-center gap-2 mr-2">
                                <div className="p-1.5 bg-indigo-100 rounded-lg">
                                    <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                                </div>
                                <span className="text-[9px] font-black text-indigo-900 uppercase tracking-widest">Filtres Localisation</span>
                            </div>

                            {/* Centre dropdown */}
                            <div className="relative min-w-[180px]">
                                <select
                                    value={selectedCentre}
                                    onChange={(e) => { setSelectedCentre(e.target.value); setSelectedCommune('all'); }}
                                    className="appearance-none w-full pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all font-bold text-slate-700 shadow-sm cursor-pointer text-xs"
                                >
                                    <option value="all">Tous les Centres</option>
                                    {availableCentres.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400 pointer-events-none" />
                            </div>

                            {/* Commune dropdown */}
                            <div className="relative min-w-[180px]">
                                <select
                                    value={selectedCommune}
                                    onChange={(e) => setSelectedCommune(e.target.value)}
                                    className="appearance-none w-full pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all font-bold text-slate-700 shadow-sm cursor-pointer text-xs"
                                >
                                    <option value="all">Toutes les Communes</option>
                                    {availableCommunes.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400 pointer-events-none" />
                            </div>

                            {/* Reset button */}
                            {(selectedCentre !== 'all' || selectedCommune !== 'all') && (
                                <button
                                    onClick={handleResetLocationFilters}
                                    className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50 transition-all shadow-sm text-[9px] font-black uppercase tracking-widest"
                                    title="Réinitialiser les filtres"
                                >
                                    <RotateCcw className="w-3 h-3" />
                                    Reset
                                </button>
                            )}

                            {/* Active filter indicator */}
                            {(selectedCentre !== 'all' || selectedCommune !== 'all') && (
                                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 border border-indigo-200/50 rounded-full">
                                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div>
                                    <span className="text-[8px] font-black text-indigo-600 uppercase tracking-widest">Filtre actif</span>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="overflow-x-auto min-h-[300px]">
                        <table className="w-full text-left border-collapse border-spacing-0">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="p-5 text-[9px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Source Unité</th>
                                    {discoveredCols.map(col => <th key={col} className="p-5 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right whitespace-nowrap">{COLUMN_LABELS[col] || col.replace(/_/g, ' ')}</th>)}
                                    <th className="p-5 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center whitespace-nowrap">Status Zone</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? <tr><td colSpan={discoveredCols.length + 2} className="p-20 text-center"><div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div><p className="mt-4 text-[9px] font-black text-slate-400 uppercase tracking-tighter">Interrogation du serveur national...</p></td></tr> : 
                                data.length === 0 ? <tr><td colSpan={discoveredCols.length + 2} className="p-20 text-center">
                                    <div className="max-w-xs mx-auto">
                                        <AlertCircle className="w-8 h-8 text-slate-200 mx-auto mb-4" />
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-loose">Aucune donnée trouvée pour {new Intl.DateTimeFormat('fr-FR', { month: 'long' }).format(new Date(2024, filters.month - 1))} {filters.year}.</p>
                                        <p className="text-[8px] font-bold text-slate-300 uppercase mt-2 italic">Astuce: Vérifiez le mode "Surveillance" ou changez de mois dans le sélecteur à droite.</p>
                                    </div>
                                </td></tr> :
                                data.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 transition-all group">
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="font-black text-slate-800 text-xs uppercase tracking-tighter truncate max-w-[150px]">{item.unite?.name || 'Unité Inconnue'}</p>
                                                {item.zone_submission?.status === 'submitted_to_dg' ? (
                                                     <div title="Reçu (Zone validée)" className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                                ) : (
                                                     <div title="En cours (Brouillon)" className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                                )}
                                            </div>
                                            <p className="text-[8px] font-black text-slate-400 uppercase">{item.unite?.zone?.name || 'N/A'}</p>
                                        </td>
                                        {discoveredCols.map(col => <td key={col} className="p-4 text-right font-mono font-bold text-slate-600 text-xs group-hover:text-indigo-600">{renderValue(item[col], col)}</td>)}
                                        <td className="p-4 text-center">
                                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase ${item.zone_submission?.status === 'submitted_to_dg' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                                {item.zone_submission?.status?.replace(/_/g, ' ') || 'Attente Zone'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* PERFORMANCE RANKING BAR */}
            <div className="mt-6 bg-slate-900 rounded-2xl p-3 flex items-center gap-6 overflow-x-auto scrollbar-hide">
                <div className="flex items-center gap-2 border-r border-white/10 pr-6">
                    <Trophy className="w-4 h-4 text-yellow-500" />
                    <span className="text-[9px] font-black text-white uppercase tracking-widest">Réception par Zone</span>
                </div>
                {Array.isArray(ranking) && ranking.map((z, i) => (
                    <div key={i} className="flex items-center gap-2 whitespace-nowrap flex-shrink-0">
                        <span className="text-[9px] font-black text-slate-500">#{i + 1}</span>
                        <span className={`text-[9px] font-black uppercase ${z.status === 'submitted_to_dg' ? 'text-emerald-400' : 'text-white'}`}>{z.name}</span>
                        {z.status === 'submitted_to_dg' ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Clock3 className="w-3 h-3 text-slate-600" />}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DGBilanExplorer;
