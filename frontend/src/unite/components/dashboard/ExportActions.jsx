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
const ExportActions = ({ reportData, disabled = false }) => {
    const [exporting, setExporting] = useState({ pdf: false, excel: false });

    const handleExportPDF = async () => {
        if (!reportData) return;
        setExporting(prev => ({ ...prev, pdf: true }));
        try {
            // Small timeout to allow UI update
            await new Promise(resolve => setTimeout(resolve, 500));
            generateUnitePDF(reportData);
        } catch (error) {
            console.error('PDF Export Error:', error);
            alert('Erreur lors de la génération du PDF');
        } finally {
            setExporting(prev => ({ ...prev, pdf: false }));
        }
    };

    const handleExportExcel = async () => {
        if (!reportData) return;
        setExporting(prev => ({ ...prev, excel: true }));
        try {
            await new Promise(resolve => setTimeout(resolve, 500));
            generateUniteExcel(reportData);
        } catch (error) {
            console.error('Excel Export Error:', error);
            alert('Erreur lors de la génération du fichier Excel');
        } finally {
            setExporting(prev => ({ ...prev, excel: false }));
        }
    };

    return (
        <div className="flex items-center gap-3">
            {/* PDF Export Button */}
            <PermissionGate
                permission="reports.export"
                fallback={<div className="text-xs text-slate-400 font-medium px-4 py-2 bg-slate-100 rounded-xl border border-dashed border-slate-300">Exports Restreints</div>}
            >
                <button
                    onClick={handleExportPDF}
                    disabled={disabled || exporting.pdf}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm border border-slate-700"
                    aria-label="Exporter en PDF"
                    title="Générer un rapport PDF professionnel"
                >
                    {exporting.pdf ? (
                        <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                    ) : (
                        <FileText className="w-5 h-5" />
                    )}
                    <span>{exporting.pdf ? 'Génération...' : 'PDF'}</span>
                </button>
            </PermissionGate>

            {/* Excel Export Button */}
            <PermissionGate permission="reports.export">
                <button
                    onClick={handleExportExcel}
                    disabled={disabled || exporting.excel}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm border-2 border-slate-200"
                    aria-label="Exporter en Excel"
                    title="Exporter les données brutes en Excel"
                >
                    {exporting.excel ? (
                        <div className="animate-spin w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full"></div>
                    ) : (
                        <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                    )}
                    <span>{exporting.excel ? 'Préparation...' : 'EXCEL'}</span>
                </button>
            </PermissionGate>
        </div>
    );
};

export default ExportActions;
