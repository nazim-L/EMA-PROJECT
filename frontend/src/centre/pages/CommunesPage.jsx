import React, { useEffect, useState } from 'react';
import { useCommunes } from '../hooks/useCommunes';
import CommuneTable from '../components/CommuneTable';
import CommuneFormModal from '../components/CommuneFormModal';
import {
    Building2,
    Plus,
    Search,
    AlertTriangle,
    ArrowRightCircle,
    Loader2
} from 'lucide-react';

/**
 * Page component for managing municipalities (Communes)
 * Handles listing, searching, creating, and updating commune records
 * @returns {JSX.Element}
 */
const CommunesPage = () => {
    const { communes, loading, error, fetchCommunes, createCommune, updateCommune, deleteCommune } = useCommunes();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCommune, setEditingCommune] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchCommunes();
    }, [fetchCommunes]);

    /**
     * Prepare modal for adding a new commune
     */
    const handleAdd = () => {
        setEditingCommune(null);
        setIsModalOpen(true);
    };

    /**
     * Prepare modal for editing an existing commune
     * @param {Object} commune The commune object to edit
     */
    const handleEdit = (commune) => {
        setEditingCommune(commune);
        setIsModalOpen(true);
    };

    /**
     * Trigger commune deletion with confirmation
     * @param {number|string} id The unique identifier of the commune
     */
    const handleDelete = async (id) => {
        if (window.confirm('Voulez-vous vraiment supprimer cette commune ?')) {
            await deleteCommune(id);
        }
    };

    /**
     * Persist commune data (create or update) and close modal
     * @param {Object} data Form data from the modal
     */
    const handleSave = async (data) => {
        if (editingCommune) {
            await updateCommune(editingCommune.id, data);
        } else {
            await createCommune(data);
        }
        setIsModalOpen(false);
    };

    const filteredCommunes = communes.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen">
            <header className="bg-white p-10 border-b border-slate-200 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-80 h-80 bg-ona-green/5 rounded-full -translate-y-1/2 translate-x-1/2 transition-transform group-hover:scale-110"></div>
                <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-10">
                    <div>
                        <div className="flex items-center gap-5 mb-3">
                            <div className="bg-ona-green p-3 rounded-2xl shadow-lg shadow-green-700/20">
                                <Building2 className="text-white w-8 h-8" strokeWidth={2.5} />
                            </div>
                            <h1 className="text-4xl font-black text-ona-black tracking-tight ona-title uppercase">
                                Gestion <span className="text-ona-green">Communes</span>
                            </h1>
                        </div>
                        <p className="text-ona-gray font-medium text-lg max-w-2xl">
                            Administrez les entités territoriales et accédez à leurs fiches techniques.
                        </p>
                    </div>

                    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-6">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-ona-gray w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Rechercher une commune..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-slate-50 border-2 border-slate-100 rounded-[1.2rem] pl-12 pr-6 py-4 focus:ring-4 focus:ring-ona-green/10 focus:border-ona-green transition-all outline-none min-w-[300px] font-bold text-ona-black"
                            />
                        </div>
                        <button
                            onClick={handleAdd}
                            className="bg-ona-green hover:bg-green-700 text-white px-10 py-5 rounded-[1.5rem] font-black shadow-2xl shadow-green-700/25 transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 uppercase tracking-widest text-sm ona-title"
                        >
                            <Plus className="w-6 h-6" strokeWidth={3} />
                            Nouvelle Commune
                        </button>
                    </div>
                </div>
            </header>

            <div className="p-10">
                {error && (
                    <div className="bg-white border-l-[6px] border-ona-red text-ona-red p-8 rounded-3xl shadow-xl flex justify-between items-center mb-10 animate-in fade-in slide-in-from-top-4">
                        <div className="flex items-center gap-6">
                            <div className="bg-ona-red/10 p-3 rounded-2xl">
                                <AlertTriangle className="w-8 h-8" strokeWidth={2.5} />
                            </div>
                            <div>
                                <h4 className="font-extrabold uppercase text-xs tracking-[0.2em] mb-1">Incident Système</h4>
                                <span className="font-bold text-lg">{error}</span>
                            </div>
                        </div>
                    </div>
                )}

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-40">
                        <div className="relative">
                            <div className="animate-spin rounded-full h-24 w-24 border-t-4 border-b-4 border-ona-green"></div>
                            <Building2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-ona-green w-8 h-8 opacity-40" />
                        </div>
                        <p className="mt-8 text-ona-gray font-black uppercase tracking-[0.3em] text-xs ona-title animate-pulse">Synchronisation des données...</p>
                    </div>
                ) : (
                    <div className="animate-in fade-in duration-700">
                        <div className="bg-white rounded-[2.5rem] p-4 mb-8 shadow-sm border border-slate-100 flex items-center gap-4">
                            <div className="bg-ona-green/10 text-ona-green px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest ona-title">
                                {filteredCommunes.length} Communes Trouvées
                            </div>
                            <div className="h-4 w-[2px] bg-slate-200"></div>
                            <p className="text-sm font-bold text-ona-gray italic">Cliquez sur "Fiche Technique" pour gérer les infrastructures.</p>
                        </div>
                        <CommuneTable
                            communes={filteredCommunes}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    </div>
                )}
            </div>

            {isModalOpen && (
                <CommuneFormModal
                    commune={editingCommune}
                    onSave={handleSave}
                    onClose={() => setIsModalOpen(false)}
                />
            )}
        </div>
    );
};

export default CommunesPage;
