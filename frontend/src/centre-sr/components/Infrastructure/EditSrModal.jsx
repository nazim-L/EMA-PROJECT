import React, { useState, useEffect } from 'react';
import axios from '../../../api/axios-sr';
import { X, Save, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const EditSrModal = ({ isOpen, onClose, sr, onSuccess }) => {
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        commune: '',
        location: '',
        capacity_nominal_m3h: '',
        hmt_m: '',
        power_installed_kw: '',
        number_of_pumps: '',
        // New Fields
        type_pompage: '',
        destination_eaux: '',
        impact: '',
        annee_mise_service: '',
        annee_transfert_ona: '',
        etat: 'En service'
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (sr) {
            setFormData({
                name: sr.name || '',
                code: sr.code || '',
                commune: sr.commune || '',
                location: sr.location || '',
                capacity_nominal_m3h: sr.capacity_nominal_m3h || '',
                hmt_m: sr.hmt_m || '',
                power_installed_kw: sr.power_installed_kw || '',
                number_of_pumps: sr.number_of_pumps || '',
                type_pompage: sr.type_pompage || '',
                destination_eaux: sr.destination_eaux || '',
                impact: sr.impact || '',
                annee_mise_service: sr.annee_mise_service || '',
                annee_transfert_ona: sr.annee_transfert_ona || '',
                etat: sr.etat || 'En service'
            });
        }
    }, [sr]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await axios.put(`/srs/${sr.id}`, formData);
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError('Erreur lors de la mise à jour.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-[2rem] w-full max-w-4xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Modifier la Fiche Technique</h2>
                        <p className="text-slate-500 font-bold text-sm">Station: {sr?.name} ({sr?.code})</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                        <X className="w-6 h-6 text-slate-400" />
                    </button>
                </div>

                {/* Form Body */}
                <div className="p-8 overflow-y-auto custom-scrollbar space-y-8">
                    {error && (
                        <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3 font-bold text-sm">
                            <AlertTriangle className="w-5 h-5" />
                            {error}
                        </div>
                    )}

                    <form id="edit-sr-form" onSubmit={handleSubmit} className="space-y-8">
                        {/* Section 1: Identity */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-2">Identité</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Nom de la Station</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-700 focus:border-[#004d40] outline-none transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Commune</label>
                                    <input
                                        type="text"
                                        name="commune"
                                        value={formData.commune}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-700 focus:border-[#004d40] outline-none transition-colors"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Localisation (GPS / Adresse)</label>
                                    <input
                                        type="text"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-700 focus:border-[#004d40] outline-none transition-colors"
                                        placeholder="Ex: 34.000, -6.000"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Technical Data */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-black uppercase tracking-widest text-[#004d40] border-b border-slate-100 pb-2">Caractéristiques Techniques</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Capacité Nominale (m³/h)</label>
                                    <input
                                        type="number"
                                        name="capacity_nominal_m3h"
                                        value={formData.capacity_nominal_m3h}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-700 focus:border-[#004d40] outline-none transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">HMT (m)</label>
                                    <input
                                        type="number"
                                        name="hmt_m"
                                        value={formData.hmt_m}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-700 focus:border-[#004d40] outline-none transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Puissance Installée (kW)</label>
                                    <input
                                        type="number"
                                        name="power_installed_kw"
                                        value={formData.power_installed_kw}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-700 focus:border-[#004d40] outline-none transition-colors"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Context & Environment (New Fields) */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-black uppercase tracking-widest text-blue-500 border-b border-slate-100 pb-2">Contexte & Environnement</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Destination des Eaux</label>
                                    <input
                                        type="text"
                                        name="destination_eaux"
                                        value={formData.destination_eaux}
                                        onChange={handleChange}
                                        placeholder="Ex: STEP, Oued..."
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-700 focus:border-[#004d40] outline-none transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Impact Environnemental</label>
                                    <input
                                        type="text"
                                        name="impact"
                                        value={formData.impact}
                                        onChange={handleChange}
                                        placeholder="Ex: Fort, Moyen, Faible"
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-700 focus:border-[#004d40] outline-none transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Type de Pompage</label>
                                    <select
                                        name="type_pompage"
                                        value={formData.type_pompage}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-700 focus:border-[#004d40] outline-none transition-colors"
                                    >
                                        <option value="">Sélectionner...</option>
                                        <option value="Eaux Usées">Eaux Usées</option>
                                        <option value="Eaux Pluviales">Eaux Pluviales</option>
                                        <option value="Mixte">Mixte</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">État Actuel</label>
                                    <select
                                        name="etat"
                                        value={formData.etat}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-700 focus:border-[#004d40] outline-none transition-colors"
                                    >
                                        <option value="En service">En service</option>
                                        <option value="À l'arrêt">À l'arrêt</option>
                                        <option value="En maintenance">En maintenance</option>
                                        <option value="Abandonnée">Abandonnée</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Année Mise en Service</label>
                                    <input
                                        type="number"
                                        name="annee_mise_service"
                                        value={formData.annee_mise_service}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-700 focus:border-[#004d40] outline-none transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Année Transfert ONA</label>
                                    <input
                                        type="number"
                                        name="annee_transfert_ona"
                                        value={formData.annee_transfert_ona}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-700 focus:border-[#004d40] outline-none transition-colors"
                                    />
                                </div>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-4">
                    <button
                        onClick={onClose}
                        className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-200 transition-colors uppercase tracking-wider text-xs"
                    >
                        Annuler
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="bg-[#004d40] hover:bg-[#003d33] text-white px-8 py-3 rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-teal-900/20 flex items-center gap-2 transition-all transform hover:scale-105 disabled:opacity-50 disabled:scale-100"
                    >
                        {loading ? <span className="animate-pulse">Enregistrement...</span> : (
                            <>
                                <Save className="w-5 h-5" />
                                Enregistrer
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};
