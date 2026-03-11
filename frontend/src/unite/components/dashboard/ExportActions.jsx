import React, { useState } from 'react';
import { FileText, FileSpreadsheet, Download } from 'lucide-react';
import { generateUnitePDF } from '../../utils/pdfGenerator';
import { generateUniteExcel } from '../../utils/excelGenerator';
import { PermissionGate } from '../../context/PermissionContext';

/**
 * Export Actions Component for Dashboard
 * Handles PDF and Excel generation triggers
 * 
 * @param {Object} reportData - Normalized data from useReportData
 * @param {boolean} disabled - Whether exports should be disabled
 */
const ExportActions = ({ stats, disabled = false, onGenerateBilan }) => {
    const [generating, setGenerating] = useState(false);

    const handleGenerateBilan = async () => {
        if (onGenerateBilan) {
            onGenerateBilan();
            return;
        }

        setGenerating(true);
        try {
            // Logic for generating the global "Bilan" (Monthly/Yearly report)
            // For now, we simulate a delay and use the existing PDF generator logic if applicable
            await new Promise(resolve => setTimeout(resolve, 1500));

            if (stats) {
                generateUnitePDF(stats);
            } else {
                console.warn('No data available for Bilan generation');
            }
        } catch (error) {
            console.error('Bilan Generation Error:', error);
            alert('Erreur lors de la génération du bilan');
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div className="flex items-center gap-3">
            <PermissionGate permission="reports.export">
                <button
                    onClick={handleGenerateBilan}
                    disabled={disabled || generating}
                    className={`flex items-center gap-3 px-6 py-2.5 rounded-2xl font-black text-sm uppercase tracking-wider transition-all duration-300 shadow-lg
                        ${generating
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white hover:shadow-indigo-500/20 hover:-translate-y-1 active:scale-95 border border-slate-700'
                        }`}
                    aria-label="Générer Bilan"
                    title="Générer un bilan complet de l'unité"
                >
                    {generating ? (
                        <div className="animate-spin w-5 h-5 border-2 border-slate-300 border-t-slate-600 rounded-full" />
                    ) : (
                        <FileText className="w-5 h-5 text-indigo-400" />
                    )}
                    <span>{generating ? 'Génération...' : 'Générer Bilan'}</span>
                </button>
            </PermissionGate>
        </div>
    );
};

export default ExportActions;
