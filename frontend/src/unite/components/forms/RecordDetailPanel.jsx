import React from 'react';
import { X, Lock } from 'lucide-react';
import StatusBadge from '../tables/StatusBadge';
import ValidationActionBar from '../validation/ValidationActionBar';
import SignaturePanel from '../status/SignaturePanel';

/**
 * Record Detail Panel Component
 * Displays full record details with validation actions
 * 
 * @param {Object} record - Record data
 * @param {Function} onClose - Close callback
 * @param {Function} onStatusChange - Status change callback
 * @param {string} model - Model class name
 * @param {boolean} isLocked - Whether record is locked
 * @param {ReactNode} children - Custom content (form fields, etc.)
 */
const RecordDetailPanel = ({
    record,
    onClose,
    onStatusChange,
    onSave,
    model,
    isLocked,
    children
}) => {
    if (!record) return null;

    return (
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border-2 border-emerald-200">
            {/* Header */}
            <div className="bg-emerald-50 p-6 border-b border-emerald-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <h3 className="text-2xl font-black text-slate-900">
                            Détails du rapport
                        </h3>
                        <StatusBadge status={record.status} />
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-emerald-100 rounded-xl transition-colors"
                    >
                        <X className="w-5 h-5 text-slate-600" />
                    </button>
                </div>
            </div>

            <div className="p-8 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
                {/* Locked Warning */}
                {isLocked && (
                    <div className="bg-amber-50 border-2 border-amber-200 p-4 rounded-xl flex items-center gap-3">
                        <Lock className="w-5 h-5 text-amber-600" />
                        <p className="text-sm font-bold text-amber-900">
                            Ce rapport est signé et verrouillé. Aucune modification n'est possible.
                        </p>
                    </div>
                )}

                {/* Custom Content (Forms, Data Display) */}
                {children}

                {/* Validation Actions */}
                <div className="flex items-center gap-4">
                    {onSave && !isLocked && (
                        <button
                            onClick={onSave}
                            className="flex-1 px-6 py-4 bg-emerald-600 text-white rounded-2xl font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
                        >
                            Enregistrer les modifications
                        </button>
                    )}
                    <ValidationActionBar
                        status={record.status}
                        recordId={record.id}
                        model={model}
                        onStatusChange={onStatusChange}
                    />
                </div>

                {/* Signature Panel */}
                {record.status === 'signed' && (
                    <SignaturePanel signatureData={record} />
                )}

                {/* Rejection Reason */}
                {record.rejection_reason && (
                    <div className="bg-red-50 border-2 border-red-200 p-4 rounded-xl">
                        <p className="text-xs font-bold text-red-700 uppercase mb-1">
                            Raison du rejet
                        </p>
                        <p className="text-sm text-red-900 font-semibold">
                            {record.rejection_reason}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RecordDetailPanel;
