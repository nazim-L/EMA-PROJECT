import React, { useMemo } from 'react';
import { Layers } from 'lucide-react';

const HierarchicalTable = ({ data, columnsToExpose, searchTerm = '' }) => {
    const processedData = useMemo(() => {
        if (!Array.isArray(data) || data.length === 0) return [];

        // 1. Group by Centre, then by Commune
        const grouped = {};
        data.forEach(item => {
            const centreName = item.centre?.name || 'Inconnu';
            const communeName = item.commune?.name || '—';

            if (!grouped[centreName]) grouped[centreName] = {};
            if (!grouped[centreName][communeName]) grouped[centreName][communeName] = [];
            grouped[centreName][communeName].push(item);
        });

        // 2. Flatten with rowSpan markers
        const flat = [];
        const sortedCentres = Object.keys(grouped).sort();

        sortedCentres.forEach(cName => {
            const communes = grouped[cName];
            const sortedCommunes = Object.keys(communes).sort();

            let centreFirstRowIndex = flat.length;
            let centreTotalRows = 0;

            sortedCommunes.forEach(comName => {
                const items = communes[comName];
                let communeFirstRowIndex = flat.length;

                items.forEach((item, idx) => {
                    flat.push({
                        ...item,
                        _centreName: cName,
                        _communeName: comName,
                        _isCentreFirst: idx === 0 && communeFirstRowIndex === centreFirstRowIndex,
                        _isCommuneFirst: idx === 0,
                        _centreRowSpan: 0, // Will fill later
                        _communeRowSpan: items.length
                    });
                });
                centreTotalRows += items.length;
            });

            if (flat[centreFirstRowIndex]) {
                flat[centreFirstRowIndex]._centreRowSpan = centreTotalRows;
            }
        });

        return flat;
    }, [data]);

    const filteredData = useMemo(() => {
        if (!searchTerm) return processedData;
        const lowSearch = searchTerm.toLowerCase();
        return processedData.filter(row =>
            JSON.stringify(row).toLowerCase().includes(lowSearch)
        );
    }, [processedData, searchTerm]);

    if (filteredData.length === 0) {
        return (
            <div className="p-10 bg-slate-50/50 rounded-[2.5rem] border border-dashed border-slate-200 flex flex-col items-center justify-center text-center">
                <Layers className="w-8 h-8 text-slate-200 mb-3" />
                <p className="text-sm font-bold text-slate-400 italic">Aucune donnée correspondante</p>
            </div>
        );
    }

    // Determine headers from data keys (excluding hidden ones)
    const hiddenKeys = ['id', 'unite_id', 'created_at', 'updated_at', 'source_id', 'source_level', 'source_table', 'validated_by', 'validated_at', 'status', 'signature_token', 'rejection_reason', 'centre_id', 'commune_id', 'centre', 'commune'];
    const allKeys = Object.keys(data[0] || {});
    const headers = columnsToExpose || allKeys.filter(k => !hiddenKeys.includes(k));

    return (
        <div className="rounded-[2.5rem] border border-slate-200 overflow-hidden bg-white shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400 sticky left-0 bg-slate-50 z-10 w-40">Centre</th>
                        <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400 sticky left-40 bg-slate-50 z-10 w-40">Commune</th>
                        {headers.map(key => (
                            <th key={key} className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">
                                {key.replace(/_/g, ' ')}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {filteredData.map((row, i) => (
                        <tr key={i} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors group">
                            {row._isCentreFirst && (
                                <td
                                    className="px-6 py-4 text-xs font-black text-slate-900 bg-white border-r border-slate-100 sticky left-0 group-hover:bg-slate-50 transition-colors"
                                    rowSpan={row._centreRowSpan}
                                >
                                    <div className="flex items-center gap-2">
                                        <div className="w-1.5 h-6 bg-emerald-500 rounded-full" />
                                        {row._centreName}
                                    </div>
                                </td>
                            )}
                            {row._isCommuneFirst && (
                                <td
                                    className="px-6 py-4 text-xs font-bold text-slate-600 bg-slate-50/20 border-r border-slate-100 sticky left-40 group-hover:bg-slate-50 transition-colors"
                                    rowSpan={row._communeRowSpan}
                                >
                                    {row._communeName}
                                </td>
                            )}
                            {headers.map((key, j) => {
                                const val = row[key];
                                let cellStyle = "px-6 py-4 text-sm font-bold text-slate-700";

                                // Conditional Formatting (Suggestion 1)
                                if (key === 'nb_reclamations_non_traitees' && val > 0) {
                                    cellStyle = "px-6 py-4 text-sm font-black text-rose-600 bg-rose-50/30 animate-pulse";
                                } else if (key === 'taux_curage') {
                                    if (val >= 100) cellStyle = "px-6 py-4 text-sm font-black text-emerald-600 bg-emerald-50/30";
                                    else if (val > 0 && val < 50) cellStyle = "px-6 py-4 text-sm font-black text-amber-600 bg-amber-50/30";
                                } else if (key.includes('volume') || key.includes('lineaire')) {
                                    cellStyle = "px-6 py-4 text-sm font-black text-blue-600 tracking-tight";
                                }

                                return (
                                    <td key={j} className={cellStyle}>
                                        {typeof val === 'number' ? val.toLocaleString() : (typeof val === 'object' ? JSON.stringify(val) : (val || '—'))}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default HierarchicalTable;
