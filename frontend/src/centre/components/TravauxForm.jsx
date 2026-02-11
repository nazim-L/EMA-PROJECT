import React, { useState, useEffect } from 'react';
import {
    Hammer,
    Construction,
    Layers,
    Building,
    Wallet,
    CheckCircle2,
    Save,
    Plus
} from 'lucide-react';

const TravauxForm = ({ data, onSave, isLocked, loading }) => {
    const [formData, setFormData] = useState({
        pose_conduites_ml: 0,
        regards_realises: 0,
        branchements_realises: 0,
        nature_prestation: '',
        organisme: '',
        montant: 0
    });

    useEffect(() => {
        if (data) {
            setFormData(prev => ({ ...prev, ...data }));
        } else {
            // Reset state if no data is provided
            setFormData({
                pose_conduites_ml: 0,
                regards_realises: 0,
                branchements_realises: 0,
                nature_prestation: '',
                organisme: '',
                montant: 0
            });
        }
    }, [data]);

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    const sectionTitleClasses = "text-sm font-black uppercase tracking-[0.2em] text-ona-green mb-8 flex items-center gap-3 ona-title border-l-4 border-ona-green pl-4";
    const labelClasses = "text-[11px] font-bold uppercase tracking-widest text-ona-gray mb-2 block px-1";
    const inputClasses = "w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3.5 text-ona-black font-bold focus:ring-4 focus:ring-ona-green/10 focus:border-ona-green outline-none transition-all disabled:opacity-50 disabled:bg-slate-100 placeholder:text-ona-gray/30";

    return (
        <form onSubmit={handleSubmit} className="space-y-12">
            {/* Section 1: Travaux de renouvellement et de réhabilitation */}
            <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-ona-green/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform"></div>

                <h3 className={sectionTitleClasses}>
                    <Hammer className="w-5 h-5" />
                    Travaux de Renouvellement et de Réhabilitation
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
                    <div className="space-y-1">
                        <label className={labelClasses}>Pose de Conduites (ml)</label>
                        <div className="relative">
                            <Layers className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                            <input
                                type="number"
                                step="0.01"
                                name="pose_conduites_ml"
                                value={formData.pose_conduites_ml}
                                onChange={handleChange}
                                disabled={isLocked || loading}
                                className={`${inputClasses} pl-12`}
                                placeholder="0.00"
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className={labelClasses}>Regards Réalisés (Unité)</label>
                        <div className="relative">
                            <Plus className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                            <input
                                type="number"
                                name="regards_realises"
                                value={formData.regards_realises}
                                onChange={handleChange}
                                disabled={isLocked || loading}
                                className={`${inputClasses} pl-12`}
                                placeholder="0"
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className={labelClasses}>Branchements Réalisés (Unité)</label>
                        <div className="relative">
                            <Construction className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                            <input
                                type="number"
                                name="branchements_realises"
                                value={formData.branchements_realises}
                                onChange={handleChange}
                                disabled={isLocked || loading}
                                className={`${inputClasses} pl-12`}
                                placeholder="0"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Section 2: Travaux de prestations */}
            <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-ona-green/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform"></div>

                <h3 className={sectionTitleClasses}>
                    <Wallet className="w-5 h-5" />
                    Travaux de Prestations
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
                    <div className="space-y-1">
                        <label className={labelClasses}>Nature de la Prestation</label>
                        <div className="relative">
                            <Hammer className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                            <input
                                type="text"
                                name="nature_prestation"
                                value={formData.nature_prestation}
                                onChange={handleChange}
                                placeholder="Ex: Maintenance, Nettoyage..."
                                disabled={isLocked || loading}
                                className={`${inputClasses} pl-12`}
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className={labelClasses}>Organisme</label>
                        <div className="relative">
                            <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                            <input
                                type="text"
                                name="organisme"
                                value={formData.organisme}
                                onChange={handleChange}
                                placeholder="Société ou Direction..."
                                disabled={isLocked || loading}
                                className={`${inputClasses} pl-12`}
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className={`${labelClasses} text-ona-green`}>Montant (DZD)</label>
                        <div className="relative">
                            <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-green opacity-30" />
                            <input
                                type="number"
                                step="0.01"
                                name="montant"
                                value={formData.montant}
                                onChange={handleChange}
                                disabled={isLocked || loading}
                                className={`${inputClasses} pl-12 border-ona-green/10 focus:border-ona-green font-black text-ona-green`}
                                placeholder="0.00"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {!isLocked && (
                <div className="flex justify-end pt-10">
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-ona-green hover:bg-green-700 text-white px-16 py-5 rounded-[1.5rem] font-black shadow-2xl shadow-green-700/25 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center gap-4 uppercase tracking-[0.2em] text-sm ona-title"
                    >
                        {loading ? <CheckCircle2 className="animate-spin w-5 h-5" /> : <Save className="w-5 h-5" />}
                        {loading ? 'SAUVEGARDE...' : 'Enregistrer les Travaux'}
                    </button>
                </div>
            )}
        </form>
    );
};

export default TravauxForm;
