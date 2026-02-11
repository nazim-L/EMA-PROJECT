import React, { useEffect, useState } from 'react';
import axios from '../../api/axios-sr'; // Use dedicated SR axios
import { Plus, Search, Settings, Activity, AlertCircle } from 'lucide-react';
import { CreateSrModal } from '../components/Infrastructure/CreateSrModal';
import { useNavigate } from 'react-router-dom';

const InfrastructurePage = () => {
    const [srs, setSrs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    const fetchSrs = async () => {
        try {
            const response = await axios.get('/srs'); // Relative to /api/v1/centre-sr
            setSrs(response.data.data);
        } catch (error) {
            console.error('Erreur chargement SRs:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSrs();
    }, []);

    const filteredSrs = srs.filter(sr =>
        sr.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sr.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sr.commune.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tighter uppercase mb-2">
                        Infrastructure
                    </h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">
                        Gestion des Stations de Relevage et Équipements
                    </p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="bg-[#004d40] hover:bg-[#00251a] text-white px-6 py-3 rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-teal-900/20 flex items-center gap-2 transition-all transform hover:scale-105"
                >
                    <Plus className="w-5 h-5" />
                    <span>Nouvelle Station</span>
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <Search className="w-5 h-5 text-slate-400" />
                <input
                    type="text"
                    placeholder="Rechercher une station (Code, Nom, Commune)..."
                    className="flex-1 bg-transparent outline-none font-bold text-slate-700 placeholder:text-slate-300"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* Grid of Stations */}
            {loading ? (
                <div className="text-center py-20 text-slate-400 font-bold animate-pulse">Chargement de l'infrastructure...</div>
            ) : filteredSrs.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-100 border-dashed">
                    <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Settings className="w-8 h-8 text-slate-300" />
                    </div>
                    <h3 className="text-xl font-black text-slate-400">Aucune station trouvée</h3>
                    <p className="text-slate-300 font-medium mt-2">Commencez par ajouter votre première station de relevage.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredSrs.map(sr => (
                        <div key={sr.id} className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-lg hover:shadow-xl transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Settings className="w-24 h-24 text-[#004d40]" />
                            </div>

                            {/* Header Card */}
                            <div className="flex justify-between items-start mb-6 relative z-10">
                                <div>
                                    <div className="inline-block px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">
                                        {sr.code}
                                    </div>
                                    <h3 className="text-xl font-black text-slate-800 leading-tight mb-1">{sr.name}</h3>
                                    <div className="flex items-center gap-1 text-teal-600 font-bold text-xs uppercase tracking-wider">
                                        <div className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                                        {sr.commune}
                                    </div>
                                </div>
                                <div className="bg-[#004d40]/5 p-3 rounded-xl">
                                    <Activity className="w-6 h-6 text-[#004d40]" />
                                </div>
                            </div>

                            {/* Tech Specs */}
                            <div className="space-y-3 relative z-10">
                                <div className="flex items-center justify-between text-sm py-2 border-b border-slate-50">
                                    <span className="text-slate-400 font-bold">Pompes</span>
                                    <span className="font-black text-slate-700">{sr.number_of_pumps} <span className="text-[10px] text-slate-400">(N+1)</span></span>
                                </div>
                                <div className="flex items-center justify-between text-sm py-2 border-b border-slate-50">
                                    <span className="text-slate-400 font-bold">Capacité</span>
                                    <span className="font-black text-slate-700">{sr.capacity_nominal_m3h} <span className="text-[10px] text-slate-400">m³/h</span></span>
                                </div>
                                <div className="flex items-center justify-between text-sm py-2 border-b border-slate-50">
                                    <span className="text-slate-400 font-bold">Puissance</span>
                                    <span className="font-black text-slate-700">{sr.power_installed_kw} <span className="text-[10px] text-slate-400">kW</span></span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-6 pt-4 border-t border-slate-50 flex gap-2">
                                <button
                                    onClick={() => navigate(`/centre-sr/infrastructure/${sr.id}`)}
                                    className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-600 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-colors"
                                >
                                    Détails
                                </button>
                                <button className="flex-1 bg-[#004d40] hover:bg-[#00251a] text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-colors">
                                    Historique
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            <CreateSrModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={fetchSrs}
            />
        </div>
    );
};

export default InfrastructurePage;
