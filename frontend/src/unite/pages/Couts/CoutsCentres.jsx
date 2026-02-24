import React, { useState, useEffect } from 'react';
import { DollarSign, AlertCircle, X, Save, Building2 } from 'lucide-react';
import { useU2Api } from '../../hooks/useU2Api';
import { useUnite } from '../../context/UniteContext';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import FormField from '../../components/forms/FormField';

const CoutsCentres = () => {
    const { filters, isRecordLocked, canModifyRecord } = useUnite();
    const { data, loading, error, fetchData, clearError } = useU2Api('U2CoutsCentres');
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [formData, setFormData] = useState({});
    const [saveLoading, setSaveLoading] = useState(false);

    useEffect(() => {
        fetchData(filters);
    }, [filters, fetchData]);

    useEffect(() => {
        if (selectedRecord) {
            setFormData(selectedRecord);
        }
    }, [selectedRecord]);

    const handleStatusChange = (newStatus) => {
        fetchData(filters);
        setSelectedRecord(prev => prev ? { ...prev, status: newStatus } : null);
    };

    const handleFieldChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        // TODO: Implement save logic via API (only L2 fields)
        setSaveLoading(true);
        try {
            // await uniteApi.completeCoutsCentres(selectedRecord.id, formData);
            alert('✅ Données complétées sauvegardées');
            fetchData(filters);
        } catch (err) {
            alert('❌ Erreur lors de la sauvegarde');
        } finally {
            setSaveLoading(false);
        }
    };

    const isLocked = selectedRecord ? isRecordLocked(selectedRecord.status) : false;
    const canEdit = selectedRecord ? canModifyRecord(selectedRecord.status) : false;

    // Table columns
    const columns = [
        {
            key: 'centre_name',
            label: 'Centre',
            render: (value, row) => (
                <span className="font-semibold text-slate-900">
                    {value || `Centre #${row.centre_id}`}
                </span>
            ),
        },
        {
            key: 'month',
            label: 'Période',
            render: (value, row) => (
                <span className="text-slate-600">
                    {row.month}/{row.year}
                </span>
            ),
        },
        {
            key: 'total_cout',
            label: 'Coût Total',
            render: (value) => (
                <span className="font-bold text-emerald-600">
                    {value ? `${value.toLocaleString()} DH` : 'N/A'}
                </span>
            ),
        },
        {
            key: 'status',
            label: 'Statut',
            render: (value) => <StatusBadge status={value} />,
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <header className="bg-white p-10 border-b border-slate-200 shadow-sm">
                <div className="flex items-center gap-5">
                    <div className="bg-emerald-500 p-3 rounded-2xl shadow-lg">
                        <DollarSign className="text-white w-8 h-8" strokeWidth={2.5} />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                            Coûts <span className="text-emerald-500">Centres</span>
                        </h1>
                        <p className="text-slate-600 font-medium text-lg mt-1">
                            Complétion et validation des coûts d'exploitation
                        </p>
                    </div>
                </div>
            </header>

            <div className="p-10">
                <div className="grid grid-cols-12 gap-6">
                    {/* Left: Data Table */}
                    <div className={selectedRecord ? 'col-span-7' : 'col-span-12'}>
                        {/* Error Display */}
                        {error && (
                            <div className="bg-white border-l-[6px] border-red-500 text-red-700 p-6 rounded-2xl shadow-lg flex justify-between items-center mb-6">
                                <div className="flex items-center gap-4">
                                    <div className="bg-red-100 p-2 rounded-xl">
                                        <AlertCircle className="w-6 h-6" strokeWidth={2.5} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm uppercase tracking-wider mb-1">Erreur</h4>
                                        <span className="font-semibold">{error}</span>
                                    </div>
                                </div>
                                <button onClick={clearError} className="p-2 hover:bg-red-50 rounded-xl transition-colors">
                                    <X className="w-5 h-5" strokeWidth={2.5} />
                                </button>
                            </div>
                        )}

                        {/* Loading State */}
                        {loading && (
                            <div className="bg-white rounded-3xl p-20 text-center border-2 border-slate-200">
                                <div className="animate-spin w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                                <p className="text-xl font-bold text-slate-600">Chargement des données...</p>
                            </div>
                        )}

                        {/* Data Table */}
                        {!loading && (
                            <DataTable
                                data={data}
                                columns={columns}
                                onSelectRow={setSelectedRecord}
                                rowStatusAccessor="status"
                                selectedRowId={selectedRecord?.id}
                                pageSize={10}
                            />
                        )}
                    </div>

                    {/* Right: Detail Panel */}
                    {selectedRecord && (
                        <div className="col-span-5">
                            <RecordDetailPanel
                                record={selectedRecord}
                                onClose={() => setSelectedRecord(null)}
                                onStatusChange={handleStatusChange}
                                model="U2CoutsCentres"
                                isLocked={isLocked}
                            >
                                {/* L1 Data (Read-Only) */}
                                <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 mb-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <Building2 className="w-5 h-5 text-blue-600" />
                                        <h4 className="text-lg font-black text-blue-900">
                                            Données remontées (Niveau Centre)
                                        </h4>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="grid grid-cols-2 gap-3">
                                            <FormField
                                                label="Centre"
                                                value={formData.centre_name || `Centre #${formData.centre_id}`}
                                                isLocked={true}
                                                readOnly={true}
                                            />
                                            <FormField
                                                label="Période"
                                                value={`${formData.month}/${formData.year}`}
                                                isLocked={true}
                                                readOnly={true}
                                            />
                                        </div>

                                        <FormField
                                            label="Coût Total (L1)"
                                            type="number"
                                            value={formData.total_cout || ''}
                                            isLocked={true}
                                            readOnly={true}
                                        />

                                        <FormField
                                            label="Observations (L1)"
                                            type="textarea"
                                            value={formData.observations_l1 || 'Aucune observation'}
                                            isLocked={true}
                                            readOnly={true}
                                        />
                                    </div>

                                    <p className="text-xs text-blue-700 mt-4 italic">
                                        📌 Ces données proviennent du niveau Centre et ne peuvent pas être modifiées
                                    </p>
                                </div>

                                {/* L2 Data (Editable if not locked) */}
                                <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <DollarSign className="w-5 h-5 text-emerald-600" />
                                        <h4 className="text-lg font-black text-emerald-900">
                                            Complétion Unité (Niveau L2)
                                        </h4>
                                    </div>

                                    <div className="space-y-4">
                                        <FormField
                                            label="Coût Additionnel"
                                            type="number"
                                            value={formData.cout_additionnel || ''}
                                            onChange={(val) => handleFieldChange('cout_additionnel', val)}
                                            isLocked={isLocked}
                                            placeholder="Montant additionnel..."
                                        />

                                        <FormField
                                            label="Justification"
                                            type="textarea"
                                            value={formData.justification || ''}
                                            onChange={(val) => handleFieldChange('justification', val)}
                                            isLocked={isLocked}
                                            placeholder="Justifier les coûts additionnels..."
                                        />

                                        <FormField
                                            label="Observations Unité"
                                            type="textarea"
                                            value={formData.observations_unite || ''}
                                            onChange={(val) => handleFieldChange('observations_unite', val)}
                                            isLocked={isLocked}
                                            placeholder="Ajouter des observations..."
                                        />

                                        {/* Save Button */}
                                        {canEdit && !isLocked && (
                                            <button
                                                onClick={handleSave}
                                                disabled={saveLoading}
                                                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-colors disabled:opacity-50"
                                            >
                                                <Save className="w-4 h-4" />
                                                {saveLoading ? 'Sauvegarde...' : 'Sauvegarder les compléments'}
                                            </button>
                                        )}
                                    </div>

                                    <p className="text-xs text-emerald-700 mt-4 italic">
                                        ✏️ Ces champs sont complétés par le niveau Unité
                                    </p>
                                </div>
                            </RecordDetailPanel>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CoutsCentres;
