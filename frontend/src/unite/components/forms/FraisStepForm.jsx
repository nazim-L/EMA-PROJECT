import React, { useState } from 'react';
import { Save, X, PlusCircle, Building2 } from 'lucide-react';
import FormField from './FormField';

const FraisStepForm = ({ onSubmit, onCancel, existingRows = [] }) => {
    const [formData, setFormData] = useState({
        step_name: '',
        cadre_da: '',
        maitrise_da: '',
        execution_da: '',
        energie_facture_da: '',
        pieces_rechanges_da: '',
        petit_equipement_da: '',
        materiel_outillage_da: '',
        prestations_exterieures_da: '',
        produits_chimiques_da: '',
        reactifs_labo_da: '',
        carburants_lubrifiants_da: '',
        epi_da: '',
        quincaillerie_da: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        // Auto-fill logic if name matches an existing STEP
        if (name === 'step_name' && value.trim() !== '') {
            const match = existingRows.find(
                r => r.step_name.trim().toLowerCase() === value.trim().toLowerCase()
            );
            if (match) {
                setFormData(prev => ({
                    ...prev,
                    step_name: match.step_name,
                    cadre_da: match.cadre_da || '',
                    maitrise_da: match.maitrise_da || '',
                    execution_da: match.execution_da || '',
                    energie_facture_da: match.energie_facture_da || '',
                    pieces_rechanges_da: match.pieces_rechanges_da || '',
                    petit_equipement_da: match.petit_equipement_da || '',
                    materiel_outillage_da: match.materiel_outillage_da || '',
                    prestations_exterieures_da: match.prestations_exterieures_da || '',
                    produits_chimiques_da: match.produits_chimiques_da || '',
                    reactifs_labo_da: match.reactifs_labo_da || '',
                    carburants_lubrifiants_da: match.carburants_lubrifiants_da || '',
                    epi_da: match.epi_da || '',
                    quincaillerie_da: match.quincaillerie_da || '',
                }));
            }
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        // Send parsed data to parent
        onSubmit({
            step_name: formData.step_name,
            step_code: '',
            cadre_da: parseFloat(formData.cadre_da) || 0,
            maitrise_da: parseFloat(formData.maitrise_da) || 0,
            execution_da: parseFloat(formData.execution_da) || 0,
            energie_facture_da: parseFloat(formData.energie_facture_da) || 0,
            pieces_rechanges_da: parseFloat(formData.pieces_rechanges_da) || 0,
            petit_equipement_da: parseFloat(formData.petit_equipement_da) || 0,
            materiel_outillage_da: parseFloat(formData.materiel_outillage_da) || 0,
            prestations_exterieures_da: parseFloat(formData.prestations_exterieures_da) || 0,
            produits_chimiques_da: parseFloat(formData.produits_chimiques_da) || 0,
            reactifs_labo_da: parseFloat(formData.reactifs_labo_da) || 0,
            carburants_lubrifiants_da: parseFloat(formData.carburants_lubrifiants_da) || 0,
            epi_da: parseFloat(formData.epi_da) || 0,
            quincaillerie_da: parseFloat(formData.quincaillerie_da) || 0,
            isNew: true
        });
    };

    return (
        <form onSubmit={handleFormSubmit} className="space-y-6">
            {/* Identification STEP */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-emerald-100 rounded-lg">
                        <Building2 className="w-5 h-5 text-emerald-600" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">Identification de la STEP</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative">
                        <FormField
                            label="Nom de la Station d'épuration"
                            name="step_name"
                            value={formData.step_name}
                            onChange={handleChange}
                            required
                            placeholder="Tapez ou sélectionnez une STEP..."
                            list="step-list"
                            autoComplete="off"
                        />
                        <datalist id="step-list">
                            {existingRows.map((step, idx) => (
                                <option key={idx} value={step.step_name} />
                            ))}
                        </datalist>
                        {formData.step_name && existingRows.some(r => r.step_name.toLowerCase() === formData.step_name.toLowerCase()) && (
                            <div className="absolute right-3 top-[3.2rem] flex items-center gap-1.5 px-2 py-1 bg-emerald-100 text-emerald-700 rounded-md text-[10px] font-bold animate-pulse">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                STEP EXISTANTE
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Personnel & Energie */}
                <div className="space-y-6">
                    <div className="bg-blue-50/30 p-6 rounded-2xl border border-blue-100 shadow-sm">
                        <h3 className="text-md font-bold text-blue-800 mb-4 border-b border-blue-200 pb-2">1. Frais du personnel (DA)</h3>
                        <div className="space-y-4">
                            <FormField label="Cadre" name="cadre_da" type="number" value={formData.cadre_da} onChange={handleChange} step="0.01" />
                            <FormField label="Maîtrise" name="maitrise_da" type="number" value={formData.maitrise_da} onChange={handleChange} step="0.01" />
                            <FormField label="Exécution" name="execution_da" type="number" value={formData.execution_da} onChange={handleChange} step="0.01" />
                        </div>
                    </div>

                    <div className="bg-amber-50/30 p-6 rounded-2xl border border-amber-100 shadow-sm">
                        <h3 className="text-md font-bold text-amber-800 mb-4 border-b border-amber-200 pb-2">2. Frais d'énergie (DA)</h3>
                        <FormField label="Montant facture (Électricité et Gaz)" name="energie_facture_da" type="number" value={formData.energie_facture_da} onChange={handleChange} step="0.01" />
                    </div>

                    <div className="bg-indigo-50/30 p-6 rounded-2xl border border-indigo-100 shadow-sm">
                        <h3 className="text-md font-bold text-indigo-800 mb-4 border-b border-indigo-200 pb-2">4. Produits chimiques (DA)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField label="Produits traitement" name="produits_chimiques_da" type="number" value={formData.produits_chimiques_da} onChange={handleChange} step="0.01" />
                            <FormField label="Réactifs labo" name="reactifs_labo_da" type="number" value={formData.reactifs_labo_da} onChange={handleChange} step="0.01" />
                        </div>
                    </div>
                </div>

                {/* Maintenance & Autres */}
                <div className="space-y-6">
                    <div className="bg-orange-50/30 p-6 rounded-2xl border border-orange-100 shadow-sm">
                        <h3 className="text-md font-bold text-orange-800 mb-4 border-b border-orange-200 pb-2">3. Frais de maintenance (DA)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField label="Pièces de rechanges" name="pieces_rechanges_da" type="number" value={formData.pieces_rechanges_da} onChange={handleChange} step="0.01" />
                            <FormField label="Petit Équipements" name="petit_equipement_da" type="number" value={formData.petit_equipement_da} onChange={handleChange} step="0.01" />
                            <FormField label="Matériels et outillages" name="materiel_outillage_da" type="number" value={formData.materiel_outillage_da} onChange={handleChange} step="0.01" />
                            <FormField label="Prestations extérieures" name="prestations_exterieures_da" type="number" value={formData.prestations_exterieures_da} onChange={handleChange} step="0.01" />
                        </div>
                    </div>

                    <div className="bg-teal-50/30 p-6 rounded-2xl border border-teal-100 shadow-sm">
                        <h3 className="text-md font-bold text-teal-800 mb-4 border-b border-teal-200 pb-2">5. Autres frais d'exploitation (DA)</h3>
                        <div className="space-y-4">
                            <FormField label="Carburants et lubrifiants" name="carburants_lubrifiants_da" type="number" value={formData.carburants_lubrifiants_da} onChange={handleChange} step="0.01" />
                            <FormField label="EPI" name="epi_da" type="number" value={formData.epi_da} onChange={handleChange} step="0.01" />
                            <FormField label="Quincaillerie, robinetterie..." name="quincaillerie_da" type="number" value={formData.quincaillerie_da} onChange={handleChange} step="0.01" />
                        </div>
                    </div>
                </div>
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
                    <PlusCircle size={18} /> Ajouter au tableau
                </button>
            </div>
        </form>
    );
};

export default FraisStepForm;
