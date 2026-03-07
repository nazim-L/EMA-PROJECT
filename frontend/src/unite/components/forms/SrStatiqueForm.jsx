import React from 'react';
import FormField from './FormField';

const SrStatiqueForm = ({ formData, setFormData, isLocked }) => {
    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const pumpSpecs = ['hmt', 'debit', 'puissance'];
    const pumpLabels = { hmt: 'HMT (m)', debit: 'Débit (l/s)', puissance: 'Puissance (kW)' };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* 1. Identification & History */}
            <section className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                    Identification & Historique
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <FormField label="Nom de la SR" value={formData.nom_sr} onChange={e => handleChange('nom_sr', e.target.value)} isLocked={isLocked} required />
                    <FormField label="Localisation" value={formData.localisation} onChange={e => handleChange('localisation', e.target.value)} isLocked={isLocked} />
                    <FormField label="État de la SR" value={formData.etat} onChange={e => handleChange('etat', e.target.value)} isLocked={isLocked} />
                    <FormField label="Année de Mise en service" type="number" value={formData.annee_service} onChange={e => handleChange('annee_service', e.target.value)} isLocked={isLocked} />
                    <FormField label="Année de transfert à l'ONA" type="number" value={formData.annee_transfert_ona} onChange={e => handleChange('annee_transfert_ona', e.target.value)} isLocked={isLocked} />
                    <FormField label="Nombre de Pompes (N+1)" type="number" value={formData.nb_pompes_n_plus_1} onChange={e => handleChange('nb_pompes_n_plus_1', e.target.value)} isLocked={isLocked} />
                </div>
            </section>

            {/* 2. Pumps Detailed Data */}
            <section className="bg-white p-6 rounded-[2rem] border-2 border-yellow-100 shadow-sm shadow-yellow-50 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                    <span className="text-6xl font-black text-yellow-500 uppercase">PUMPS</span>
                </div>

                <h4 className="text-sm font-black text-yellow-600 uppercase tracking-widest mb-6 flex items-center gap-2 relative z-10">
                    <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                    Caractéristiques des Pompes
                </h4>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-separate border-spacing-x-4 border-spacing-y-4">
                        <thead>
                            <tr>
                                <th className="text-[10px] font-black uppercase text-slate-400 px-2">Paramètre</th>
                                {[...Array(Math.max(1, Math.min(4, parseInt(formData.nb_pompes_n_plus_1 || 0))))].map((_, i) => (
                                    <th key={i + 1} className="text-center font-black text-slate-700 bg-slate-50 py-2 rounded-xl text-xs">P N° {i + 1}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {pumpSpecs.map(spec => (
                                <tr key={spec}>
                                    <td className="text-xs font-bold text-slate-500 whitespace-nowrap">{pumpLabels[spec]}</td>
                                    {[...Array(Math.max(1, Math.min(4, parseInt(formData.nb_pompes_n_plus_1 || 0))))].map((_, i) => {
                                        const p = i + 1;
                                        return (
                                            <td key={p}>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    className={`w-full bg-slate-50 border-none rounded-xl py-2.5 px-3 text-sm font-bold focus:ring-2 focus:ring-yellow-500/20 transition-all ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                    value={formData[`p${p}_${spec}`] || ''}
                                                    onChange={(e) => !isLocked && handleChange(`p${p}_${spec}`, e.target.value)}
                                                    disabled={isLocked}
                                                />
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* 3. Exploitation & Technical Details */}
            <section className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                    Exploitation & Détails Techniques
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <FormField label="Pompes à l'arrêt" type="number" value={formData.nb_pompes_arret} onChange={e => handleChange('nb_pompes_arret', e.target.value)} isLocked={isLocked} />
                    <FormField label="Pompes en marche" type="number" value={formData.nb_pompes_marche} onChange={e => handleChange('nb_pompes_marche', e.target.value)} isLocked={isLocked} />
                    <FormField label="Type de pompage" value={formData.type_pompage} onChange={e => handleChange('type_pompage', e.target.value)} isLocked={isLocked} />
                    <FormField label="Destination des eaux" value={formData.destination_eaux} onChange={e => handleChange('destination_eaux', e.target.value)} isLocked={isLocked} />
                    <FormField label="Impact" value={formData.impact} onChange={e => handleChange('impact', e.target.value)} isLocked={isLocked} />
                </div>
            </section>
        </div>
    );
};

export default SrStatiqueForm;
