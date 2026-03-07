import React from 'react';
import { Building2, MapPin, AlertTriangle, Clock, FileText, Wrench } from 'lucide-react';
import FormField from './FormField';

const SrArretForm = ({ formData, setFormData, isLocked, stations = [] }) => {
    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));

        // Auto-fill nom_sr and localisation when station is selected
        if (field === 'u2_sr_statique_id') {
            const station = stations.find(s => s.id === parseInt(value));
            if (station) {
                setFormData(prev => ({
                    ...prev,
                    u2_sr_statique_id: value,
                    nom_sr: station.nom_sr || '',
                    localisation: station.localisation || '',
                }));
            }
        }
    };

    return (
        <div className="space-y-8 p-2 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* ── Section 1: Identification ── */}
            <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 shadow-inner">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-100">
                        <Building2 className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Identification</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Station de relevage concernée</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Station Select */}
                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <Building2 size={14} className="text-red-500" />
                            Station de Relevage
                        </label>
                        <select
                            className="w-full bg-white border-2 border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none shadow-sm disabled:bg-slate-50 disabled:text-slate-400"
                            value={formData.u2_sr_statique_id || ''}
                            onChange={(e) => handleChange('u2_sr_statique_id', e.target.value)}
                            disabled={isLocked || formData.id}
                        >
                            <option value="">Sélectionner une station</option>
                            {stations.map(s => (
                                <option key={s.id} value={s.id}>{s.nom_sr}</option>
                            ))}
                        </select>
                    </div>

                    {/* Localisation (auto-filled) */}
                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <MapPin size={14} className="text-red-500" />
                            Localisation
                        </label>
                        <input
                            type="text"
                            className="w-full bg-white border-2 border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold focus:border-red-400 focus:ring-4 focus:ring-red-400/10 transition-all outline-none shadow-sm disabled:bg-slate-50 disabled:text-slate-400"
                            value={formData.localisation || ''}
                            onChange={(e) => handleChange('localisation', e.target.value)}
                            disabled={isLocked}
                            placeholder="Adresse ou localité..."
                        />
                    </div>
                </div>
            </div>

            {/* ── Section 2: Détails de l'arrêt ── */}
            <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-50 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-100">
                        <AlertTriangle className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Détails de l'Arrêt</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Date, motifs et impact</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <FormField
                        label="Date de l'arrêt"
                        type="datetime-local"
                        value={formData.date_arret ? formData.date_arret.replace(' ', 'T').slice(0, 16) : ''}
                        onChange={(e) => handleChange('date_arret', e.target.value)}
                        disabled={isLocked}
                    />

                    <FormField
                        label="Motifs de l'arrêt"
                        type="text"
                        value={formData.motifs || ''}
                        onChange={(e) => handleChange('motifs', e.target.value)}
                        disabled={isLocked}
                        placeholder="Panne électrique, maintenance..."
                    />

                    <div className="md:col-span-2">
                        <div className="space-y-3">
                            <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                                <FileText size={14} className="text-orange-500" />
                                Impact de l'arrêt
                            </label>
                            <textarea
                                rows={3}
                                className="w-full bg-white border-2 border-slate-100 rounded-2xl py-4 px-5 text-sm font-medium focus:border-orange-400 focus:ring-4 focus:ring-orange-400/10 transition-all outline-none shadow-sm resize-none disabled:bg-slate-50 disabled:text-slate-400"
                                value={formData.impact || ''}
                                onChange={(e) => handleChange('impact', e.target.value)}
                                disabled={isLocked}
                                placeholder="Description de l'impact sur l'exploitation..."
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Section 3: Actions & Remise en service ── */}
            <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-50 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-100">
                        <Wrench className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Remise en Service</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Actions et date prévisionnelle</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="md:col-span-2">
                        <div className="space-y-3">
                            <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                                <Wrench size={14} className="text-emerald-500" />
                                Actions entreprises
                            </label>
                            <textarea
                                rows={3}
                                className="w-full bg-white border-2 border-slate-100 rounded-2xl py-4 px-5 text-sm font-medium focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10 transition-all outline-none shadow-sm resize-none disabled:bg-slate-50 disabled:text-slate-400"
                                value={formData.actions_entreprises || ''}
                                onChange={(e) => handleChange('actions_entreprises', e.target.value)}
                                disabled={isLocked}
                                placeholder="Mesures correctives prises, équipes mobilisées..."
                            />
                        </div>
                    </div>

                    <FormField
                        label="Date prévisionnelle de remise en service"
                        type="date"
                        value={formData.date_previsionnelle_remise || ''}
                        onChange={(e) => handleChange('date_previsionnelle_remise', e.target.value)}
                        disabled={isLocked}
                    />
                </div>
            </div>
        </div>
    );
};

export default SrArretForm;
