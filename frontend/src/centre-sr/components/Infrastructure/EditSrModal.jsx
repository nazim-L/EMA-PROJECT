import React, { useState, useEffect, useCallback } from 'react';
import axios from '../../../api/axios-sr';
import { X, Save, AlertTriangle, Droplets } from 'lucide-react';

// A simple, clean Input component pulled outside to prevent re-renders causing focus loss
const Input = React.memo(({ label, name, value, onChange, type = "text", ...props }) => (
    <div>
        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">{label}</label>
        <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            className="w-full bg-slate-50 border-2 border-transparent focus:bg-white focus:border-[#004d40] rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 outline-none transition-all"
            {...props}
        />
    </div>
));

const PumpRow = React.memo(({ pump, index, onChange }) => (
    <tr className="group hover:bg-slate-50 transition-colors">
        <td className="py-3 pl-2 pr-4">
            <div className="font-black text-slate-700 text-sm">{pump.reference}</div>
        </td>
        <td className="py-2 pr-4">
            <input type="number" className="w-full bg-slate-50 focus:bg-white border-2 border-transparent rounded-lg px-3 py-1.5 text-sm font-semibold outline-none focus:border-[#004d40] transition-colors"
                value={pump.hmt_m} onChange={e => onChange(index, 'hmt_m', e.target.value)} />
        </td>
        <td className="py-2 pr-4">
            <input type="number" className="w-full bg-slate-50 focus:bg-white border-2 border-transparent rounded-lg px-3 py-1.5 text-sm font-semibold outline-none focus:border-[#004d40] transition-colors"
                value={pump.flow_rate_m3h} onChange={e => onChange(index, 'flow_rate_m3h', e.target.value)} />
        </td>
        <td className="py-2 pr-2">
            <input type="number" className="w-full bg-slate-50 focus:bg-white border-2 border-transparent rounded-lg px-3 py-1.5 text-sm font-semibold outline-none focus:border-[#004d40] transition-colors"
                value={pump.power_kw} onChange={e => onChange(index, 'power_kw', e.target.value)} />
        </td>
    </tr>
));

export const EditSrModal = ({ isOpen, onClose, sr, onSuccess }) => {
    const [formData, setFormData] = useState({
        name: '', code: '', commune: '', location: '',
        capacity_nominal_m3h: '', hmt_m: '', power_installed_kw: '',
        number_of_pumps: '', nb_pompes_marche: '', nb_pompes_arret: '',
        type_pompage: '', destination_eaux: '', impact: '',
        annee_mise_service: '', annee_transfert_ona: '', etat: 'En service',
        pumps: [
            { reference: 'P1', hmt_m: '', flow_rate_m3h: '', power_kw: '' },
            { reference: 'P2', hmt_m: '', flow_rate_m3h: '', power_kw: '' },
            { reference: 'P3', hmt_m: '', flow_rate_m3h: '', power_kw: '' },
            { reference: 'P4', hmt_m: '', flow_rate_m3h: '', power_kw: '' }
        ]
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (sr) {
            const pumpCount = parseInt(sr.number_of_pumps, 10) || (sr.pumps ? Math.max(4, sr.pumps.length) : 4);
            const mappedPumps = Array(pumpCount).fill(null).map((_, i) => ({
                reference: `P${i + 1}`, hmt_m: '', flow_rate_m3h: '', power_kw: ''
            }));

            if (sr.pumps && sr.pumps.length > 0) {
                sr.pumps.forEach((p, i) => {
                    if (i < mappedPumps.length) {
                        mappedPumps[i] = {
                            reference: p.reference || `P${i + 1}`,
                            hmt_m: p.hmt_m || '',
                            flow_rate_m3h: p.flow_rate_m3h || '',
                            power_kw: p.power_kw || ''
                        };
                    }
                });
            }

            setFormData({
                name: sr.name || '',
                code: sr.code || '',
                commune: sr.commune || '',
                location: sr.location || '',
                capacity_nominal_m3h: sr.capacity_nominal_m3h || '',
                hmt_m: sr.hmt_m || '',
                power_installed_kw: sr.power_installed_kw || '',
                number_of_pumps: sr.number_of_pumps || pumpCount,
                nb_pompes_marche: sr.nb_pompes_marche || 0,
                nb_pompes_arret: sr.nb_pompes_arret || 0,
                type_pompage: sr.type_pompage || '',
                destination_eaux: sr.destination_eaux || '',
                impact: sr.impact || '',
                annee_mise_service: sr.annee_mise_service || '',
                annee_transfert_ona: sr.annee_transfert_ona || '',
                etat: sr.etat || 'En service',
                pumps: mappedPumps
            });
        }
    }, [sr]);

    const handleChange = useCallback((e) => {
        const { name, value } = e.target;

        if (name === 'number_of_pumps') {
            const count = parseInt(value, 10);
            if (!isNaN(count) && count >= 0 && count <= 20) {
                setFormData(prev => {
                    let newPumps = [...prev.pumps];
                    if (count > newPumps.length) {
                        for (let i = newPumps.length; i < count; i++) {
                            newPumps.push({ reference: `P${i + 1}`, hmt_m: '', flow_rate_m3h: '', power_kw: '' });
                        }
                    } else if (count < newPumps.length) {
                        newPumps = newPumps.slice(0, count);
                    }
                    return { ...prev, [name]: value, pumps: newPumps };
                });
                return;
            }
        }

        setFormData(prev => ({ ...prev, [name]: value }));
    }, []);

    const handlePumpChange = useCallback((index, field, value) => {
        setFormData(prev => {
            const newPumps = [...prev.pumps];
            newPumps[index] = { ...newPumps[index], [field]: value };
            return { ...prev, pumps: newPumps };
        });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Filter out empty pumps to avoid sending junk if they are all empty
            const payload = { ...formData };
            payload.pumps = payload.pumps.filter(p => p.hmt_m || p.flow_rate_m3h || p.power_kw);

            await axios.put(`/srs/${sr.id}`, payload);
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError('Erreur lors de la mise à jour.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-teal-50 flex items-center justify-center">
                            <Droplets className="w-5 h-5 text-[#004d40]" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-slate-800 tracking-tight">Fiche Technique SR</h2>
                            <p className="text-slate-400 font-bold text-xs">Station: {sr?.name} ({sr?.code})</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <X className="w-5 h-5 text-slate-400" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg flex items-center gap-2 font-bold text-sm mb-6 border border-red-100">
                            <AlertTriangle className="w-4 h-4" /> {error}
                        </div>
                    )}

                    <form id="edit-sr-form" onSubmit={handleSubmit} className="space-y-6">
                        {/* Section 1: Globals */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                            <h3 className="text-xs font-black uppercase text-slate-800 mb-4 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> Identité & Localisation
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <Input label="Nom de la SR" name="name" value={formData.name} onChange={handleChange} />
                                <Input label="Commune" name="commune" value={formData.commune} onChange={handleChange} />
                                <div className="md:col-span-2">
                                    <Input label="Localisation" name="location" value={formData.location} onChange={handleChange} placeholder="Ex: GPS ou Adresse" />
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Tech & Pumps */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-5">
                            <h3 className="text-xs font-black uppercase text-slate-800 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span> Caractéristiques Techniques & Pompes
                            </h3>

                            {/* Globals */}
                            <div className="grid grid-cols-2 md:grid-cols-6 gap-4 p-4 bg-teal-50/30 rounded-xl border border-teal-50">
                                <Input label="Capacité (m³/h)" name="capacity_nominal_m3h" type="number" value={formData.capacity_nominal_m3h} onChange={handleChange} />
                                <Input label="HMT Globale (m)" name="hmt_m" type="number" value={formData.hmt_m} onChange={handleChange} />
                                <Input label="Puissance Totale (kW)" name="power_installed_kw" type="number" value={formData.power_installed_kw} onChange={handleChange} />
                                <Input label="Nombre Total (N+1)" name="number_of_pumps" type="number" value={formData.number_of_pumps} onChange={handleChange} />
                                <Input label="En Marche" name="nb_pompes_marche" type="number" value={formData.nb_pompes_marche} onChange={handleChange} />
                                <Input label="À l'Arrêt" name="nb_pompes_arret" type="number" value={formData.nb_pompes_arret} onChange={handleChange} />
                            </div>

                            {/* Pumps Grid */}
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b-2 border-slate-100">
                                            <th className="pb-2 text-[10px] font-black uppercase text-slate-400 w-24 pl-2">Réf</th>
                                            <th className="pb-2 text-[10px] font-black uppercase text-slate-400">HMT (m)</th>
                                            <th className="pb-2 text-[10px] font-black uppercase text-slate-400">Débit Nominal (l/s ou m³/h)</th>
                                            <th className="pb-2 text-[10px] font-black uppercase text-slate-400">Puissance (kW)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {formData.pumps.map((pump, index) => (
                                            <PumpRow key={index} pump={pump} index={index} onChange={handlePumpChange} />
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Section 3: Context */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                            <h3 className="text-xs font-black uppercase text-slate-800 mb-4 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span> Contexte & État
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <Input label="Destination des Eaux" name="destination_eaux" value={formData.destination_eaux} onChange={handleChange} />
                                <Input label="Impact" name="impact" value={formData.impact} onChange={handleChange} />
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Type de Pompage</label>
                                    <select name="type_pompage" value={formData.type_pompage} onChange={handleChange}
                                        className="w-full bg-slate-50 border-2 border-transparent focus:bg-white focus:border-[#004d40] rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 outline-none transition-all">
                                        <option value="">Sélectionner...</option>
                                        <option value="Eaux Usées">Eaux Usées</option>
                                        <option value="Eaux Pluviales">Eaux Pluviales</option>
                                        <option value="Mixte">Mixte</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">État de la SR</label>
                                    <select name="etat" value={formData.etat} onChange={handleChange}
                                        className="w-full bg-slate-50 border-2 border-transparent focus:bg-white focus:border-[#004d40] rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 outline-none transition-all">
                                        <option value="En service">En service</option>
                                        <option value="À l'arrêt">À l'arrêt</option>
                                        <option value="En maintenance">En maintenance</option>
                                        <option value="Abandonnée">Abandonnée</option>
                                    </select>
                                </div>
                                <Input label="Mise en Service (Année)" name="annee_mise_service" type="number" value={formData.annee_mise_service} onChange={handleChange} />
                                <Input label="Transfert ONA (Année)" name="annee_transfert_ona" type="number" value={formData.annee_transfert_ona} onChange={handleChange} />
                            </div>
                        </div>
                    </form>
                </div>

                <div className="p-5 border-t border-slate-100 bg-white flex justify-end gap-3 shrink-0">
                    <button onClick={onClose} className="px-5 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors text-sm">
                        Annuler
                    </button>
                    <button onClick={handleSubmit} disabled={loading}
                        className="bg-[#004d40] hover:bg-[#003d33] text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-teal-900/20 flex items-center gap-2 transition-transform transform active:scale-95 disabled:opacity-50 disabled:scale-100">
                        {loading ? <span className="animate-pulse">Sauvegarde...</span> : <><Save className="w-4 h-4" /> Sauvegarder</>}
                    </button>
                </div>
            </div>
        </div>
    );
};
