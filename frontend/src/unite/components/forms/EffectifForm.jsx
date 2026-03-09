import React, { useState } from 'react';
import { Save, X, Users, Building2, MapPin, Activity } from 'lucide-react';
import FormField from './FormField';

const SiteSection = ({ title, icon: Icon, colorClass, prefix, formData, handleChange }) => (
    <div className={`p-6 rounded-2xl border ${colorClass} shadow-sm transition-all hover:shadow-md`}>
        <div className="flex items-center gap-3 mb-6">
            <div className={`p-2 rounded-lg ${colorClass.split(' ')[0].replace('border-', 'bg-').replace('/30', '')}`}>
                <Icon className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">{title}</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField label="Cadre" name={`${prefix}_cadre`} type="number" value={formData[`${prefix}_cadre`]} onChange={handleChange} min="0" />
            <FormField label="Maîtrise" name={`${prefix}_maitrise`} type="number" value={formData[`${prefix}_maitrise`]} onChange={handleChange} min="0" />
            <FormField label="Exécution" name={`${prefix}_execution`} type="number" value={formData[`${prefix}_execution`]} onChange={handleChange} min="0" />
        </div>
    </div>
);

const EffectifForm = ({ onSubmit, onCancel, initialData = null }) => {
    // Initial state based on the type being edited or new
    const [formData, setFormData] = useState(initialData || {
        type: 'permanent',
        siege_cadre: 0,
        siege_maitrise: 0,
        siege_execution: 0,
        step_cadre: 0,
        step_maitrise: 0,
        step_execution: 0,
        centres_cadre: 0,
        centres_maitrise: 0,
        centres_execution: 0,
        sr_cadre: 0,
        sr_maitrise: 0,
        sr_execution: 0,
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        // Parse all numeric fields
        const parsedData = { ...formData };
        Object.keys(parsedData).forEach(key => {
            if (key !== 'type' && key !== 'label' && key !== 'total_row') {
                parsedData[key] = parseInt(parsedData[key]) || 0;
            }
        });
        onSubmit(parsedData);
    };

    const types = [
        { value: 'permanent', label: 'Effectifs Permanents (ONA)' },
        { value: 'daip', label: 'DAIP' },
        { value: 'cta', label: 'CTA' },
    ];



    return (
        <form onSubmit={handleFormSubmit} className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header & Type Selection */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-100 rounded-lg">
                            <Users className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">Type de Contrat</h3>
                            <p className="text-xs text-slate-500 font-medium">Sélectionnez la catégorie d'employés</p>
                        </div>
                    </div>
                    <div className="w-full md:w-72">
                        <select
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none bg-white font-bold text-slate-700 shadow-sm"
                        >
                            {types.map(t => (
                                <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <SiteSection title="Siège de l'unité" icon={Building2} colorClass="bg-blue-50/30 border-blue-100 text-blue-600" prefix="siege" formData={formData} handleChange={handleChange} />
                <SiteSection title="Stations d'épuration (STEP)" icon={Activity} colorClass="bg-amber-50/30 border-amber-100 text-amber-600" prefix="step" formData={formData} handleChange={handleChange} />
                <SiteSection title="Centres" icon={MapPin} colorClass="bg-orange-50/30 border-orange-100 text-orange-600" prefix="centres" formData={formData} handleChange={handleChange} />
                <SiteSection title="Stations de relevage (SR)" icon={Activity} colorClass="bg-indigo-50/30 border-indigo-100 text-indigo-600" prefix="sr" formData={formData} handleChange={handleChange} />
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-slate-200">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-6 py-2.5 rounded-xl text-slate-600 font-semibold hover:bg-slate-100 transition-colors flex items-center gap-2"
                >
                    <X size={18} /> Annuler
                </button>
                <button
                    type="submit"
                    className="px-8 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2"
                >
                    <Save size={18} /> Valider pour le tableau
                </button>
            </div>
        </form>
    );
};

export default EffectifForm;
