import React from 'react';
import { Shield, Calendar, User, Hash } from 'lucide-react';

/**
 * Digital Signature Panel Component
 * Displays signature information for signed records
 */
const SignaturePanel = ({ signatureData }) => {
    if (!signatureData || !signatureData.signature_token) {
        return null;
    }

    const { signature_token, validated_at, validated_by, validator_name } = signatureData;

    return (
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white p-6 rounded-2xl shadow-2xl border-2 border-slate-700">
            <div className="flex items-center gap-3 mb-4">
                <div className="bg-emerald-500 p-2 rounded-xl">
                    <Shield className="w-6 h-6" strokeWidth={2.5} />
                </div>
                <h3 className="text-xl font-black">Signature Numérique</h3>
            </div>

            <div className="space-y-3">
                {/* Signature Token */}
                <div className="bg-slate-700/50 p-4 rounded-xl">
                    <div className="flex items-start gap-3">
                        <Hash className="w-5 h-5 text-emerald-400 mt-0.5" strokeWidth={2} />
                        <div className="flex-1">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                                Token de signature
                            </p>
                            <p className="text-sm font-mono text-white break-all">
                                {signature_token}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Metadata */}
                <div className="grid grid-cols-2 gap-3">
                    {validated_at && (
                        <div className="bg-slate-700/50 p-3 rounded-xl">
                            <div className="flex items-center gap-2 mb-1">
                                <Calendar className="w-4 h-4 text-emerald-400" strokeWidth={2} />
                                <p className="text-xs font-bold text-slate-400 uppercase">Date</p>
                            </div>
                            <p className="text-sm font-semibold">
                                {new Date(validated_at).toLocaleDateString('fr-FR', {
                                    day: '2-digit',
                                    month: 'long',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </p>
                        </div>
                    )}

                    {(validator_name || validated_by) && (
                        <div className="bg-slate-700/50 p-3 rounded-xl">
                            <div className="flex items-center gap-2 mb-1">
                                <User className="w-4 h-4 text-emerald-400" strokeWidth={2} />
                                <p className="text-xs font-bold text-slate-400 uppercase">Signé par</p>
                            </div>
                            <p className="text-sm font-semibold">
                                {validator_name || `Utilisateur #${validated_by}`}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-700">
                <p className="text-xs text-slate-400 flex items-center gap-2">
                    <Shield className="w-3 h-3" />
                    Ce rapport est cryptographiquement signé et ne peut plus être modifié
                </p>
            </div>
        </div>
    );
};

export default SignaturePanel;
