import React, { useState, useEffect } from 'react';
import apiSr from '../../../api/axios-sr';
import { Plus, AlertTriangle, CheckCircle2, XCircle, Calendar, Power } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const ShutdownsForm = ({ month, year, searchTerm = '', filterSr = '', filterDate = '' }) => {
    const [shutdowns, setShutdowns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [srs, setSrs] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        sr_id: '',
        start_date: '',
        reason: '',
        impact: '',
        actions_taken: '',
        estimated_restart_date: ''
    });

    useEffect(() => {
        fetchShutdowns();
        fetchSrs();
    }, [month, year]);

    const fetchShutdowns = async () => {
        setLoading(true);
        try {
            const response = await apiSr.get(`/shutdowns?month=${month}&year=${year}`);
            setShutdowns(response.data.data || response.data);
        } catch (error) {
            console.error("Error fetching shutdowns", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSrs = async () => {
        try {
            const response = await apiSr.get('/srs');
            setSrs(response.data.data || response.data);
        } catch (error) {
            console.error("Error fetching SRs", error);
        }
    };

    // Filtered shutdowns for display
    const filteredShutdowns = shutdowns.filter(item => {
        const srName = item.sr?.name || '';
        const srCode = item.sr?.code || '';

        const matchesSearch = srName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            srCode.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSr = !filterSr || srName === filterSr;

        // For date, we check if start_date starts with the filterDate (YYYY-MM-DD)
        const matchesDate = !filterDate || (item.start_date && item.start_date.startsWith(filterDate));

        return matchesSearch && matchesSr && matchesDate;
    });

    const handleInput = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await apiSr.post('/shutdowns', formData);
            setShowModal(false);
            setFormData({
                sr_id: '',
                start_date: '',
                reason: '',
                impact: '',
                actions_taken: '',
                estimated_restart_date: ''
            });
            fetchShutdowns(); // Refresh list
        } catch (error) {
            console.error("Error creating shutdown", error);
            if (error.response?.status === 422) {
                const messages = Object.values(error.response.data.errors || {}).flat().join('\n');
                alert("Erreur de validation :\n" + (messages || "Données invalides"));
            } else {
                alert("Erreur lors de la création de l'arrêt.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Card */}
            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl flex justify-between items-center">
                <div>
                    <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                        <span className="w-2 h-8 bg-amber-500 rounded-full" />
                        <AlertTriangle className="w-6 h-6 text-amber-500" />
                        SR à l’arrêt durant le mois ({filteredShutdowns.length})
                    </h3>
                    <p className="text-slate-400 text-sm mt-1 ml-5">
                        Liste des arrêts signalés pour ce mois
                    </p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-red-500 text-white font-black rounded-xl hover:bg-red-600 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
                >
                    <Plus className="w-5 h-5" />
                    <span>Déclarer un arrêt</span>
                </button>
            </div>

            {/* Shutdowns Table */}
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-amber-50 border-b border-amber-100">
                                <th className="p-5 text-xs font-black uppercase tracking-widest text-[#004d40]">Nom de la SR</th>
                                <th className="p-5 text-xs font-black uppercase tracking-widest text-[#004d40]">Localisation</th>
                                <th className="p-5 text-xs font-black uppercase tracking-widest text-[#004d40]">Date de l'arrêt</th>
                                <th className="p-5 text-xs font-black uppercase tracking-widest text-[#004d40]">Motifs de l'arrêt</th>
                                <th className="p-5 text-xs font-black uppercase tracking-widest text-[#004d40]">Impact de l'arrêt</th>
                                <th className="p-5 text-xs font-black uppercase tracking-widest text-[#004d40]">Actions entreprises</th>
                                <th className="p-5 text-xs font-black uppercase tracking-widest text-[#004d40]">Date prév. de remise en service</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredShutdowns.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="p-12 text-center text-slate-400 font-bold">
                                        Aucun arrêt trouvé pour les critères sélectionnés.
                                    </td>
                                </tr>
                            ) : (
                                filteredShutdowns.map((sh, idx) => (
                                    <tr key={sh.id || idx} className="hover:bg-red-50/30 transition-colors">
                                        <td className="p-5 font-bold text-slate-800">
                                            <div className="text-sm">{sh.sr?.name || 'Inconnu'}</div>
                                            <div className="text-[10px] text-slate-400 font-black uppercase">{sh.sr?.code}</div>
                                        </td>
                                        <td className="p-5 text-sm text-slate-600 font-medium">
                                            {sh.sr?.location || '-'}
                                        </td>
                                        <td className="p-5">
                                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-700 font-bold text-xs">
                                                <Calendar className="w-3 h-3" />
                                                {format(new Date(shutdown.start_date), 'dd/MM/yyyy')}
                                            </span>
                                        </td>
                                        <td className="p-5 text-sm text-slate-600 max-w-xs">{shutdown.reason}</td>
                                        <td className="p-5 text-sm text-slate-600 max-w-xs">{shutdown.impact || '-'}</td>
                                        <td className="p-5 text-sm text-slate-600 max-w-xs">{shutdown.actions_taken || '-'}</td>
                                        <td className="p-5 text-sm text-slate-600">
                                            {shutdown.estimated_restart_date
                                                ? format(new Date(shutdown.estimated_restart_date), 'dd/MM/yyyy')
                                                : <span className="text-slate-400 italic">Non définie</span>
                                            }
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-red-50">
                            <h3 className="text-2xl font-black text-red-600 flex items-center gap-3">
                                <Power className="w-8 h-8" />
                                Déclarer un arrêt
                            </h3>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white rounded-full transition-colors text-slate-400 hover:text-red-500">
                                <XCircle className="w-8 h-8" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-slate-500">Station de Relevage</label>
                                    <select
                                        name="sr_id"
                                        required
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-4 font-bold text-slate-800 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all"
                                        value={formData.sr_id}
                                        onChange={handleInput}
                                    >
                                        <option value="">Sélectionner une SR...</option>
                                        {srs.map(sr => (
                                            <option key={sr.id} value={sr.id}>{sr.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-slate-500">Date de l'arrêt</label>
                                    <input
                                        type="datetime-local"
                                        name="start_date"
                                        required
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-4 font-bold text-slate-800 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all"
                                        value={formData.start_date}
                                        onChange={handleInput}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-slate-500">Motif de l'arrêt</label>
                                <textarea
                                    name="reason"
                                    required
                                    rows="3"
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-4 font-bold text-slate-800 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all resize-none"
                                    placeholder="Expliquez la cause de la panne..."
                                    value={formData.reason}
                                    onChange={handleInput}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-slate-500">Impact</label>
                                    <textarea
                                        name="impact"
                                        rows="2"
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-4 font-bold text-slate-800 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all resize-none"
                                        placeholder="Optionnel"
                                        value={formData.impact}
                                        onChange={handleInput}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-slate-500">Actions Entreprises</label>
                                    <textarea
                                        name="actions_taken"
                                        rows="2"
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-4 font-bold text-slate-800 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all resize-none"
                                        placeholder="Optionnel"
                                        value={formData.actions_taken}
                                        onChange={handleInput}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-slate-500">Date prév. de remise en service</label>
                                <input
                                    type="date"
                                    name="estimated_restart_date"
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-4 font-bold text-slate-800 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all"
                                    value={formData.estimated_restart_date}
                                    onChange={handleInput}
                                />
                            </div>

                            <div className="pt-4 flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-4 font-bold text-slate-500 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 py-4 font-black text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors shadow-lg hover:shadow-red-500/30"
                                >
                                    {submitting ? 'Enregistrement...' : 'Confirmer l\'arrêt'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ShutdownsForm;
