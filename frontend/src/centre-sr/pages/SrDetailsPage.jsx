import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Settings, Activity, Zap, Droplets, MapPin, Edit3, Calendar, Info, AlertCircle } from 'lucide-react';
import axios from '../../api/axios-sr';
import { EditSrModal } from '../components/Infrastructure/EditSrModal';
import { PumpManager } from '../components/Infrastructure/PumpManager';

const SrDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [sr, setSr] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const fetchSr = async () => {
        try {
            const response = await axios.get(`/srs/${id}`);
            setSr(response.data.data);
        } catch (error) {
            console.error("Erreur chargement SR:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSr();
    }, [id]);

    if (loading) return <div className="p-10 text-center animate-pulse font-bold text-slate-400">Chargement de la fiche technique...</div>;
    if (!sr) return <div className="p-10 text-center text-red-400 font-bold">Station introuvable.</div>;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Header / Navigation */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/centre-sr/infrastructure')}
                    className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
                >
                    <ChevronLeft className="w-5 h-5 text-slate-600" />
                </button>
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">
                            {sr.name}
                        </h1>
                        <span className="px-3 py-1 bg-[#004d40] text-white text-[10px] font-black uppercase tracking-widest rounded-lg">
                            {sr.code}
                        </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 font-bold text-sm mt-1">
                        <MapPin className="w-4 h-4" />
                        <span className="uppercase tracking-wide">{sr.commune}</span>
                    </div>
                </div>
            </div>

            {/* Quick Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg flex items-center gap-4">
                    <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
                        <Droplets className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Capacité Nominale</p>
                        <p className="text-2xl font-black text-slate-800">{sr.capacity_nominal_m3h || '-'} <span className="text-sm text-slate-400 font-bold">m³/h</span></p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg flex items-center gap-4">
                    <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl">
                        <Zap className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Puissance Installée</p>
                        <p className="text-2xl font-black text-slate-800">{sr.power_installed_kw || '-'} <span className="text-sm text-slate-400 font-bold">kW</span></p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg flex items-center gap-4">
                    <div className="p-4 bg-teal-50 text-teal-600 rounded-2xl">
                        <Settings className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Configuration</p>
                        <p className="text-2xl font-black text-slate-800">{sr.number_of_pumps || '-'} <span className="text-sm text-slate-400 font-bold">Pompes</span></p>
                    </div>
                </div>
            </div>

            {/* Main Content Areas */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: General Info */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl relative overflow-hidden">
                        <div className="flex justify-between items-center mb-8 relative z-10">
                            <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                                <span className="w-2 h-8 bg-[#004d40] rounded-full" />
                                Informations Générales
                            </h3>
                            <button
                                onClick={() => setIsEditModalOpen(true)}
                                className="text-slate-400 hover:text-[#004d40] hover:bg-slate-50 p-2 rounded-xl transition-all"
                            >
                                <Edit3 className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12 relative z-10">
                            {/* Technical */}
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">HMT (Hauteur Manométrique)</label>
                                <span className="text-lg font-bold text-slate-700">{sr.hmt_m || '-'} m</span>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Localisation</label>
                                <span className="text-lg font-bold text-slate-700 break-words">{sr.location || 'Non définie'}</span>
                            </div>

                            {/* New Fields */}
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Type de Pompage</label>
                                <span className="text-lg font-bold text-slate-700">{sr.type_pompage || '-'}</span>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Destination des Eaux</label>
                                <span className="text-lg font-bold text-slate-700">{sr.destination_eaux || '-'}</span>
                            </div>

                            {/* Status and Dates */}
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">État Actuel</label>
                                <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wide ${sr.etat === 'En service' ? 'bg-green-50 text-green-700' :
                                        sr.etat === "À l'arrêt" ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'
                                    }`}>
                                    <div className={`w-2 h-2 rounded-full ${sr.etat === 'En service' ? 'bg-green-500 animate-pulse' : 'bg-current'}`} />
                                    {sr.etat || 'Inconnu'}
                                </span>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Impact Environnemental</label>
                                <span className="text-lg font-bold text-slate-700">{sr.impact || '-'}</span>
                            </div>

                            {/* Dates */}
                            <div className="md:col-span-2 border-t border-slate-50 pt-4 grid grid-cols-2 gap-12">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <Calendar className="w-3 h-3 text-slate-400" />
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Mise en Service</label>
                                    </div>
                                    <span className="text-lg font-bold text-slate-700">{sr.annee_mise_service || '-'}</span>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <Calendar className="w-3 h-3 text-slate-400" />
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Transfert ONA</label>
                                    </div>
                                    <span className="text-lg font-bold text-slate-700">{sr.annee_transfert_ona || '-'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Pumps Manager */}
                <div className="space-y-8">
                    <PumpManager sr={sr} onUpdate={fetchSr} />
                </div>

            </div>

            <EditSrModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                sr={sr}
                onSuccess={fetchSr}
            />
        </div>
    );
};

export default SrDetailsPage;
