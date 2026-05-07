import React, { useState } from 'react';
import { Save, X, PlusCircle, Radio } from 'lucide-react';
import FormField from './FormField';

const FraisSrForm = ({ onSubmit, onCancel, existingRows = [] }) => {
    const [formData, setFormData] = useState({
        sr_name: '',
        frais_personnel_cadre: '',
        frais_personnel_maitrise: '',
        frais_personnel_execution: '',
        frais_energie: '',
        achats_pdr: '',
        achats_petit_equipement: '',
        achats_materiels_outillages: '',
        prestations_exterieures: '',
        carburants_lubrifiants: '',
        epi: '',
        quincaillerie: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        // Special handling for sr_name to auto-fill
        if (name === 'sr_name' && value.trim() !== '') {
            const match = existingRows.find(
                r => r.sr_name.trim().toLowerCase() === value.trim().toLowerCase()
            );
            if (match) {
                setFormData(prev => ({
                    ...prev,
                    sr_name: match.sr_name, // Keep the correct casing
                    frais_personnel_cadre: match.frais_personnel_cadre || '',
                    frais_personnel_maitrise: match.frais_personnel_maitrise || '',
                    frais_personnel_execution: match.frais_personnel_execution || '',
                    frais_energie: match.frais_energie || '',
                    achats_pdr: match.achats_pdr || '',
                    achats_petit_equipement: match.achats_petit_equipement || '',
                    achats_materiels_outillages: match.achats_materiels_outillages || '',
                    prestations_exterieures: match.prestations_exterieures || '',
                    carburants_lubrifiants: match.carburants_lubrifiants || '',
                    epi: match.epi || '',
                    quincaillerie: match.quincaillerie || '',
                }));
            }
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        onSubmit({
            sr_name: formData.sr_name,
            frais_personnel_cadre: parseFloat(formData.frais_personnel_cadre) || 0,
            frais_personnel_maitrise: parseFloat(formData.frais_personnel_maitrise) || 0,
            frais_personnel_execution: parseFloat(formData.frais_personnel_execution) || 0,
            frais_energie: parseFloat(formData.frais_energie) || 0,
            achats_pdr: parseFloat(formData.achats_pdr) || 0,
            achats_petit_equipement: parseFloat(formData.achats_petit_equipement) || 0,
            achats_materiels_outillages: parseFloat(formData.achats_materiels_outillages) || 0,
            prestations_exterieures: parseFloat(formData.prestations_exterieures) || 0,
            carburants_lubrifiants: parseFloat(formData.carburants_lubrifiants) || 0,
            epi: parseFloat(formData.epi) || 0,
            quincaillerie: parseFloat(formData.quincaillerie) || 0,
            isNew: true
        });
    };

    return (
        <form onSubmit={handleFormSubmit} className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
            {/* Identification SR */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-emerald-100 rounded-lg">
                        <Radio className="w-5 h-5 text-emerald-600" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">Identification de la SR</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative">
                        <FormField
                            label="Nom de la Station de Relevage"
                            name="sr_name"
                            value={formData.sr_name}
                            onChange={handleChange}
                            required
                            placeholder="Tapez ou sélectionnez une SR..."
                            list="sr-list"
                            autoComplete="off"
                        />
                        <datalist id="sr-list">
                            {existingRows.map((sr, idx) => (
                                <option key={idx} value={sr.sr_name} />
                            ))}
                        </datalist>
                        {formData.sr_name && existingRows.some(r => r.sr_name.toLowerCase() === formData.sr_name.toLowerCase()) && (
                            <div className="absolute right-3 top-[3.2rem] flex items-center gap-1.5 px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-[10px] font-bold animate-pulse">
                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                SR EXISTANTE
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Personnel & Energie */}
                <div className="space-y-6">
                    <div className="bg-emerald-50/30 p-6 rounded-2xl border border-emerald-100 shadow-sm">
                        <h3 className="text-md font-bold text-emerald-800 mb-4 border-b border-emerald-200 pb-2">1. Frais du personnel (DA)</h3>
                        <div className="space-y-4">
                            <FormField label="Cadre" name="frais_personnel_cadre" type="number" value={formData.frais_personnel_cadre} onChange={handleChange} step="0.01" />
                            <FormField label="Maîtrise" name="frais_personnel_maitrise" type="number" value={formData.frais_personnel_maitrise} onChange={handleChange} step="0.01" />
                            <FormField label="Exécution" name="frais_personnel_execution" type="number" value={formData.frais_personnel_execution} onChange={handleChange} step="0.01" />
                        </div>
                    </div>

                    <div className="bg-yellow-50/30 p-6 rounded-2xl border border-yellow-100 shadow-sm">
                        <h3 className="text-md font-bold text-yellow-800 mb-4 border-b border-yellow-200 pb-2">2. Frais d'énergie (DA)</h3>
                        <FormField label="Montant facture (Électricité et Gaz)" name="frais_energie" type="number" value={formData.frais_energie} onChange={handleChange} step="0.01" />
                    </div>
                </div>

                {/* Maintenance & Autres */}
                <div className="space-y-6">
                    <div className="bg-blue-50/30 p-6 rounded-2xl border border-blue-100 shadow-sm">
                        <h3 className="text-md font-bold text-blue-800 mb-4 border-b border-blue-200 pb-2">3. Frais de maintenance (DA)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField label="Pièces de rechanges" name="achats_pdr" type="number" value={formData.achats_pdr} onChange={handleChange} step="0.01" />
                            <FormField label="Petit Équipements" name="achats_petit_equipement" type="number" value={formData.achats_petit_equipement} onChange={handleChange} step="0.01" />
                            <FormField label="Matériels et outillages" name="achats_materiels_outillages" type="number" value={formData.achats_materiels_outillages} onChange={handleChange} step="0.01" />
                            <FormField label="Prestations extérieures" name="prestations_exterieures" type="number" value={formData.prestations_exterieures} onChange={handleChange} step="0.01" />
                        </div>
                    </div>

                    <div className="bg-amber-50/30 p-6 rounded-2xl border border-amber-100 shadow-sm">
                        <h3 className="text-md font-bold text-amber-800 mb-4 border-b border-amber-200 pb-2">4. Autres frais d'exploitation (DA)</h3>
                        <div className="space-y-4">
                            <FormField label="Carburants et lubrifiants" name="carburants_lubrifiants" type="number" value={formData.carburants_lubrifiants} onChange={handleChange} step="0.01" />
                            <FormField label="EPI" name="epi" type="number" value={formData.epi} onChange={handleChange} step="0.01" />
                            <FormField label="Quincaillerie, robinetterie..." name="quincaillerie" type="number" value={formData.quincaillerie} onChange={handleChange} step="0.01" />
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

export default FraisSrForm;
