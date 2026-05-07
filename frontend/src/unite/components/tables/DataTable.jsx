import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import StatusBadge from './StatusBadge';

/**
 * Reusable DataTable Component
 * Smart table with pagination, search, and row selection
 * 
 * @param {Array} data - Array of records
 * @param {Array} columns - Column definitions [{ key, label, render?, className? }]
 * @param {Function} onSelectRow - Callback when row is clicked
 * @param {string} rowStatusAccessor - Key to access status field (default: 'status')
 * @param {number} pageSize - Records per page (default: 10)
 */
const DataTable = ({
    data = [],
    columns = [],
    groups = [],
    onSelectRow,
    rowStatusAccessor = 'status',
    pageSize = 10,
    selectedRowId = null,
    selectable = false,
    selectedRows = [],
    onSelectionChange,
    rowClassName,
    loading = false,
    emptyMessage = null,
    showSearch = true, // Added support to disable search bar
    accentColor = 'emerald' // default theme
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    const accentClasses = {
        emerald: { bg: 'bg-emerald-50', border: 'border-emerald-500' },
        purple: { bg: 'bg-purple-50', border: 'border-purple-500' },
        blue: { bg: 'bg-blue-50', border: 'border-blue-500' },
        amber: { bg: 'bg-amber-50', border: 'border-amber-500' },
        red: { bg: 'bg-red-50', border: 'border-red-500' },
        slate: { bg: 'bg-slate-50', border: 'border-slate-500' },
    };

    const theme = accentClasses[accentColor] || accentClasses.emerald;

    // Client-side search
    const filteredData = Array.isArray(data) ? data.filter(row => {
        if (!searchTerm) return true;
        return columns.some(col => {
            const value = row[col.key];
            return value?.toString().toLowerCase().includes(searchTerm.toLowerCase());
        });
    }) : [];

    // Pagination
    const totalPages = Math.ceil(filteredData.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedData = filteredData.slice(startIndex, startIndex + pageSize);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    const handleToggleAll = () => {
        if (onSelectionChange) {
            if (selectedRows.length === paginatedData.length) {
                onSelectionChange([]);
            } else {
                onSelectionChange(paginatedData.map(r => r.id));
            }
        }
    };

    const handleToggleRow = (e, id) => {
        e.stopPropagation();
        if (onSelectionChange) {
            if (selectedRows.includes(id)) {
                onSelectionChange(selectedRows.filter(rid => rid !== id));
            } else {
                onSelectionChange([...selectedRows, id]);
            }
        }
    };

    const getRowClassName = (row) => {
        const status = row[rowStatusAccessor];
        const isSelected = selectedRowId === row.id;
        const isChecked = selectedRows.includes(row.id);

        let baseClass = 'hover:bg-slate-50 transition-colors cursor-pointer';

        if (isSelected) {
            baseClass += ` ${theme.bg} border-l-4 ${theme.border}`;
        }

        if (isChecked) {
            baseClass += ' bg-blue-50/50';
        }

        if (status === 'signed') {
            baseClass += ' bg-slate-50/20';
        } else if (status === 'rejected') {
            baseClass += ' bg-red-50/20';
        }

        // Custom conditional class
        const customClass = rowClassName ? rowClassName(row) : '';

        return `${baseClass} ${customClass}`;
    };

    return (
        <div className="bg-white rounded-3xl shadow-lg overflow-hidden border border-slate-200">
            {/* Search Bar */}
            {showSearch && (
                <div className="p-6 border-b border-slate-200 bg-slate-50">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1); // Reset to first page on search
                            }}
                            placeholder="Rechercher..."
                            className={`w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:border-${accentColor === 'emerald' ? 'emerald' : accentColor}-500 focus:ring-2 focus:ring-${accentColor === 'emerald' ? 'emerald' : accentColor}-200 outline-none transition-all font-medium`}
                        />
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead className="bg-slate-100 border-b-2 border-slate-200 sticky top-0 z-10">
                        {/* Grouped Headers */}
                        {groups.length > 0 && (
                            <tr className="border-b border-slate-200">
                                {selectable && <th className="bg-slate-200/50" />}
                                {groups.map((group, idx) => (
                                    <th
                                        key={idx}
                                        colSpan={group.colspan}
                                        className={`px-6 py-3 text-center text-[10px] font-black tracking-widest uppercase border-r border-slate-200 last:border-r-0 ${group.className || 'bg-slate-200/50 text-slate-600'}`}
                                    >
                                        {group.label}
                                    </th>
                                ))}
                            </tr>
                        )}
                        {/* Main Headers */}
                        <tr>
                            {selectable && (
                                <th className="px-4 py-4 text-center border-r border-slate-200">
                                    <input
                                        type="checkbox"
                                        className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                        checked={paginatedData.length > 0 && selectedRows.length === paginatedData.length}
                                        onChange={handleToggleAll}
                                    />
                                </th>
                            )}
                            {columns.map((col, idx) => (
                                <th
                                    key={col.key}
                                    className={`px-4 py-4 text-left text-[10px] font-black text-slate-700 uppercase tracking-wider border-r border-slate-200 last:border-r-0 ${col.headerClassName || ''}`}
                                >
                                    {col.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {loading ? (
                            [...Array(pageSize)].map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td colSpan={columns.length + (selectable ? 1 : 0)} className="px-6 py-4">
                                        <div className="h-6 bg-slate-100 rounded-md w-full"></div>
                                    </td>
                                </tr>
                            ))
                        ) : paginatedData.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length + (selectable ? 1 : 0)} className="px-6 py-20 text-center">
                                    {emptyMessage ? emptyMessage : (
                                        <p className="text-slate-400 font-semibold text-lg">
                                            {searchTerm ? 'Aucun résultat trouvé' : 'Aucune donnée disponible'}
                                        </p>
                                    )}
                                </td>
                            </tr>
                        ) : (
                            paginatedData.map((row) => (
                                <tr
                                    key={row.id}
                                    onClick={() => onSelectRow && onSelectRow(row)}
                                    className={getRowClassName(row)}
                                >
                                    {selectable && (
                                        <td className="px-4 py-4 text-center border-r border-slate-100" onClick={(e) => e.stopPropagation()}>
                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                                checked={selectedRows.includes(row.id)}
                                                onChange={(e) => handleToggleRow(e, row.id)}
                                            />
                                        </td>
                                    )}
                                    {columns.map((col) => (
                                        <td
                                            key={col.key}
                                            className={`px-6 py-4 ${col.className || ''}`}
                                        >
                                            {col.render ? col.render(row[col.key], row) : row[col.key]}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                    <p className="text-sm text-slate-600 font-medium">
                        Affichage {startIndex + 1} à {Math.min(startIndex + pageSize, filteredData.length)} sur {filteredData.length} résultats
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="p-2 rounded-lg border-2 border-slate-200 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-5 h-5 text-slate-600" />
                        </button>

                        <span className="px-4 py-2 font-bold text-slate-700">
                            Page {currentPage} / {totalPages}
                        </span>

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="p-2 rounded-lg border-2 border-slate-200 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight className="w-5 h-5 text-slate-600" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DataTable;
