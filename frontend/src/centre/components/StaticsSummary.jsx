/**
 * Component to display a read-only summary of Commune Statics.
 * 
 * Responsibilities:
 * - Render static data in a clean, organized view.
 * - Show 'Edit' button to trigger the form mode.
 */
import React from 'react';

const StaticsSummary = ({ data, onEdit }) => {
    if (!data) return <div className="text-gray-500">No static data available.</div>;

    const InfoRow = ({ label, value }) => (
        <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600 font-medium">{label}</span>
            <span className="text-gray-900 font-bold">{value !== null && value !== undefined ? value : '-'}</span>
        </div>
    );

    return (
        <div className="bg-white p-6 rounded shadow-md">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-800">Infrastructure Summary</h3>
                <button
                    onClick={onEdit}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-1 rounded text-sm"
                >
                    Edit Data
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <h4 className="text-md font-semibold text-blue-600 mb-3 border-b">Population & Coverage</h4>
                    <InfoRow label="Pop. Totale" value={data.population_totale} />
                    <InfoRow label="Pop. Raccordée" value={data.population_raccordee} />
                    <InfoRow label="Taux Raccordement" value={`${data.taux_raccordement}%`} />
                    <InfoRow label="Abonnés" value={data.nombre_abonnes} />
                </div>

                <div>
                    <h4 className="text-md font-semibold text-green-600 mb-3 border-b">Network Stats</h4>
                    <InfoRow label="Linéaire Géré" value={`${data.lineaire_gere_km} km`} />
                    <InfoRow label="Long. Visitable" value={`${data.longueur_canalisations_visitable} ml`} />
                    <InfoRow label="Long. Non Visitable" value={`${data.longueur_canalisations_non_visitable} ml`} />
                </div>

                <div>
                    <h4 className="text-md font-semibold text-purple-600 mb-3 border-b">Assets Count</h4>
                    <InfoRow label="Regards" value={data.nombre_regards} />
                    <InfoRow label="Avaloirs" value={data.nombre_avaloirs} />
                    <InfoRow label="Fosses" value={data.nombre_fosses} />
                    <InfoRow label="Fosses Septiques" value={data.nombre_fosses_septiques} />
                    <InfoRow label="DVO" value={data.nombre_dvo} />
                </div>

                <div>
                    <h4 className="text-md font-semibold text-gray-600 mb-3 border-b">General</h4>
                    <InfoRow label="Secteur" value={data.secteur_assainissement} />
                    <InfoRow label="Updated At" value={new Date(data.updated_at).toLocaleDateString()} />
                </div>
            </div>
        </div>
    );
};

export default StaticsSummary;
