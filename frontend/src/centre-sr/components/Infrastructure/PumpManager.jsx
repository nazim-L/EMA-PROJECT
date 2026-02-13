import React, { useState } from 'react';
import axios from '../../../api/axios-sr';
import { Plus, Trash2, Edit2, Zap, Droplets, Check, X, Activity } from 'lucide-react';

export const PumpManager = ({ sr, onUpdate }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        reference: '',
        power_kw: '',
        flow_rate_m3h: '',
        hmt_m: '',
        is_active: true
    });

    const resetForm = () => {
        setFormData({ reference: '', power_kw: '', flow_rate_m3h: '', hmt_m: '', is_active: true });
        setIsAdding(false);
        setEditingId(null);
    };

    const handleStartEdit = (pump) => {
        setFormData({
            reference: pump.reference,
            power_kw: pump.power_kw,
            flow_rate_m3h: pump.flow_rate_m3h,
            hmt_m: pump.hmt_m || '',
            is_active: pump.is_active
        });
        setEditingId(pump.id);
        setIsAdding(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (editingId) {
                await axios.put(`/pumps/${editingId}`, formData);
            } else {
                await axios.post(`/srs/${sr.id}/pumps`, formData);
            }
            onUpdate(); // Refresh parent
            resetForm();
        } catch (error) {
            console.error(error);
            alert("Erreur lors de l'enregistrement de la pompe");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Supprimer cette pompe ?")) return;
        try {
            await axios.delete(`/pumps/${id}`);
            onUpdate();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="bg-slate-800 p-8 rounded-[2rem] text-white shadow-2xl relative overflow-hidden">
            <div className="flex justify-between items-center mb-6 relative z-10">
                <h3 className="text-xl font-black">Configuration Pompes</h3>
                <button
                    onClick={() => { setIsAdding(true); setEditingId(null); setFormData({ reference: '', power_kw: '', flow_rate_m3h: '', is_active: true }); }}
                    className="bg-teal-500 hover:bg-teal-400 text-white p-2 rounded-lg transition-colors"
                >
                    <Plus className="w-5 h-5" />
                </button>
            </div>

            <div className="space-y-4 relative z-10">
                {/* Form: Add or Edit */}
                {(isAdding || editingId) && (
                    <div className="bg-white/10 p-4 rounded-xl border border-teal-500/50 mb-4 animate-in fade-in slide-in-from-top-2">
                        <h4 className="font-bold text-teal-400 text-xs uppercase mb-3 text-center">
                            {editingId ? 'Modifier Pompe' : 'Nouvelle Pompe'}
                        </h4>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                            <div>
                                <label className="text-[10px] text-slate-400 uppercase">Réf (opt)</label>
                                <input
                                    value={formData.reference}
                                    onChange={e => setFormData({ ...formData, reference: e.target.value })}
                                    className="w-full bg-slate-900/50 border border-slate-700 rounded p-2 text-sm text-white"
                                    placeholder="Ex: P1"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] text-slate-400 uppercase">Puissance (kW)</label>
                                <input
                                    type="number"
                                    value={formData.power_kw}
                                    onChange={e => setFormData({ ...formData, power_kw: e.target.value })}
                                    className="w-full bg-slate-900/50 border border-slate-700 rounded p-2 text-sm text-white"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] text-slate-400 uppercase">Débit (m³/h)</label>
                                <input
                                    type="number"
                                    value={formData.flow_rate_m3h}
                                    onChange={e => setFormData({ ...formData, flow_rate_m3h: e.target.value })}
                                    className="w-full bg-slate-900/50 border border-slate-700 rounded p-2 text-sm text-white"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] text-slate-400 uppercase">HMT (m)</label>
                                <input
                                    type="number"
                                    value={formData.hmt_m}
                                    onChange={e => setFormData({ ...formData, hmt_m: e.target.value })}
                                    className="w-full bg-slate-900/50 border border-slate-700 rounded p-2 text-sm text-white"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={resetForm} className="flex-1 bg-slate-700 py-2 rounded text-xs font-bold uppercase">Annuler</button>
                            <button onClick={handleSubmit} className="flex-1 bg-teal-600 py-2 rounded text-xs font-bold uppercase text-white hover:bg-teal-500">
                                {loading ? '...' : (editingId ? 'Modifier' : 'Ajouter')}
                            </button>
                        </div>
                    </div>
                )}

                {/* List */}
                {sr.pumps && sr.pumps.length > 0 ? (
                    sr.pumps.map((pump, index) => (
                        <div key={pump.id || index} className="group bg-white/5 p-4 rounded-xl border border-white/5 hover:bg-white/10 transition-colors">
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-bold text-lg flex items-center gap-2">
                                    {pump.reference || `P${index + 1}`}
                                    {!pump.is_active && <span className="text-[9px] bg-red-500/20 text-red-500 px-2 py-0.5 rounded">INACTIF</span>}
                                </span>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleStartEdit(pump)} className="text-blue-400 hover:text-blue-300"><Edit2 className="w-4 h-4" /></button>
                                    <button onClick={() => handleDelete(pump.id)} className="text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-sm text-slate-300">
                                <div className="flex items-center gap-2">
                                    <Zap className="w-3 h-3 text-amber-500" />
                                    <span className="font-bold">{pump.power_kw} kW</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Droplets className="w-3 h-3 text-blue-500" />
                                    <span className="font-bold">{pump.flow_rate_m3h} m³/h</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Activity className="w-3 h-3 text-emerald-500" />
                                    <span className="font-bold">{pump.hmt_m || '-'} m</span>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-8 text-slate-400 italic text-sm">
                        Aucune pompe configurée.
                        <br />Cliquez sur + pour ajouter.
                    </div>
                )}
            </div>
        </div>
    );
};
