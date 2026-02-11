import React, { useState, useEffect } from 'react';
import {
    Wrench,
    Truck,
    Users,
    Fuel,
    ShieldAlert,
    HardHat,
    Coins,
    Save,
    Calculator
} from 'lucide-react';

const FraisForm = ({ data, onSave, isLocked, loading }) => {
    const [formData, setFormData] = useState({
        achats_materiels_materiaux: 0,
        achats_pdr: 0,
        achats_outillages: 0,
        prestations_exterieures: 0,
        carburants_lubrifiants: 0,
        epi: 0,
        location_sous_traitance: 0,
        quincaillerie: 0
    });

    useEffect(() => {
        if (data) {
            setFormData(prev => ({ ...prev, ...data }));
        } else {
            // Reset state if no data is provided
            setFormData({
                achats_materiels_materiaux: 0,
                achats_pdr: 0,
                achats_outillages: 0,
                prestations_exterieures: 0,
                carburants_lubrifiants: 0,
                epi: 0,
                location_sous_traitance: 0,
                quincaillerie: 0
            });
        }
    }, [data]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value === '' ? '' : parseFloat(value) || 0
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    const totalMaintenance = (
        (parseFloat(formData.achats_materiels_materiaux) || 0) +
        (parseFloat(formData.achats_pdr) || 0) +
        (parseFloat(formData.achats_outillages) || 0) +
        (parseFloat(formData.prestations_exterieures) || 0)
    ).toLocaleString();

    const totalAutres = (
        (parseFloat(formData.carburants_lubrifiants) || 0) +
        (parseFloat(formData.epi) || 0) +
        (parseFloat(formData.location_sous_traitance) || 0) +
        (parseFloat(formData.quincaillerie) || 0)
    ).toLocaleString();

    const sectionTitleClasses = "text-sm font-black uppercase tracking-[0.2em] text-ona-green mb-8 flex items-center justify-between ona-title border-l-4 border-ona-green pl-4 w-full";
    const labelClasses = "text-[11px] font-bold uppercase tracking-widest text-ona-gray mb-2 block px-1";
    const inputClasses = "w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3.5 text-ona-black font-bold focus:ring-4 focus:ring-ona-green/10 focus:border-ona-green outline-none transition-all disabled:opacity-50 disabled:bg-slate-100 placeholder:text-ona-gray/30";

    return (
        <form onSubmit={handleSubmit} className="space-y-12">

            {/* 1 : Frais de maintenance matériaux et matériel en DA */}
            <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-ona-green/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>

                <div className={sectionTitleClasses}>
                    <div className="flex items-center gap-3">
                        <Wrench className="w-5 h-5" />
                        1 : Frais de maintenance matériaux et matériel en DA
                    </div>
                    <div className="bg-ona-green/10 text-ona-green px-4 py-1 rounded-full text-[10px] font-black tracking-widest flex items-center gap-2">
                        <Calculator className="w-3 h-3" />
                        TOTAL: {totalMaintenance} DA
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
                    <div className="space-y-1">
                        <label className={labelClasses}>Achats matériels et matériaux</label>
                        <input type="number" step="0.01" name="achats_materiels_materiaux" value={formData.achats_materiels_materiaux} onChange={handleChange} disabled={isLocked || loading} className={inputClasses} />
                    </div>
                    <div className="space-y-1">
                        <label className={labelClasses}>Achat PDR et petits Equipements</label>
                        <input type="number" step="0.01" name="achats_pdr" value={formData.achats_pdr} onChange={handleChange} disabled={isLocked || loading} className={inputClasses} />
                    </div>
                    <div className="space-y-1">
                        <label className={labelClasses}>Achat Matériels et outillages</label>
                        <input type="number" step="0.01" name="achats_outillages" value={formData.achats_outillages} onChange={handleChange} disabled={isLocked || loading} className={inputClasses} />
                    </div>
                    <div className="space-y-1">
                        <label className={labelClasses}>Prestations et réparations à l'extérieur</label>
                        <input type="number" step="0.01" name="prestations_exterieures" value={formData.prestations_exterieures} onChange={handleChange} disabled={isLocked || loading} className={inputClasses} />
                    </div>
                </div>
            </div>

            {/* 3 : Autres frais d'exploitation en DA (TTC) */}
            <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-ona-green/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>

                <div className={sectionTitleClasses}>
                    <div className="flex items-center gap-3">
                        <Coins className="w-5 h-5" />
                        3 : Autres frais d'exploitation en DA (TTC)
                    </div>
                    <div className="bg-ona-green/10 text-ona-green px-4 py-1 rounded-full text-[10px] font-black tracking-widest flex items-center gap-2">
                        <Calculator className="w-3 h-3" />
                        TOTAL: {totalAutres} DA
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
                    <div className="space-y-1">
                        <label className={labelClasses}>Carburants et lubrifiants</label>
                        <div className="relative">
                            <Fuel className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                            <input type="number" step="0.01" name="carburants_lubrifiants" value={formData.carburants_lubrifiants} onChange={handleChange} disabled={isLocked || loading} className={`${inputClasses} pl-12`} />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className={labelClasses}>EPI</label>
                        <div className="relative">
                            <HardHat className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                            <input type="number" step="0.01" name="epi" value={formData.epi} onChange={handleChange} disabled={isLocked || loading} className={`${inputClasses} pl-12`} />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className={labelClasses}>Location et Travaux Sous traités</label>
                        <div className="relative">
                            <Truck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                            <input type="number" step="0.01" name="location_sous_traitance" value={formData.location_sous_traitance} onChange={handleChange} disabled={isLocked || loading} className={`${inputClasses} pl-12`} />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className={labelClasses}>Quincaillerie, robinetterie, ...</label>
                        <div className="relative">
                            <ShieldAlert className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                            <input type="number" step="0.01" name="quincaillerie" value={formData.quincaillerie} onChange={handleChange} disabled={isLocked || loading} className={`${inputClasses} pl-12`} />
                        </div>
                    </div>
                </div>
            </div>

            {!isLocked && (
                <div className="flex justify-end pt-10">
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-ona-green hover:bg-green-700 text-white px-16 py-5 rounded-[1.5rem] font-black shadow-2xl shadow-green-700/25 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center gap-4 uppercase tracking-[0.2em] text-sm ona-title"
                    >
                        {loading ? <Save className="animate-spin w-5 h-5" /> : <Save className="w-5 h-5" />}
                        {loading ? 'ENREGISTREMENT...' : 'Enregistrer les Frais'}
                    </button>
                </div>
            )}
        </form>
    );
};

export default FraisForm;
