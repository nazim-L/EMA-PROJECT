import React from 'react';
import { Edit3, Trash2, MapPin, Calendar, Activity } from 'lucide-react';

const PointNoirTable = ({ pointsNoirs, onEdit, onDelete }) => {
    if (!pointsNoirs || pointsNoirs.length === 0) {
        return (
            <div className="text-center py-32 bg-white rounded-[3rem] border-4 border-dashed border-slate-100 shadow-sm group">
                <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner group-hover:scale-110 transition-transform duration-500">
                    <Activity className="w-10 h-10 text-ona-gray opacity-30" />
                </div>
                <p className="text-xl font-black text-ona-gray tracking-tight px-10">
                    Aucun point noir enregistré. <br />
                    <span className="text-sm font-bold opacity-60">Commencez par signaler une zone critique.</span>
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto rounded-[2.5rem] border border-slate-200 shadow-2xl bg-white">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="p-8 text-[10px] font-black uppercase text-ona-gray tracking-[0.3em] ona-title">Commune & Localisation</th>
                        <th className="p-8 text-[10px] font-black uppercase text-ona-gray tracking-[0.3em] ona-title">Nature du Problème</th>
                        <th className="p-8 text-[10px] font-black uppercase text-ona-gray tracking-[0.3em] ona-title text-center">Date Signalement</th>
                        <th className="p-8 text-[10px] font-black uppercase text-ona-gray tracking-[0.3em] ona-title text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {pointsNoirs.map((pn) => (
                        <tr key={pn.id} className="hover:bg-ona-red/[0.01] transition-colors group">
                            <td className="p-8">
                                <div className="flex items-start gap-4">
                                    <div className="bg-slate-50 p-3 rounded-2xl group-hover:bg-ona-red/5 transition-colors">
                                        <MapPin className="w-5 h-5 text-ona-red" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-black text-ona-black uppercase tracking-tight mb-1">{pn.commune?.name || '---'}</div>
                                        <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-ona-gray">
                                            {typeof pn.latitude === 'number' ? pn.latitude.toFixed(6) : pn.latitude},
                                            {typeof pn.longitude === 'number' ? pn.longitude.toFixed(6) : pn.longitude}
                                        </div>
                                    </div>
                                </div>
                            </td>
                            <td className="p-8">
                                <span className="px-5 py-2 rounded-xl text-[10px] font-black uppercase border-2 tracking-[0.15em] bg-red-50 text-ona-red border-ona-red/10">
                                    {pn.nature}
                                </span>
                            </td>
                            <td className="p-8 text-center">
                                <div className="flex flex-col items-center gap-1">
                                    <Calendar className="w-4 h-4 text-ona-gray opacity-30" />
                                    <span className="text-xs font-black text-ona-black opacity-70">
                                        {pn.date_debut || 'Non spécifiée'}
                                    </span>
                                </div>
                            </td>
                            <td className="p-8 text-right">
                                <div className="flex justify-end gap-3">
                                    <button
                                        onClick={() => onEdit(pn)}
                                        className="p-4 text-ona-gray hover:text-ona-green hover:bg-ona-green/10 rounded-2xl transition-all"
                                        title="Modifier"
                                    >
                                        <Edit3 className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => onDelete(pn.id)}
                                        className="p-4 text-ona-gray hover:text-ona-red hover:bg-ona-red/10 rounded-2xl transition-all"
                                        title="Supprimer"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default PointNoirTable;
