import React, { useState, useEffect } from 'react';
import {
    X,
    Save,
    Building2
} from 'lucide-react';

const CommuneFormModal = ({ commune, onSave, onClose }) => {
    const [formData, setFormData] = useState({
        name: ''
    });

    useEffect(() => {
        if (commune) {
            setFormData({
                name: commune.name || ''
            });
        }
    }, [commune]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Since the backend might require a 'code', we'll generate one if it's missing
        // or just let the backend handle it if we updated the migration.
        // For now, we'll send the name and let the parent handle the API call.
        onSave(formData);
    };

    const labelClasses = "text-[10px] font-black uppercase tracking-[0.2em] text-ona-gray mb-2 block ona-title";
    const inputClasses = "w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3.5 text-ona-black font-bold focus:ring-4 focus:ring-ona-green/10 focus:border-ona-green outline-none transition-all";

    return (
        <div className="fixed inset-0 bg-ona-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
            <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="bg-ona-green p-8 text-white relative">
                    <div className="flex items-center gap-4">
                        <div className="bg-white/20 p-2.5 rounded-xl">
                            <Building2 className="w-6 h-6" strokeWidth={2.5} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black ona-title tracking-tight uppercase">
                                {commune ? 'Modifier' : 'Ajouter'} <span className="text-white/80">Commune</span>
                            </h2>
                            <p className="text-white/60 text-xs font-bold uppercase tracking-widest mt-0.5">Configuration du territoire</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="absolute top-8 right-8 p-2 hover:bg-white/10 rounded-full transition-colors"
                    >
                        <X className="w-6 h-6" strokeWidth={2.5} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-10 space-y-8">
                    <div className="space-y-6">
                        <div className="space-y-1">
                            <label className={labelClasses}>Nom de la Commune</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Entrez le nom de la commune..."
                                className={inputClasses}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-8 py-4 rounded-2xl text-ona-gray hover:text-ona-black font-black uppercase text-xs tracking-widest transition-all"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            className="bg-ona-green hover:bg-green-700 text-white px-10 py-4 rounded-[1.2rem] font-black shadow-xl shadow-green-700/20 transition-all flex items-center gap-3 uppercase text-xs tracking-widest ona-title"
                        >
                            <Save className="w-5 h-5 text-white/70" strokeWidth={2.5} />
                            Enregistrer
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CommuneFormModal;
