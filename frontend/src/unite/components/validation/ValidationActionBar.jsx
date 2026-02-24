import React, { useState } from 'react';
import { CheckCircle, XCircle, FileSignature, Lock, Loader } from 'lucide-react';
import { useValidation } from '../../hooks/useValidation';
import { useSignature } from '../../hooks/useSignature';
import RejectionModal from './RejectionModal';

/**
 * Validation Action Bar Component
 * Displays action buttons based on record status
 * 
 * @param {string} status - Current record status
 * @param {number} recordId - Record ID
 * @param {string} model - Model class name (e.g., 'U2CollecteDaily')
 * @param {function} onStatusChange - Callback after status change
 */
const ValidationActionBar = ({ status, recordId, model, onStatusChange }) => {
    const { validate, reject, loading: validationLoading } = useValidation();
    const { sign, loading: signatureLoading } = useSignature();
    const [showRejectionModal, setShowRejectionModal] = useState(false);

    const loading = validationLoading || signatureLoading;

    const handleValidate = async () => {
        if (!window.confirm('Voulez-vous valider ce rapport ?')) return;

        try {
            await validate(model, recordId);
            if (onStatusChange) onStatusChange('validated');
            alert('✅ Rapport validé avec succès');
        } catch (error) {
            alert('❌ Erreur lors de la validation');
        }
    };

    const handleReject = async (reason) => {
        try {
            await reject(model, recordId, reason);
            setShowRejectionModal(false);
            if (onStatusChange) onStatusChange('rejected');
            alert('❌ Rapport rejeté');
        } catch (error) {
            alert('❌ Erreur lors du rejet');
        }
    };

    const handleSign = async () => {
        if (!window.confirm('⚠️ ATTENTION: Une fois signé, ce rapport sera définitivement verrouillé. Continuer ?')) return;

        try {
            await sign(model, recordId);
            if (onStatusChange) onStatusChange('signed');
            alert('✅ Rapport signé et verrouillé');
        } catch (error) {
            alert('❌ Erreur lors de la signature');
        }
    };

    // Signed state - locked
    if (status === 'signed') {
        return (
            <div className="bg-slate-800 text-white p-4 rounded-2xl flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                    <Lock className="w-5 h-5" />
                    <span className="font-bold">Rapport signé et verrouillé</span>
                </div>
                <span className="text-xs bg-slate-700 px-3 py-1 rounded-full">
                    Modification interdite
                </span>
            </div>
        );
    }

    // Rejected state
    if (status === 'rejected') {
        return (
            <div className="bg-red-50 border-2 border-red-200 text-red-700 p-4 rounded-2xl flex items-center gap-3">
                <XCircle className="w-5 h-5" />
                <span className="font-bold">Rapport rejeté</span>
            </div>
        );
    }

    // Draft state - no actions
    if (status === 'draft') {
        return (
            <div className="bg-slate-100 text-slate-600 p-4 rounded-2xl flex items-center gap-3">
                <span className="font-semibold">En attente de soumission par le centre</span>
            </div>
        );
    }

    return (
        <>
            <div className="bg-white border-2 border-slate-200 p-4 rounded-2xl shadow-lg">
                <div className="flex items-center justify-between gap-4">
                    <span className="text-sm font-bold text-slate-600">Actions de validation :</span>

                    <div className="flex gap-3">
                        {/* Validate Button - for submitted status */}
                        {status === 'submitted' && (
                            <>
                                <button
                                    onClick={handleValidate}
                                    disabled={loading}
                                    className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <Loader className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <CheckCircle className="w-4 h-4" />
                                    )}
                                    Valider
                                </button>

                                <button
                                    onClick={() => setShowRejectionModal(true)}
                                    disabled={loading}
                                    className="flex items-center gap-2 px-6 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <XCircle className="w-4 h-4" />
                                    Rejeter
                                </button>
                            </>
                        )}

                        {/* Sign Button - for validated status */}
                        {status === 'validated' && (
                            <button
                                onClick={handleSign}
                                disabled={loading}
                                className="flex items-center gap-2 px-6 py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <Loader className="w-4 h-4 animate-spin" />
                                ) : (
                                    <FileSignature className="w-4 h-4" />
                                )}
                                Signer le rapport
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <RejectionModal
                isOpen={showRejectionModal}
                onClose={() => setShowRejectionModal(false)}
                onConfirm={handleReject}
                loading={loading}
            />
        </>
    );
};

export default ValidationActionBar;
