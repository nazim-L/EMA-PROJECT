import React, { useState } from 'react';
import { X, Plus, Trash2, Save } from 'lucide-react';
import axios from '../../../api/axios-sr';

export const CreateSrModal = ({ isOpen, onClose, onSuccess }) => {
    if (!isOpen) return null;

    const [msg, setMsg] = useState(null);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        code: '',
        name: '',
        commune: '',
        location: '',
        capacity_nominal_m3h: '',
        hmt_m: '',
        power_installed_kw: '',
        number_of_pumps: 2
    });

    // Dynamic Pumps State
    const [pumps, setPumps] = useState([
        { reference: '', power_kw: '', flow_rate_m3h: '' },
        { reference: '', power_kw: '', flow_rate_m3h: '' }
    ]);

    const handlePumpChange = (index, field, value) => {
        const newPumps = [...pumps];
        newPumps[index][field] = value;
        setPumps(newPumps);
    };

    const addPump = () => {
        setPumps([...pumps, { reference: '', power_kw: '', flow_rate_m3h: '' }]);
        setFormData(prev => ({ ...prev, number_of_pumps: prev.number_of_pumps + 1 }));
    };

    const removePump = (index) => {
        if (pumps.length <= 1) return;
        const newPumps = pumps.filter((_, i) => i !== index);
        setPumps(newPumps);
        setFormData(prev => ({ ...prev, number_of_pumps: prev.number_of_pumps - 1 }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMsg(null);

        try {
            // Defaults for simplification
            const generatedCode = `SR_${Date.now().toString().slice(-6)}`;

            const payload = {
                name: formData.name,
                code: generatedCode,
                commune: 'Non spécifiée', // Default
                location: '',
                capacity_nominal_m3h: 0,
                hmt_m: 0,
                power_installed_kw: 0,
                number_of_pumps: 1,
                pumps: [
                    { reference: 'Pompe 1', power_kw: 0, flow_rate_m3h: 0 }
                ]
            };

            await axios.post('/srs', payload);
            setMsg({ type: 'success', text: 'Station créée avec succès !' });
            setTimeout(() => {
                onSuccess();
                onClose();
            }, 1000);
        } catch (error) {
            setMsg({ type: 'error', text: error.response?.data?.message || 'Erreur lors de la création' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-[2rem] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 flex flex-col">

                {/* Header */}
                <div className="p-8 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Nouvelle Station (SR)</h2>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Configuration de l'infrastructure</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <X className="w-6 h-6 text-slate-400" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    {msg && (
                        <div className={`p-4 rounded-xl text-sm font-bold ${msg.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                            {msg.text}
                        </div>
                    )}

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Nom de la station</label>
                            <input
                                required
                                autoFocus
                                type="text"
                                placeholder="Entrez le nom de la station (Ex: Station A)"
                                className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl px-6 py-4 font-bold text-lg outline-none focus:border-[#004d40] focus:ring-4 focus:ring-[#004d40]/10 transition-all text-slate-800 placeholder:text-slate-300"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                            />
                            <p className="text-[10px] text-slate-400 font-medium pl-2">
                                * Un code unique et une pompe par défaut seront générés automatiquement.
                            </p>
                        </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100">
                        <button
                            type="submit"
                            disabled={loading || !formData.name.trim()}
                            className="bg-[#004d40] hover:bg-[#00251a] text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-teal-900/20 flex items-center gap-3 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <span className="animate-pulse">Création...</span>
                            ) : (
                                <>
                                    <Save className="w-5 h-5" />
                                    <span>Créer la Station</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
