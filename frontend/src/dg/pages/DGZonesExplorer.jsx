import React, { useState, useEffect } from 'react';
import { 
    Map as MapIcon, 
    Search, 
    Filter, 
    ArrowRight, 
    CheckCircle, 
    Clock, 
    AlertCircle,
    Building2,
    Building,
    Users,
    ChevronRight,
    ChevronDown,
    MapPin,
    Grid
} from 'lucide-react';
import dgService from '../services/dgService';
import NationalMap from '../components/NationalMap';

// MOCK HIERARCHY DATA
const ONA_HIERARCHY = [
    {
        id: 'z_alger',
        name: 'Zone Alger',
        manager: 'M. Benali',
        status: 'valid',
        unites: [
            {
                id: 'u_alger_est', name: 'Unité Alger Est', manager: 'M. Saidi',
                centres: [
                    { 
                        id: 'c_baraki', name: 'Centre Baraki', manager: 'M. Toumi',
                        communes: ['Baraki', 'El Harrach', 'Eucalyptus', 'Sidi Moussa'] 
                    },
                    { 
                        id: 'c_rouiba', name: 'Centre Rouiba', manager: 'M. Khelil',
                        communes: ['Rouiba', 'Reghaïa', 'Heuraoua', 'Bordj El Kiffan'] 
                    }
                ]
            },
            {
                id: 'u_alger_ouest', name: 'Unité Alger Ouest', manager: 'Mme. Ouali',
                centres: [
                    { 
                        id: 'c_zeralda', name: 'Centre Zéralda', manager: 'M. Amine',
                        communes: ['Zéralda', 'Staouéli', 'Souidania', 'Rahmania'] 
                    }
                ]
            }
        ]
    },
    {
        id: 'z_oran',
        name: 'Zone Oran',
        manager: 'M. Boumediene',
        status: 'pending',
        unites: [
            {
                id: 'u_oran', name: 'Unité Oran', manager: 'M. Taleb',
                centres: [
                    { 
                        id: 'c_arzew', name: 'Centre Arzew', manager: 'M. Fathi',
                        communes: ['Arzew', 'Bethioua', 'Sidi Benyebka', 'Gdyel'] 
                    },
                    { 
                        id: 'c_es_senia', name: 'Centre Es Senia', manager: 'M. Kadri',
                        communes: ['Es Senia', 'El Kerma', 'Sidi Chami', 'El Braya'] 
                    }
                ]
            },
            {
                id: 'u_sba', name: 'Unité Sidi Bel Abbes', manager: 'M. Djilali',
                centres: [
                    { 
                        id: 'c_sba_ville', name: 'Centre SBA Ville', manager: 'M. Nacer',
                        communes: ['Sidi Bel Abbes', 'Sidi Lahcene', 'Tessala'] 
                    }
                ]
            }
        ]
    },
    {
        id: 'z_constantine',
        name: 'Zone Constantine',
        manager: 'M. Kaddour',
        status: 'valid',
        unites: [
            {
                id: 'u_constantine', name: 'Unité Constantine', manager: 'M. Salim',
                centres: [
                    { 
                        id: 'c_khroub', name: 'Centre El Khroub', manager: 'M. Ramzi',
                        communes: ['El Khroub', 'Aïn Smara', 'Ouled Rahmoune'] 
                    }
                ]
            }
        ]
    }
];

const HierarchicalNode = ({ node, type }) => {
    const [isOpen, setIsOpen] = useState(false);

    const toggleOpen = () => setIsOpen(!isOpen);

    // Render logic based on node type
    if (type === 'zone') {
        return (
            <div className={`mb-4 rounded-2xl border transition-all duration-300 ${isOpen ? 'border-[#0055A4]/30 bg-white shadow-lg' : 'border-slate-200 bg-white hover:border-[#0055A4]/20 hover:shadow-md'}`}>
                <button 
                    onClick={toggleOpen} 
                    className={`w-full flex items-center justify-between p-5 rounded-2xl ${isOpen ? 'bg-gradient-to-r from-blue-50 to-white' : ''}`}
                >
                    <div className="flex items-center gap-4">
                        <div className={`p-2.5 rounded-xl ${isOpen ? 'bg-[#0055A4] text-white' : 'bg-slate-100 text-[#0055A4]'} transition-colors`}>
                            <Grid className="w-6 h-6" />
                        </div>
                        <div className="text-left">
                            <h3 className="font-black text-slate-800 text-xl uppercase tracking-tighter">{node.name}</h3>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Dir. Régionale: {node.manager}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border ${node.status === 'valid' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-amber-50 text-amber-600 border-amber-200'}`}>
                            {node.unites.length} Unités
                        </span>
                        {isOpen ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
                    </div>
                </button>
                {isOpen && (
                    <div className="p-5 pt-2 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl">
                        {node.unites.map(u => <HierarchicalNode key={u.id} node={u} type="unite" />)}
                    </div>
                )}
            </div>
        );
    }

    if (type === 'unite') {
        return (
            <div className={`mb-3 ml-4 rounded-xl border transition-all duration-300 ${isOpen ? 'border-indigo-200 bg-white shadow-sm' : 'border-slate-200 bg-white/60 hover:border-indigo-200 hover:bg-white'}`}>
                <button 
                    onClick={toggleOpen} 
                    className="w-full flex items-center justify-between p-4"
                >
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${isOpen ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600'} transition-colors`}>
                            <Building2 className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                            <h4 className="font-bold text-slate-800 text-md tracking-tight">{node.name}</h4>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{node.manager}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-400">{node.centres.length} Centres</span>
                        {isOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                    </div>
                </button>
                {isOpen && (
                    <div className="p-4 pt-0 border-t border-slate-50">
                        {node.centres.map(c => <HierarchicalNode key={c.id} node={c} type="centre" />)}
                    </div>
                )}
            </div>
        );
    }

    if (type === 'centre') {
        return (
            <div className={`mb-2 ml-6 rounded-lg border transition-all duration-300 ${isOpen ? 'border-[#8DC63F]/40 bg-white' : 'border-slate-100 bg-white hover:border-[#8DC63F]/20'} overflow-hidden`}>
                <button 
                    onClick={toggleOpen} 
                    className={`w-full flex items-center justify-between p-3 ${isOpen ? 'bg-[#8DC63F]/5' : ''}`}
                >
                    <div className="flex items-center gap-3">
                        <div className={`p-1.5 rounded-md ${isOpen ? 'bg-[#8DC63F] text-white' : 'bg-[#8DC63F]/10 text-[#8DC63F]'} transition-colors`}>
                            <Building className="w-4 h-4" />
                        </div>
                        <div className="text-left">
                            <h5 className="font-bold text-slate-700 text-sm tracking-tight">{node.name}</h5>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{node.manager}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                         <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-bold">{node.communes.length} Communes</span>
                        {isOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                    </div>
                </button>
                {isOpen && (
                    <div className="p-3 bg-[#f8fafc] border-t border-[#8DC63F]/10">
                        <div className="flex flex-wrap gap-2">
                            {node.communes.map((commune, idx) => (
                                <div key={idx} className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg shadow-sm">
                                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                    <span className="text-xs font-bold text-slate-600">{commune}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return null;
};

const DGZonesExplorer = () => {
    const [ranking, setRanking] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeZoneMap, setActiveZoneMap] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const rankingRes = await dgService.getRanking({ month: 3, year: 2026 });
            setRanking(Array.isArray(rankingRes.data) ? rankingRes.data : []);
        } catch (error) {
            console.error("Error fetching ranking data", error);
            setRanking([]);
        } finally {
            setLoading(false);
        }
    };

    const filteredHierarchy = ONA_HIERARCHY.filter(z => 
        z.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        z.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 lg:p-10 bg-[#f4f7fc] min-h-screen">
            <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 max-w-[1400px] mx-auto">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 flex items-center gap-4 tracking-tighter">
                        <div className="p-3 bg-gradient-to-br from-[#0055A4] to-[#8DC63F] text-white rounded-2xl shadow-lg shadow-blue-600/20">
                            <Users className="w-8 h-8" />
                        </div>
                        Explorateur Territorial
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium text-lg ml-2">Arborescence complète (Zones <ArrowRight className="inline w-3 h-3" /> Unités <ArrowRight className="inline w-3 h-3" /> Centres <ArrowRight className="inline w-3 h-3" /> Communes)</p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <div className="relative">
                        <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Rechercher une zone ONA..."
                            className="pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-[#8DC63F]/20 transition-all outline-none md:w-80 shadow-sm font-medium text-slate-700"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="max-w-[1400px] mx-auto grid grid-cols-1 xl:grid-cols-12 gap-8">
                
                {/* LEFT: HIERARCHY TREE */}
                <div className="xl:col-span-6 space-y-6">
                    <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-[0_15px_40px_rgba(15,23,42,0.04)] h-full">
                        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
                            <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                                <span className="p-2 bg-slate-100 text-[#0055A4] rounded-xl"><Grid className="w-5 h-5" /></span>
                                Arborescence ONA
                            </h2>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{filteredHierarchy.length} Zones trouvées</span>
                        </div>
                        
                        <div className="space-y-2">
                            {filteredHierarchy.map(zone => (
                                <HierarchicalNode key={zone.id} node={zone} type="zone" />
                            ))}
                            
                            {filteredHierarchy.length === 0 && (
                                <div className="text-center py-12">
                                    <MapPin className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                                    <p className="font-bold text-slate-400 uppercase tracking-widest text-sm">Aucune entité trouvée</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* RIGHT: MAP FOR STRATÉGIE */}
                <div className="xl:col-span-6">
                    <div className="w-full bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-[0_15px_40px_rgba(15,23,42,0.04)] h-[500px] xl:h-full flex flex-col overflow-hidden relative group min-h-[600px]">
                        {/* Title section - outside the map */}
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-black text-slate-800 tracking-tighter flex items-center gap-3">
                                    <div className="p-2.5 bg-slate-900 text-white rounded-xl shadow-lg border border-slate-700">
                                        <MapIcon className="w-5 h-5" />
                                    </div>
                                    Stratégie Nationale
                                </h2>
                            </div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest bg-white/90 backdrop-blur-xl px-4 py-1.5 rounded-full w-max border border-slate-200 shadow-sm flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse bg-opacity-80"></span>
                                Carte Active En Temps Réel
                            </p>
                        </div>

                        {/* Map container - takes remaining space */}
                        <div className="w-full flex-1 rounded-[2rem] overflow-hidden shadow-inner border-[4px] border-slate-50 relative bg-slate-100">
                            {loading ? (
                                <div className="w-full h-full flex items-center justify-center">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0055A4]"></div>
                                </div>
                            ) : (
                                <NationalMap 
                                    rankingData={ranking} 
                                    onZoneClick={(zone) => {
                                        setActiveZoneMap(zone);
                                        setSearchTerm(zone.name);
                                    }} 
                                    layerMode="performance" 
                                />
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default DGZonesExplorer;
