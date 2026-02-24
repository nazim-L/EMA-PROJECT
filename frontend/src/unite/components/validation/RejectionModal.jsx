import React, { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';

/**
 * Rejection Modal Component
 * Forces user to provide rejection reason
 */
const RejectionModal = ({ isOpen, onClose, onConfirm, loading }) => {
    const [reason, setReason] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = () => {
        if (!reason.trim()) {
            setError('La raison du rejet est obligatoire');
            return;
        }
        onConfirm(reason);
        setReason('');
        setError('');
    };

    const handleClose = () => {
        setReason('');
        setError('');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden">
                {/* Header */}
                <div className="bg-red-50 border-b border-red-100 p-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-red-500 p-2 rounded-xl">
                            <AlertCircle className="w-6 h-6 text-white" strokeWidth={2.5} />
                        </div>
                        <h3 className="text-xl font-black text-red-900">Rejeter le rapport</h3>
                    </div>
                    <button
                        onClick={handleClose}
                        className="p-2 hover:bg-red-100 rounded-xl transition-colors"
                        disabled={loading}
                    >
                        <X className="w-5 h-5 text-red-600" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                    <p className="text-slate-600 font-medium">
                        Veuillez indiquer la raison du rejet. Cette information sera visible par le centre.
                    </p>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                            Raison du rejet *
                        </label>
                        <textarea
                            value={reason}
                            onChange={(e) => {
                                setReason(e.target.value);
                                setError('');
                            }}
                            className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none transition-all resize-none"
                            rows="4"
                            placeholder="Ex: Données incohérentes, informations manquantes..."
                            disabled={loading}
                        />
                        {error && (
                            <p className="text-red-600 text-sm font-semibold mt-2 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4" />
                                {error}
                            </p>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="bg-slate-50 p-6 flex gap-3 justify-end">
                    <button
                        onClick={handleClose}
                        className="px-6 py-3 bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-100 transition-colors"
                        disabled={loading}
                    >
                        Annuler
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="px-6 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={loading}
                    >
                        {loading ? 'Rejet en cours...' : 'Confirmer le rejet'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RejectionModal;
