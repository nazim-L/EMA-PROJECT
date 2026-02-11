/**
 * Page for Managing Static Infrastructure Data of a Commune.
 * 
 * Responsibilities:
 * - Hosted at /communes/{id}/statics
 * - uses useCommuneStatics hook to fetch data.
 * - Displays Summary view by default if data exists.
 * - Displays Form view if no data exists or user clicks 'Edit'.
 * - Handles Upsert submission.
 */
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCommuneStatics } from '../hooks/useCommuneStatics';
import StaticsForm from '../components/StaticsForm';
import StaticsSummary from '../components/StaticsSummary';

const CommuneStaticsPage = () => {
    const { id: communeId } = useParams();
    const navigate = useNavigate();
    const {
        statics,
        loading,
        error,
        fetchStatics,
        saveStatics,
        calculateTaux
    } = useCommuneStatics();

    const [isEditing, setIsEditing] = useState(false);
    const [successMessage, setSuccessMessage] = useState(null);

    // Fetch on mount
    useEffect(() => {
        if (communeId) {
            fetchStatics(communeId);
        }
    }, [communeId, fetchStatics]);

    // Determine view mode:
    // If loading: show spinner
    // If statics exists AND not editing: Show Summary
    // If no statics OR editing: Show Form

    const handleEditClick = () => {
        setIsEditing(true);
        setSuccessMessage(null);
    };

    const handleCancelEdit = () => {
        if (statics) {
            setIsEditing(false);
        } else {
            // If no data existed and they cancel creation, maybe go back?
            navigate('/communes');
        }
    };

    const handleSubmit = async (formData) => {
        const result = await saveStatics(communeId, formData);
        if (result.success) {
            setSuccessMessage('Infrastructure data saved successfully.');
            setIsEditing(false);
        }
    };

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <button
                onClick={() => navigate('/communes')}
                className="mb-4 text-gray-600 hover:text-gray-900 flex items-center"
            >
                ← Back to Communes
            </button>

            <h1 className="text-2xl font-bold mb-6">Commune Infrastructure Data</h1>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    Error: {error}
                </div>
            )}

            {successMessage && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
                    {successMessage}
                </div>
            )}

            {loading && !statics && <div className="text-center py-8">Loading infrastructure data...</div>}

            {!loading && (
                <>
                    {(statics && !isEditing) ? (
                        <StaticsSummary
                            data={statics}
                            onEdit={handleEditClick}
                        />
                    ) : (
                        <div className="bg-white rounded">
                            <div className="flex justify-between items-center mb-4 px-1">
                                <h2 className="text-lg font-semibold text-gray-700">
                                    {statics ? 'Edit Data' : 'Initialize Infrastructure Data'}
                                </h2>
                                {statics && (
                                    <button onClick={handleCancelEdit} className="text-gray-500 underline text-sm">Cancel Edit</button>
                                )}
                            </div>
                            <StaticsForm
                                initialData={statics}
                                onSubmit={handleSubmit}
                                loading={loading}
                                calculateTaux={calculateTaux}
                            />
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default CommuneStaticsPage;
