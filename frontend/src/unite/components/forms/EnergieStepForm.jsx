import React, { useState } from 'react';
import FormField from './FormField';
import { Save, X, Zap } from 'lucide-react';

const EnergieStepForm = ({ onSubmit, onCancel, initialData = null }) => {
    const [formData, setFormData] = useState(initialData || {
        station_epuration_name: '',
        pmd_kw: '',
        energie_active_kwh: '',
        energie_reactive_kvarh: '',
        pma_kw: '',
        rapport_q_p: '',
        montant_facture_da: '',
        taux_consommation_kwh_m3: '',
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const months = [
        { value: 1, label: 'Janvier' },
        { value: 2, label: 'Février' },
        { value: 3, label: 'Mars' },
        { value: 4, label: 'Avril' },
        { value: 5, label: 'Mai' },
        { value: 6, label: 'Juin' },
        { value: 7, label: 'Juillet' },
        { value: 8, label: 'Août' },
        { value: 9, label: 'Septembre' },
        { value: 10, label: 'Octobre' },
        { value: 11, label: 'Novembre' },
        { value: 12, label: 'Décembre' },
    ];

    return (
        <form onSubmit={handleFormSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Identification & Période */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-emerald-100 rounded-lg">
                        <Zap className="w-5 h-5 text-emerald-600" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">Identification & Période</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1">
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Station d'épuration</label>
                        <input
                            type="text"
                            name="station_epuration_name"
                            value={formData.station_epuration_name}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none bg-white font-medium"
                            placeholder="Nom de la station"
                        />
                    </div>
                    <FormField
                        label="Mois"
                        name="month"
                        type="select"
                        value={formData.month}
                        onChange={handleChange}
                        options={months}
                        required
                    />
                    <FormField
                        label="Année"
                        name="year"
                        type="number"
                        value={formData.year}
                        onChange={handleChange}
                        required
                        min="2020"
                        max="2030"
                    />
                </div>
            </div>

            {/* Metrics Énergétiques */}
            <div className="bg-blue-50/30 p-6 rounded-2xl border border-blue-100 shadow-sm transition-all hover:shadow-md">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-100 rounded-lg">
                        <Zap className="w-5 h-5 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">Mesures Énergétiques</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <FormField
                        label="PMD (KW)"
                        name="pmd_kw"
                        type="number"
                        step="0.01"
                        value={formData.pmd_kw}
                        onChange={handleChange}
                        required
                        placeholder="0.00"
                    />
                    <FormField
                        label="Énergie Active (KWh)"
                        name="energie_active_kwh"
                        type="number"
                        step="0.01"
                        value={formData.energie_active_kwh}
                        onChange={handleChange}
                        required
                        placeholder="0.00"
                    />
                    <FormField
                        label="Énergie Réactive (Kvarh)"
                        name="energie_reactive_kvarh"
                        type="number"
                        step="0.01"
                        value={formData.energie_reactive_kvarh}
                        onChange={handleChange}
                        required
                        placeholder="0.00"
                    />
                    <FormField
                        label="PMA (KW)"
                        name="pma_kw"
                        type="number"
                        step="0.01"
                        value={formData.pma_kw}
                        onChange={handleChange}
                        required
                        placeholder="0.00"
                    />
                </div>
            </div>

            {/* Analyse & Facturation */}
            <div className="bg-amber-50/30 p-6 rounded-2xl border border-amber-100 shadow-sm transition-all hover:shadow-md">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-amber-100 rounded-lg">
                        <Zap className="w-5 h-5 text-amber-600" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">Analyse & Facturation</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField
                        label="Rapport de puissance Q/P"
                        name="rapport_q_p"
                        type="number"
                        step="0.001"
                        value={formData.rapport_q_p}
                        onChange={handleChange}
                        placeholder="0.000"
                    />
                    <FormField
                        label="Montant Facture (DA)"
                        name="montant_facture_da"
                        type="number"
                        step="0.01"
                        value={formData.montant_facture_da}
                        onChange={handleChange}
                        required
                        placeholder="0.00"
                    />
                    <FormField
                        label="Taux Conso (KWh/m3)"
                        name="taux_consommation_kwh_m3"
                        type="number"
                        step="0.001"
                        value={formData.taux_consommation_kwh_m3}
                        onChange={handleChange}
                        placeholder="0.000"
                    />
                </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                <button
                    type="button"
                    onClick={onCancel}
                    className="group flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all active:scale-95"
                >
                    <X className="w-5 h-5 transition-transform group-hover:rotate-90 duration-300" />
                    Annuler
                </button>
                <button
                    type="submit"
                    className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all"
                >
                    <Save className="w-5 h-5" />
                    Enregistrer
                </button>
            </div>
        </form>
    );
};

export default EnergieStepForm;
