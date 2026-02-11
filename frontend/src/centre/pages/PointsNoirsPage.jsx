import React, { useState, useEffect } from 'react';
import { usePointsNoirs } from '../hooks/usePointsNoirs';
import { useCommunes } from '../hooks/useCommunes';
import PointNoirTable from '../components/PointNoirTable';
import PointNoirFormModal from '../components/PointNoirFormModal';
import {
    AlertOctagon,
    Plus,
    RefreshCcw,
    ShieldAlert,
    Loader2
} from 'lucide-react';

const PointsNoirsPage = () => {
    const { pointsNoirs, loading, error, fetchPointsNoirs, deletePointNoir, createPointNoir, updatePointNoir } = usePointsNoirs();
    const { communes, fetchCommunes } = useCommunes();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPoint, setEditingPoint] = useState(null);

    useEffect(() => {
        fetchCommunes();
        fetchPointsNoirs();
    }, [fetchCommunes, fetchPointsNoirs]);

    const handleSave = async (data) => {
        let res;
        if (editingPoint) {
            res = await updatePointNoir(editingPoint.id, data);
        } else {
            res = await createPointNoir(data);
        }

        if (res.success) {
            setIsModalOpen(false);
            setEditingPoint(null);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Voulez-vous vraiment supprimer ce point noir ?')) {
            await deletePointNoir(id);
        }
    };

    const openCreateModal = () => {
        setEditingPoint(null);
        setIsModalOpen(true);
    };

    const openEditModal = (point) => {
        setEditingPoint(point);
        setIsModalOpen(true);
    };

    return (
        <div className="min-h-screen">
            <header className="bg-white p-10 border-b border-slate-200 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-80 h-80 bg-ona-red/5 rounded-full -translate-y-1/2 translate-x-1/2 transition-transform group-hover:scale-110"></div>
                <div className="relative z-10">
                    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
                        <div>
                            <div className="flex items-center gap-5 mb-3">
                                <div className="bg-ona-red p-3 rounded-2xl shadow-lg shadow-red-700/20">
                                    <AlertOctagon className="text-white w-8 h-8" strokeWidth={2.5} />
                                </div>
                                <h1 className="text-4xl font-black text-ona-black tracking-tight ona-title uppercase">
                                    Points <span className="text-ona-red">Noirs</span>
                                </h1>
                            </div>
                            <p className="text-ona-gray font-medium text-lg max-w-2xl leading-relaxed">
                                Surveillance critique des zones de débordement et des dysfonctionnements majeurs du réseau.
                            </p>
                        </div>

                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => fetchPointsNoirs()}
                                className="p-5 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] text-ona-gray hover:text-ona-red hover:border-ona-red/20 transition-all"
                                title="Actualiser"
                            >
                                <RefreshCcw className={`w-6 h-6 ${loading ? 'animate-spin' : ''}`} />
                            </button>
                            <button
                                onClick={openCreateModal}
                                className="bg-ona-red hover:bg-red-700 text-white px-10 py-5 rounded-[1.5rem] font-black shadow-2xl shadow-red-700/25 transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 uppercase tracking-widest text-sm ona-title h-[60px]"
                            >
                                <Plus className="w-6 h-6" strokeWidth={3} />
                                Signaler un Point
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="p-10">
                {error && (
                    <div className="bg-white border-l-[6px] border-ona-red text-ona-red p-8 rounded-3xl shadow-xl flex justify-between items-center mb-10 animate-in fade-in slide-in-from-top-4">
                        <div className="flex items-center gap-6">
                            <div className="bg-ona-red/10 p-3 rounded-2xl">
                                <ShieldAlert className="w-8 h-8" strokeWidth={2.5} />
                            </div>
                            <div>
                                <h4 className="font-extrabold uppercase text-xs tracking-[0.2em] mb-1">Erreur de Récupération</h4>
                                <span className="font-bold text-lg">{error}</span>
                            </div>
                        </div>
                        <button onClick={() => fetchPointsNoirs()} className="p-3 hover:bg-red-50 rounded-2xl transition-all">
                            <RefreshCcw className="w-6 h-6" strokeWidth={2.5} />
                        </button>
                    </div>
                )}

                {loading && pointsNoirs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-56">
                        <div className="relative">
                            <div className="animate-spin rounded-full h-28 w-28 border-t-4 border-b-4 border-ona-red"></div>
                            <AlertOctagon className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-ona-red w-10 h-10 opacity-40" />
                        </div>
                        <p className="mt-8 text-ona-gray font-black uppercase tracking-[0.4em] text-xs ona-title animate-pulse">Scan du réseau en cours...</p>
                    </div>
                ) : (
                    <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
                        <PointNoirTable
                            pointsNoirs={pointsNoirs}
                            onEdit={openEditModal}
                            onDelete={handleDelete}
                        />
                    </div>
                )}
            </div>

            <PointNoirFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                communes={communes}
                initialData={editingPoint}
                loading={loading}
            />
        </div>
    );
};

export default PointsNoirsPage;
