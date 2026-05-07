import React from 'react';
import { Link } from 'react-router-dom';
import {
    Pencil,
    Trash2,
    Settings2,
    ExternalLink,
    Milestone
} from 'lucide-react';

/**
 * Pure component to display a list of communes in a stylized table
 * Includes links to technical sheets and action buttons for edit/delete
 * @param {Object} props
 * @param {Array} props.communes List of commune objects
 * @param {Function} props.onEdit Callback when edit button is clicked
 * @param {Function} props.onDelete Callback when delete button is clicked
 * @returns {JSX.Element}
 */
const CommuneTable = ({ communes, onEdit, onDelete }) => {
    return (
        <div className="overflow-x-auto rounded-[2.5rem] border border-slate-100 shadow-2xl bg-white overflow-hidden">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="p-8 text-[11px] font-black uppercase text-ona-gray tracking-[0.3em] ona-title">Nom de la Commune</th>
                        <th className="p-8 text-[11px] font-black uppercase text-ona-gray tracking-[0.3em] ona-title text-center">Infrastructure</th>
                        <th className="p-8 text-[11px] font-black uppercase text-ona-gray tracking-[0.3em] ona-title text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                    {communes.map((commune) => (
                        <tr key={commune.id} className="hover:bg-ona-green/[0.03] transition-all group">
                            <td className="p-8">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-ona-gray group-hover:bg-ona-green group-hover:text-white transition-all">
                                        <Milestone className="w-5 h-5" />
                                    </div>
                                    <span className="text-lg font-black text-ona-black uppercase tracking-tight ona-title">{commune.name}</span>
                                </div>
                            </td>
                            <td className="p-8 text-center">
                                <Link
                                    to={`/communes/${commune.id}/statics`}
                                    className="inline-flex items-center gap-3 text-xs font-black uppercase tracking-widest text-ona-green bg-white shadow-sm border border-ona-green/20 px-6 py-3 rounded-2xl hover:bg-ona-green hover:text-white hover:shadow-green-700/30 transition-all duration-300 transform hover:scale-105"
                                >
                                    <Settings2 className="w-4 h-4" strokeWidth={2.5} />
                                    Fiche Technique
                                    <ExternalLink className="w-3 h-3 opacity-50" />
                                </Link>
                            </td>
                            <td className="p-8 text-right">
                                <div className="flex justify-end gap-3 translate-x-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
                                    <button
                                        onClick={() => onEdit(commune)}
                                        className="p-4 bg-white shadow-xl text-ona-green hover:bg-ona-green hover:text-white rounded-[1.2rem] transition-all border border-slate-100"
                                        title="Modifier"
                                    >
                                        <Pencil className="w-5 h-5" strokeWidth={2.5} />
                                    </button>
                                    <button
                                        onClick={() => onDelete(commune.id)}
                                        className="p-4 bg-white shadow-xl text-ona-red hover:bg-ona-red hover:text-white rounded-[1.2rem] transition-all border border-slate-100"
                                        title="Supprimer"
                                    >
                                        <Trash2 className="w-5 h-5" strokeWidth={2.5} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    {communes.length === 0 && (
                        <tr>
                            <td colSpan="3" className="p-20 text-center">
                                <p className="text-ona-gray font-bold ona-title uppercase tracking-widest opacity-30">Aucune commune enregistrée</p>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default CommuneTable;
