import React from 'react';
import { Building2, MapPin, Wrench, Layers, Package, Hash, FileText, AlertTriangle } from 'lucide-react';

const OUVRAGES = [
    'Génie Civil',
    'Équipements électriques',
    'Équipements mécaniques',
    'Réseau de refoulement',
    'Réseau gravitaire',
    'Armoires et tableaux',
    'Groupe électrogène',
    'Robinetterie',
    'Instrumentation',
    'Ventilation',
    'Autres',
];

const ETATS = [
    { value: 'Bon', label: '✅ Bon état', color: 'emerald' },
    { value: 'À surveiller', label: '⚠️ À surveiller', color: 'amber' },
    { value: 'Critique', label: '🔴 Critique', color: 'red' },
    { value: 'Hors service', label: '⛔ Hors service', color: 'slate' },
];

const inputClass = (accent = 'violet') =>
    `w-full bg-white border-2 border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold
     focus:border-${accent}-500 focus:ring-4 focus:ring-${accent}-500/10 transition-all
     outline-none shadow-sm disabled:bg-slate-50 disabled:text-slate-400`;

const SrDiagnosticForm = ({ formData, setFormData, isLocked, stations = [] }) => {
    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleStationChange = (value) => {
        const station = stations.find(s => s.id === parseInt(value));
        setFormData(prev => ({
            ...prev,
            u2_sr_statique_id: value,
            nom_sr: station?.nom_sr || prev.nom_sr || '',
            commune: station?.commune || prev.commune || '',
            adresse: station?.localisation || prev.adresse || '',
        }));
    };

    return (
        <div className="space-y-8 p-2 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* ── Section 1 : Identification ── */}
            <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 shadow-inner">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-violet-600 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-100">
                        <Building2 className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Identification</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Station de relevage et localisation</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Station Dropdown */}
                    <div className="space-y-3 md:col-span-2">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <Building2 size={14} className="text-violet-500" />
                            Station de Relevage *
                        </label>
                        <select
                            className={inputClass('violet')}
                            value={formData.u2_sr_statique_id || ''}
                            onChange={e => handleStationChange(e.target.value)}
                            disabled={isLocked || !!formData.id}
                        >
                            <option value="">— Sélectionner une station —</option>
                            {stations.map(s => (
                                <option key={s.id} value={s.id}>{s.nom_sr}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <MapPin size={14} className="text-violet-400" />
                            Commune
                        </label>
                        <input
                            type="text"
                            className={inputClass('violet')}
                            value={formData.commune || ''}
                            onChange={e => handleChange('commune', e.target.value)}
                            disabled={isLocked}
                            placeholder="Commune..."
                        />
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <MapPin size={14} className="text-violet-400" />
                            Adresse
                        </label>
                        <input
                            type="text"
                            className={inputClass('violet')}
                            value={formData.adresse || ''}
                            onChange={e => handleChange('adresse', e.target.value)}
                            disabled={isLocked}
                            placeholder="Adresse / localisation..."
                        />
                    </div>
                </div>
            </div>

            {/* ── Section 2 : Ouvrage & Équipement ── */}
            <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-50 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-100">
                        <Layers className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Ouvrage & Équipement</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Type d'ouvrage, équipement et quantité</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Ouvrage Dropdown (Now labeled Équipement) */}
                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <Wrench size={14} className="text-blue-500" />
                            Équipement *
                        </label>
                        <select
                            className={inputClass('blue')}
                            value={formData.ouvrage || ''}
                            onChange={e => handleChange('ouvrage', e.target.value)}
                            disabled={isLocked}
                        >
                            <option value="">— Type d'équipement —</option>
                            {OUVRAGES.map(o => (
                                <option key={o} value={o}>{o}</option>
                            ))}
                        </select>
                    </div>

                    {/* Équipement Input (Now labeled Ouvrage) */}
                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <Package size={14} className="text-blue-500" />
                            Ouvrage *
                        </label>
                        <input
                            type="text"
                            className={inputClass('blue')}
                            value={formData.equipement || ''}
                            onChange={e => handleChange('equipement', e.target.value)}
                            disabled={isLocked}
                            placeholder="Ex: Pompe centrifuge, Tableau HT..."
                        />
                    </div>

                    {/* Quantité */}
                    <div className="space-y-3">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <Hash size={14} className="text-blue-500" />
                            Quantité *
                        </label>
                        <input
                            type="number"
                            min="0"
                            className={inputClass('blue')}
                            value={formData.quantite ?? ''}
                            onChange={e => handleChange('quantite', e.target.value)}
                            disabled={isLocked}
                            placeholder="0"
                        />
                    </div>
                </div>
            </div>

            {/* ── Section 3 : Caractéristiques / Marque ── */}
            <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-50 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-amber-500 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-100">
                        <FileText className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Caractéristiques Techniques / Marque</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Spécifications, modèle, marque, numéro de série</p>
                    </div>
                </div>

                <div className="space-y-3">
                    <textarea
                        rows={4}
                        className={`w-full bg-white border-2 border-slate-100 rounded-2xl py-4 px-5 text-sm font-medium
                            focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10 transition-all
                            outline-none shadow-sm resize-none disabled:bg-slate-50 disabled:text-slate-400`}
                        value={formData.caracteristiques_marque || ''}
                        onChange={e => handleChange('caracteristiques_marque', e.target.value)}
                        disabled={isLocked}
                        placeholder="Ex: Marque GRUNDFOS — Modèle CR 32-3 — SN: 123456 — Puissance: 7.5 kW — Débit: 30 m³/h..."
                    />
                </div>
            </div>

            {/* ── Section 4 : État Détaillé ── */}
            <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-50 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-rose-500 rounded-2xl flex items-center justify-center shadow-lg shadow-rose-100">
                        <AlertTriangle className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">État Détaillé</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Évaluation de l'état actuel de l'équipement</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {ETATS.map(({ value, label, color }) => {
                        const isSelected = formData.etat_detaille === value;
                        const colorMap = {
                            emerald: isSelected
                                ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-200'
                                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50',
                            amber: isSelected
                                ? 'bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-200'
                                : 'border-amber-200 text-amber-700 hover:bg-amber-50',
                            red: isSelected
                                ? 'bg-red-500 border-red-500 text-white shadow-lg shadow-red-200'
                                : 'border-red-200 text-red-700 hover:bg-red-50',
                            slate: isSelected
                                ? 'bg-slate-600 border-slate-600 text-white shadow-lg shadow-slate-200'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50',
                        };
                        return (
                            <button
                                key={value}
                                type="button"
                                disabled={isLocked}
                                onClick={() => handleChange('etat_detaille', value)}
                                className={`p-5 rounded-2xl border-2 font-black text-sm transition-all duration-200 text-center
                                    ${colorMap[color]}
                                    ${isLocked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
                                `}
                            >
                                {label}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default SrDiagnosticForm;
