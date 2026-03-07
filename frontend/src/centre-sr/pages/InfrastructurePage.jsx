import React, { useEffect, useState } from 'react';
import axios from '../../api/axios-sr';
import { Plus, Search, Settings, Activity, AlertCircle, Edit2, Trash2, Home, FileText, ExternalLink } from 'lucide-react';
import { CreateSrModal } from '../components/Infrastructure/CreateSrModal';
import { EditSrModal } from '../components/Infrastructure/EditSrModal';
import { useNavigate } from 'react-router-dom';

const InfrastructurePage = () => {
    const [srs, setSrs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingSr, setEditingSr] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    const fetchSrs = async () => {
        try {
            const response = await axios.get('/srs');
            setSrs(response.data.data);
        } catch (error) {
            console.error('Erreur chargement SRs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette station ?")) return;
        try {
            await axios.delete(`/srs/${id}`);
            fetchSrs();
        } catch (error) {
            console.error('Erreur suppression:', error);
            const message = error.response?.data?.message || "Erreur lors de la suppression de la station.";
            alert(message);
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
            {/* Header Strategy Style */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                    <div className="w-20 h-20 bg-[#004d40] rounded-[2rem] flex items-center justify-center shadow-xl shadow-teal-900/20">
                        <Activity className="w-10 h-10 text-white" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black text-slate-800 tracking-tighter uppercase leading-none mb-2">
                            Gestion Stations
                        </h1>
                        <p className="text-slate-500 font-bold max-w-md leading-relaxed text-sm">
                            Administrez les infrastructures de relevage et accédez à leurs fiches techniques détaillées.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-[#004d40] transition-colors" />
                        <input
                            type="text"
                            placeholder="Rechercher une station..."
                            className="bg-white border-2 border-slate-100 rounded-2xl pl-12 pr-6 py-4 w-[300px] font-bold text-slate-700 outline-none focus:border-[#004d40] transition-all shadow-sm"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-[#004d40] hover:bg-[#00251a] text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-teal-900/20 flex items-center gap-3 transition-all transform hover:scale-105"
                    >
                        <Plus className="w-6 h-6" />
                        <span>Nouvelle Station</span>
                    </button>
                </div>
            </div>

            {/* List Header Style */}
            <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span className="bg-emerald-100 text-emerald-700 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                        {filteredSrs.length} Stations trouvées
                    </span>
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                        | Cliquez sur "Fiche Technique" pour gérer les infrastructures.
                    </span>
                </div>
            </div>

            {/* Stations List */}
            {loading ? (
                <div className="text-center py-20 text-slate-400 font-bold animate-pulse">Chargement de l'infrastructure...</div>
            ) : filteredSrs.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[3rem] border-4 border-slate-50 border-dashed">
                    <Settings className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                    <h3 className="text-xl font-black text-slate-400 uppercase tracking-tighter">Aucune station trouvée</h3>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="grid grid-cols-12 px-8 mb-4">
                        <div className="col-span-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Nom de la station</div>
                        <div className="col-span-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Infrastructure</div>
                        <div className="col-span-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right pr-4">Actions</div>
                    </div>
                    {filteredSrs.map(sr => (
                        <div key={sr.id} className="bg-white rounded-[2.5rem] p-4 border border-slate-100 shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all flex items-center group">
                            <div className="grid grid-cols-12 w-full items-center">
                                {/* Left: Icon + Name */}
                                <div className="col-span-4 flex items-center gap-4">
                                    <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-900/20 group-hover:rotate-6 transition-transform">
                                        <Activity className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-slate-800 leading-none mb-1 uppercase tracking-tighter">{sr.name}</h3>
                                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                            {sr.commune}
                                        </div>
                                    </div>
                                </div>

                                {/* Middle: Button */}
                                <div className="col-span-4 flex justify-center">
                                    <button
                                        onClick={() => navigate(`/centre-sr/infrastructure/${sr.id}`)}
                                        className="bg-white border-2 border-slate-100 hover:border-emerald-500 px-8 py-3 rounded-2xl flex items-center gap-3 transition-all group/btn"
                                    >
                                        <Settings className="w-5 h-5 text-emerald-600 group-hover/btn:rotate-90 transition-transform" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 group-hover/btn:text-emerald-700">Fiche Technique</span>
                                        <ExternalLink className="w-3 h-3 text-slate-300" />
                                    </button>
                                </div>

                                {/* Right: Actions */}
                                <div className="col-span-4 flex justify-end gap-3 px-4">
                                    <button
                                        onClick={() => setEditingSr(sr)}
                                        className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-emerald-500 hover:bg-emerald-50 transition-colors shadow-sm"
                                    >
                                        <Edit2 className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(sr.id)}
                                        className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-colors shadow-sm"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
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

            {/* Edit Modal */}
            <EditSrModal
                isOpen={!!editingSr}
                sr={editingSr}
                onClose={() => setEditingSr(null)}
                onSuccess={fetchSrs}
            />
        </div>
    );
};

export default InfrastructurePage;
