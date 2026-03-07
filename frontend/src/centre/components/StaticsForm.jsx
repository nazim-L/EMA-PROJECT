/**
 * Component for Creating or Updating Commune Statics.
 * 
 * Responsibilities:
 * - Render form fields for all static infrastructure data.
 * - Handle input changes.
 * - Calculate and display Taux de Raccordement preview.
 * - Submit data via props callback.
 */
import React, { useState, useEffect } from 'react';

const StaticsForm = ({ initialData, onSubmit, loading, calculateTaux }) => {
    const [formData, setFormData] = useState({
        secteur_assainissement: '',
        population_raccordee: 0,
        population_totale: 0,
        nombre_abonnes: 0,
        nombre_regards: 0,
        nombre_avaloirs: 0,
        nombre_fosses: 0,
        nombre_fosses_septiques: 0,
        nombre_dvo: 0,
        longueur_canalisations_visitable: 0,
        longueur_canalisations_non_visitable: 0,
        lineaire_gere_km: 0
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                secteur_assainissement: initialData.secteur_assainissement || '',
                population_raccordee: initialData.population_raccordee || 0,
                population_totale: initialData.population_totale || 0,
                nombre_abonnes: initialData.nombre_abonnes || 0,
                nombre_regards: initialData.nombre_regards || 0,
                nombre_avaloirs: initialData.nombre_avaloirs || 0,
                nombre_fosses: initialData.nombre_fosses || 0,
                nombre_fosses_septiques: initialData.nombre_fosses_septiques || 0,
                nombre_dvo: initialData.nombre_dvo || 0,
                longueur_canalisations_visitable: initialData.longueur_canalisations_visitable || 0,
                longueur_canalisations_non_visitable: initialData.longueur_canalisations_non_visitable || 0,
                lineaire_gere_km: initialData.lineaire_gere_km || 0
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const tauxPreview = calculateTaux(formData.population_raccordee, formData.population_totale);

    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">Infrastructure Data</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* General Info */}
                <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Secteur Assainissement</label>
                    <input type="text" name="secteur_assainissement" value={formData.secteur_assainissement} onChange={handleChange} className="w-full border p-2 rounded" />
                </div>

                {/* Population & Taux */}
                <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Pop. Totale</label>
                    <input type="number" name="population_totale" value={formData.population_totale} onChange={handleChange} className="w-full border p-2 rounded" />
                </div>
                <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Pop. Raccordée</label>
                    <input type="number" name="population_raccordee" value={formData.population_raccordee} onChange={handleChange} className="w-full border p-2 rounded" />
                </div>
                <div className="mb-2">
                    <label className="block text-sm font-medium mb-1 text-blue-600">Taux Raccordement (Preview)</label>
                    <input type="text" value={`${tauxPreview}%`} readOnly className="w-full border p-2 rounded bg-gray-100 font-bold text-blue-800" />
                </div>

                {/* Counts */}
                <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Nombre Abonnés</label>
                    <input type="number" name="nombre_abonnes" value={formData.nombre_abonnes} onChange={handleChange} className="w-full border p-2 rounded" />
                </div>
                <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Nombre Regards</label>
                    <input type="number" name="nombre_regards" value={formData.nombre_regards} onChange={handleChange} className="w-full border p-2 rounded" />
                </div>
                <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Nombre Avaloirs</label>
                    <input type="number" name="nombre_avaloirs" value={formData.nombre_avaloirs} onChange={handleChange} className="w-full border p-2 rounded" />
                </div>
                <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Nombre Fosses</label>
                    <input type="number" name="nombre_fosses" value={formData.nombre_fosses} onChange={handleChange} className="w-full border p-2 rounded" />
                </div>
                <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Nombre Fosses Septiques</label>
                    <input type="number" name="nombre_fosses_septiques" value={formData.nombre_fosses_septiques} onChange={handleChange} className="w-full border p-2 rounded" />
                </div>
                <div className="mb-2 border-t-2 md:border-t-0 pt-2 md:pt-0">
                    <label className="block text-sm font-medium mb-1">Nombre DVO</label>
                    <input type="number" name="nombre_dvo" value={formData.nombre_dvo} onChange={handleChange} className="w-full border p-2 rounded" />
                </div>

                {/* Canalisations */}
                <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Long. Visitable (ml)</label>
                    <input type="number" step="0.01" name="longueur_canalisations_visitable" value={formData.longueur_canalisations_visitable} onChange={handleChange} className="w-full border p-2 rounded" />
                </div>
                <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Long. Non Visitable (ml)</label>
                    <input type="number" step="0.01" name="longueur_canalisations_non_visitable" value={formData.longueur_canalisations_non_visitable} onChange={handleChange} className="w-full border p-2 rounded" />
                </div>
                <div className="mb-2 col-span-2">
                    <label className="block text-sm font-medium mb-1 text-indigo-700">Linéaire Géré (KM)</label>
                    <input type="number" step="0.01" name="lineaire_gere_km" value={formData.lineaire_gere_km} onChange={handleChange} className="w-full border p-2 rounded bg-indigo-50" />
                </div>
            </div>

            <div className="mt-6 flex justify-end">
                <button
                    type="submit"
                    disabled={loading}
                    className={`px-6 py-2 rounded text-white font-bold ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                >
                    {loading ? 'Saving...' : 'Save Statics'}
                </button>
            </div>
        </form>
    );
};

export default StaticsForm;
