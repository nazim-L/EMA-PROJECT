import React, { useState, useEffect } from 'react';
import {
    ClipboardList,
    AlertTriangle,
    Settings,
    Droplets,
    BarChart3,
    Save,
    Info
} from 'lucide-react';

const InterventionsForm = ({ data, onSave, isLocked, loading }) => {
    const [formData, setFormData] = useState({
        nb_reclamations_total: 0,
        nature_reclamations: '',
        nb_reclamations_traitees: 0,
        nb_reclamations_non_traitees: 0,
        nb_obstructions: 0,
        nb_debordements: 0,
        nb_obstructions_traitees: 0,
        nb_debordements_traitees: 0,
        nb_interventions_preventives: 0,
        nb_interventions_curatives: 0,
        lineaire_gere_km: 0,
        lineaire_reseau_cure_ml: 0,
        taux_curage: 0,
        nb_regards_cures: 0,
        nb_avaloirs_cures: 0,
        caniveaux_cures_ml: 0,
        volume_collecte_m3: 0,
        dechets_evacues_m3: 0
    });

    useEffect(() => {
        if (data) {
            setFormData(prev => ({ ...prev, ...data }));
        } else {
            // Reset state if no data is provided (fixes state leak when switching communes)
            setFormData({
                nb_reclamations_total: 0,
                nature_reclamations: '',
                nb_reclamations_traitees: 0,
                nb_reclamations_non_traitees: 0,
                nb_obstructions: 0,
                nb_debordements: 0,
                nb_obstructions_traitees: 0,
                nb_debordements_traitees: 0,
                nb_interventions_preventives: 0,
                nb_interventions_curatives: 0,
                lineaire_gere_km: 0,
                lineaire_reseau_cure_ml: 0,
                taux_curage: 0,
                nb_regards_cures: 0,
                nb_avaloirs_cures: 0,
                caniveaux_cures_ml: 0,
                volume_collecte_m3: 0,
                dechets_evacues_m3: 0
            });
        }
    }, [data]);

    // Auto-calculate Taux de Curage
    useEffect(() => {
        const ml_cure = parseFloat(formData.lineaire_reseau_cure_ml) || 0;
        const km_gere = parseFloat(formData.lineaire_gere_km) || 0;

        if (km_gere > 0) {
            const taux = (ml_cure / (km_gere * 1000)) * 100;
            setFormData(prev => ({ ...prev, taux_curage: parseFloat(taux.toFixed(2)) }));
        } else {
            setFormData(prev => ({ ...prev, taux_curage: 0 }));
        }
    }, [formData.lineaire_reseau_cure_ml, formData.lineaire_gere_km]);

    // Auto-calculate Réclamations Non Traitées
    useEffect(() => {
        const total = parseFloat(formData.nb_reclamations_total) || 0;
        const traitees = parseFloat(formData.nb_reclamations_traitees) || 0;

        // Ensure non_traitees is not negative
        const nonTraitees = Math.max(0, total - traitees);

        setFormData(prev => ({ ...prev, nb_reclamations_non_traitees: nonTraitees }));
    }, [formData.nb_reclamations_total, formData.nb_reclamations_traitees]);


    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = { ...formData };
        if (payload.nature_reclamations === '') {
            payload.nature_reclamations = null;
        }
        onSave(payload);
    };

    const sectionTitleClasses = "text-sm font-black uppercase tracking-[0.2em] text-ona-green mb-6 flex items-center gap-3 ona-title border-l-4 border-ona-green pl-4";
    const labelClasses = "text-[11px] font-bold uppercase tracking-widest text-ona-gray mb-2 block px-1";
    const inputClasses = "w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3.5 text-ona-black font-bold focus:ring-4 focus:ring-ona-green/10 focus:border-ona-green outline-none transition-all disabled:opacity-50 disabled:bg-slate-100 placeholder:text-ona-gray/30";

    return (
        <form onSubmit={handleSubmit} className="space-y-12">
            {/* Section 1: Réclamations */}
            <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm">
                <h3 className={sectionTitleClasses}>
                    <ClipboardList className="w-5 h-5" />
                    Réclamations
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="space-y-1">
                        <label className={labelClasses}>Total (Traitées + Non)</label>
                        <input type="number" name="nb_reclamations_total" value={formData.nb_reclamations_total} onChange={handleChange} disabled={isLocked || loading} className={inputClasses} />
                    </div>
                    <div className="space-y-1">
                        <label className={labelClasses}>Nature des Réclamations</label>
                        <select
                            name="nature_reclamations"
                            value={formData.nature_reclamations}
                            onChange={handleChange}
                            disabled={isLocked || loading}
                            className={inputClasses}
                        >
                            <option value="">Sélectionner...</option>
                            <option value="public">Public</option>
                            <option value="prive">Privé</option>
                            <option value="prive_public">Public/Privé</option>
                        </select>
                    </div>
                    <div className="space-y-1 text-ona-green">
                        <label className={labelClasses}>Réclamations Traitées</label>
                        <input type="number" name="nb_reclamations_traitees" value={formData.nb_reclamations_traitees} onChange={handleChange} disabled={isLocked || loading} className={`${inputClasses} border-ona-green/20 focus:border-ona-green`} />
                    </div>
                    <div className="space-y-1 text-ona-red">
                        <label className={labelClasses}>Réclamations Non Traitées</label>
                        <input
                            type="number"
                            name="nb_reclamations_non_traitees"
                            value={formData.nb_reclamations_non_traitees}
                            readOnly
                            className={`${inputClasses} border-ona-red/20 text-ona-red bg-slate-100 cursor-not-allowed`}
                        />
                    </div>
                </div>
            </div>

            {/* Section 2: Incidents Survenus */}
            <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm">
                <h3 className={sectionTitleClasses}>
                    <AlertTriangle className="w-5 h-5" />
                    Incidents Survenus
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="space-y-1">
                        <label className={labelClasses}>Nb d'Obstructions</label>
                        <input type="number" name="nb_obstructions" value={formData.nb_obstructions} onChange={handleChange} disabled={isLocked || loading} className={inputClasses} />
                    </div>
                    <div className="space-y-1">
                        <label className={labelClasses}>Nb de Débordements</label>
                        <input type="number" name="nb_debordements" value={formData.nb_debordements} onChange={handleChange} disabled={isLocked || loading} className={inputClasses} />
                    </div>
                    <div className="space-y-1 text-ona-green">
                        <label className={labelClasses}>Obstructions Traitées</label>
                        <input type="number" name="nb_obstructions_traitees" value={formData.nb_obstructions_traitees} onChange={handleChange} disabled={isLocked || loading} className={`${inputClasses} border-ona-green/20`} />
                    </div>
                    <div className="space-y-1 text-ona-green">
                        <label className={labelClasses}>Débordements Traités</label>
                        <input type="number" name="nb_debordements_traitees" value={formData.nb_debordements_traitees} onChange={handleChange} disabled={isLocked || loading} className={`${inputClasses} border-ona-green/20`} />
                    </div>
                </div>
            </div>

            {/* Section 3: Indicateurs d'Exploitation */}
            <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm">
                <h3 className={sectionTitleClasses}>
                    <Settings className="w-5 h-5" />
                    Indicateurs d'Exploitation
                </h3>

                <div className="space-y-8">
                    {/* Interventions */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 bg-slate-50/50 p-6 rounded-2xl">
                        <div className="space-y-1">
                            <label className={labelClasses}>Interventions Préventives</label>
                            <input type="number" name="nb_interventions_preventives" value={formData.nb_interventions_preventives} onChange={handleChange} disabled={isLocked || loading} className={inputClasses} />
                        </div>
                        <div className="space-y-1">
                            <label className={labelClasses}>Interventions Curatives</label>
                            <input type="number" name="nb_interventions_curatives" value={formData.nb_interventions_curatives} onChange={handleChange} disabled={isLocked || loading} className={inputClasses} />
                        </div>
                    </div>

                    {/* Curage */}
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
                        <div className="space-y-1">
                            <label className={`${labelClasses} text-ona-green`}>Linéaire Géré (KM)</label>
                            <input type="number" step="0.01" name="lineaire_gere_km" value={formData.lineaire_gere_km} onChange={handleChange} disabled={isLocked || loading} className={`${inputClasses} border-ona-green/30`} />
                        </div>
                        <div className="space-y-1">
                            <label className={labelClasses}>Réseau Curé (ML)</label>
                            <input type="number" step="0.1" name="lineaire_reseau_cure_ml" value={formData.lineaire_reseau_cure_ml} onChange={handleChange} disabled={isLocked || loading} className={inputClasses} />
                        </div>
                        <div className="space-y-1">
                            <label className={labelClasses}>Taux de Curage (%)</label>
                            <div className="relative">
                                <input type="number" value={formData.taux_curage} readOnly className={`${inputClasses} bg-slate-100 cursor-not-allowed text-ona-green`} />
                                <BarChart3 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-green opacity-40" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className={labelClasses}>Regards Curés</label>
                            <input type="number" name="nb_regards_cures" value={formData.nb_regards_cures} onChange={handleChange} disabled={isLocked || loading} className={inputClasses} />
                        </div>
                        <div className="space-y-1">
                            <label className={labelClasses}>Avaloirs Curés</label>
                            <input type="number" name="nb_avaloirs_cures" value={formData.nb_avaloirs_cures} onChange={handleChange} disabled={isLocked || loading} className={inputClasses} />
                        </div>
                        <div className="space-y-1">
                            <label className={labelClasses}>Caniveaux (ML)</label>
                            <input type="number" name="caniveaux_cures_ml" value={formData.caniveaux_cures_ml} onChange={handleChange} disabled={isLocked || loading} className={inputClasses} />
                        </div>
                    </div>

                    {/* Volumes */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100 pt-8">
                        <div className="space-y-1">
                            <label className={labelClasses}>Volume Collecté (m³)</label>
                            <div className="relative">
                                <Droplets className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ona-gray opacity-30" />
                                <input type="number" step="0.01" name="volume_collecte_m3" value={formData.volume_collecte_m3} onChange={handleChange} disabled={isLocked || loading} className={`${inputClasses} pl-12`} />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className={labelClasses}>Déchets Évacués (m³)</label>
                            <div className="relative">
                                <Info className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ona-gray opacity-30" />
                                <input type="number" step="0.01" name="dechets_evacues_m3" value={formData.dechets_evacues_m3} onChange={handleChange} disabled={isLocked || loading} className={`${inputClasses} pl-12`} />
                            </div>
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
                        {loading ? <Save className="animate-spin w-5 h-5" /> : <Save className="w-5 h-5" />}
                        {loading ? 'Traitement...' : 'Enregistrer le Rapport'}
                    </button>
                </div>
            )}
        </form>
    );
};

export default InterventionsForm;
