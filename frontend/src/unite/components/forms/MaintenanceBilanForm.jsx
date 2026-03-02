import React from 'react';
import { Building2, Wrench, MapPin, ClipboardList, Activity, Info, Calendar, DollarSign } from 'lucide-react';

const OUVRAGES = [
    'Génie Civil', 'Équipements électriques', 'Équipements mécaniques',
    'Réseau de refoulement', 'Réseau gravitaire', 'Armoires et tableaux',
    'Groupe électrogène', 'Robinetterie', 'Instrumentation', 'Ventilation', 'Autres',
];

const inputClass = (accent = 'emerald') =>
    `w-full bg-white border-2 border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold
     focus:border-${accent}-500 focus:ring-4 focus:ring-${accent}-500/10 transition-all
     outline-none shadow-sm disabled:bg-slate-50 disabled:text-slate-400`;

const MaintenanceBilanForm = ({ formData, setFormData, isLocked }) => {
    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="space-y-8 p-2 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* ── Section 1 : Identification ── */}
            <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 shadow-inner">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-100">
                        <Building2 className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Identification</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Installation concernée</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3 md:col-span-2">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <Building2 size={14} className="text-emerald-500" />
                            STEP / SR *
                        </label>
                        <input
                            type="text"
                            className={inputClass('emerald')}
                            value={formData.step_sr_name || ''}
                            onChange={e => handleChange('step_sr_name', e.target.value)}
                            disabled={isLocked}
                            placeholder="Nom de la station..."
                        />
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <Wrench size={14} className="text-emerald-400" />
                            Ouvrage
                        </label>
                        <select
                            className={inputClass('emerald')}
                            value={formData.ouvrage || ''}
                            onChange={e => handleChange('ouvrage', e.target.value)}
                            disabled={isLocked}
                        >
                            <option value="">— Sélectionner l'ouvrage —</option>
                            {OUVRAGES.map(o => (
                                <option key={o} value={o}>{o}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <MapPin size={14} className="text-emerald-400" />
                            Lieu d'intervention
                        </label>
                        <input
                            type="text"
                            className={inputClass('emerald')}
                            value={formData.lieu_intervention || ''}
                            onChange={e => handleChange('lieu_intervention', e.target.value)}
                            disabled={isLocked}
                            placeholder="Localisation précise..."
                        />
                    </div>
                </div>
            </div>

            {/* ── Section 2 : Opération ── */}
            <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-50 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-100">
                        <ClipboardList className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Détails de l'Opération</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Nature et désignation</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <Activity size={14} className="text-blue-500" />
                            Désignation de l'opération
                        </label>
                        <input
                            type="text"
                            className={inputClass('blue')}
                            value={formData.designation_operation || ''}
                            onChange={e => handleChange('designation_operation', e.target.value)}
                            disabled={isLocked}
                            placeholder="Traveaux effectués..."
                        />
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Nature d'intervention *</label>
                        <div className="grid grid-cols-2 gap-4">
                            {['preventive', 'curative'].map(n => (
                                <button
                                    key={n}
                                    type="button"
                                    onClick={() => handleChange('nature_intervention', n)}
                                    disabled={isLocked}
                                    className={`py-4 rounded-2xl border-2 font-black text-xs uppercase tracking-widest transition-all
                                        ${formData.nature_intervention === n
                                            ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100'
                                            : 'border-slate-100 text-slate-400 hover:bg-slate-50'}`}
                                >
                                    {n === 'preventive' ? '⚠️ Préventive' : '🛠️ Curative'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Section 3 : Causes & Coûts ── */}
            <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-50 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-rose-500 rounded-2xl flex items-center justify-center shadow-lg shadow-rose-100">
                        <DollarSign className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Analyse & Coûts</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Causes et impact financier</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-3 md:col-span-2">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Causes</label>
                        <textarea
                            rows={3}
                            className={inputClass('rose') + ' resize-none'}
                            value={formData.causes || ''}
                            onChange={e => handleChange('causes', e.target.value)}
                            disabled={isLocked}
                            placeholder="Origine de la panne ou motif d'intervention..."
                        />
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <DollarSign size={14} className="text-rose-500" />
                            Coûts directs (DA) *
                        </label>
                        <input
                            type="number"
                            min="0"
                            className={inputClass('rose')}
                            value={formData.couts_directs_da ?? ''}
                            onChange={e => handleChange('couts_directs_da', e.target.value)}
                            disabled={isLocked}
                            placeholder="0.00"
                        />
                    </div>
                </div>
            </div>

            {/* ── Section 4 : Période & Observations ── */}
            <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-50 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-slate-800 rounded-2xl flex items-center justify-center shadow-lg shadow-slate-100">
                        <Calendar className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Calendrier & Notes</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Période et remarques</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Mois *</label>
                        <select
                            className={inputClass('slate')}
                            value={formData.month || ''}
                            onChange={e => handleChange('month', e.target.value)}
                            disabled={isLocked}
                        >
                            {[...Array(12)].map((_, i) => (
                                <option key={i + 1} value={i + 1}>
                                    {new Date(0, i).toLocaleString('fr-FR', { month: 'long' })}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Année *</label>
                        <input
                            type="number"
                            className={inputClass('slate')}
                            value={formData.year || new Date().getFullYear()}
                            onChange={e => handleChange('year', e.target.value)}
                            disabled={isLocked}
                        />
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <Info size={14} className="text-slate-500" />
                            Observations
                        </label>
                        <input
                            type="text"
                            className={inputClass('slate')}
                            value={formData.observations || ''}
                            onChange={e => handleChange('observations', e.target.value)}
                            disabled={isLocked}
                            placeholder="Remarques éventuelles..."
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MaintenanceBilanForm;
