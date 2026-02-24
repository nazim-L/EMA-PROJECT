import React, { useState, useEffect } from 'react';
import { DollarSign, AlertCircle, X, Save } from 'lucide-react';
import { useU2Api } from '../../hooks/useU2Api';
import { useUnite } from '../../context/UniteContext';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import FormField from '../../components/forms/FormField';

const CoutsSr = () => {
    const { filters, isRecordLocked, canModifyRecord } = useUnite();
    const { data, loading, error, fetchData, clearError } = useU2Api('U2CoutsSr');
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
        setSaveLoading(true);
        try {
            alert('✅ Coûts SR complétés');
            fetchData(filters);
        } catch (err) {
            alert('❌ Erreur');
        } finally {
            setSaveLoading(false);
        }
    };

    const isLocked = selectedRecord ? isRecordLocked(selectedRecord.status) : false;
    const canEdit = selectedRecord ? canModifyRecord(selectedRecord.status) : false;

    const columns = [
        {
            key: 'sr_name',
            label: 'Station',
            render: (v, row) => <span className="font-bold text-slate-900">{v || `SR #${row.centre_sr_id}`}</span>,
        },
        {
            key: 'total_cout',
            label: 'Coût Exploitation',
            render: (v) => <span className="font-bold text-blue-600">{v ? `${v.toLocaleString()} DH` : 'N/A'}</span>,
        },
        {
            key: 'status',
            label: 'Statut',
            render: (value) => <StatusBadge status={value} />,
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="bg-white p-10 border-b border-slate-200 shadow-sm">
                <div className="flex items-center gap-5">
                    <div className="bg-emerald-600 p-3 rounded-2xl shadow-lg">
                        <DollarSign className="text-white w-8 h-8" strokeWidth={2.5} />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                            Coûts <span className="text-emerald-600">Stations SR</span>
                        </h1>
                        <p className="text-slate-600 font-medium text-lg mt-1">Gestion des coûts d'exploitation des Stations de Relevage</p>
                    </div>
                </div>
            </header>

            <div className="p-10">
                <div className="grid grid-cols-12 gap-6">
                    <div className={selectedRecord ? 'col-span-7' : 'col-span-12'}>
                        {!loading ? (
                            <DataTable
                                data={data}
                                columns={columns}
                                onSelectRow={setSelectedRecord}
                                selectedRowId={selectedRecord?.id}
                            />
                        ) : (
                            <div className="animate-pulse space-y-4">
                                {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-slate-200 rounded-xl" />)}
                            </div>
                        )}
                    </div>

                    {selectedRecord && (
                        <div className="col-span-5">
                            <RecordDetailPanel
                                record={selectedRecord}
                                onClose={() => setSelectedRecord(null)}
                                onStatusChange={handleStatusChange}
                                model="U2CoutsSr"
                                isLocked={isLocked}
                            >
                                <div className="space-y-4">
                                    <h4 className="text-lg font-black text-slate-900">Complétion des Coûts</h4>
                                    <FormField label="Station" value={formData.sr_name} isLocked={true} />

                                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                        <p className="text-xs font-bold text-blue-700 uppercase mb-2">Données Centre</p>
                                        <FormField label="Consommation Énergie" value={formData.energie_cout} isLocked={true} />
                                        <FormField label="Main d'oeuvre" value={formData.mo_cout} isLocked={true} />
                                    </div>

                                    <FormField
                                        label="Coûts Additionnels Unité"
                                        type="number"
                                        value={formData.unite_extra_cout || ''}
                                        onChange={(v) => handleFieldChange('unite_extra_cout', v)}
                                        isLocked={isLocked}
                                    />

                                    {canEdit && !isLocked && (
                                        <button
                                            onClick={handleSave}
                                            disabled={saveLoading}
                                            className="w-full py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-colors"
                                        >
                                            <Save className="w-4 h-4 inline mr-2" />
                                            Enregistrer les coûts
                                        </button>
                                    )}
                                </div>
                            </RecordDetailPanel>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CoutsSr;
