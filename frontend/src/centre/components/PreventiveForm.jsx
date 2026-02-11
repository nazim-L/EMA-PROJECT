import React, { useState, useEffect } from 'react';
import {
    Activity,
    Target,
    Droplets,
    Users,
    Truck,
    MapPin,
    Hash,
    Search,
    ClipboardList,
    TrendingUp,
    Construction
} from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';

const PREVENTIVE_MATERIALS = [
    "Hydrocureuse",
    "Hydrocureuse tractable",
    "Mini Hydrocureuse sur châssis",
    "Vidangeuse",
    "Poste à soudure",
    "Motopompe",
    "Camion à benne",
    "Camion double cabine",
    "Camion-citerne",
    "Camion à Plateau",
    "Treuil",
    "Rétro-chargeur",
    "Tracteur",
    "Remorque",
    "Scie à sol",
    "Compresseur",
    "Véhicule Pick up",
    "Détecteur de métaux",
    "Marteau Piqueur électrique",
    "Détecteur de Gaz"
];

const PreventiveForm = ({ data, onSave, loading }) => {
    const { user } = useAuth();
    const centre = user?.centre;

    const [formData, setFormData] = useState({
        wilaya_code: centre?.wilaya_code || '',
        wilaya_name: centre?.wilaya_name || '',
        nb_communes: 0,
        lineaire_cure_ml: 0,
        nb_regards_cures: 0,
        nb_avaloirs_cures: 0,
        caniveaux_cures_ml: 0,
        dechets_evacues_m3: 0,
        nb_visites_ouvrages: 0,
        nb_cadres: 0,
        nb_agents: 0,
        moyens_materiels: {}, // Structured JSON object
        observations: '',
        ...data
    });

    useEffect(() => {
        if (data) {
            setFormData(prev => ({
                ...prev,
                ...data,
                moyens_materiels: data.moyens_materiels || {}
            }));
        }
    }, [data]);

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? parseFloat(value) || 0 : value
        }));
    };

    const handleMaterialChange = (material, value) => {
        setFormData(prev => ({
            ...prev,
            moyens_materiels: {
                ...prev.moyens_materiels,
                [material]: parseInt(value) || 0
            }
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-12 animate-in fade-in duration-500">
            {/* 1. Identification Section */}
            <div className="bg-slate-50/50 p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <div className="flex items-center gap-4 mb-8">
                    <div className="bg-ona-green/10 p-3 rounded-2xl">
                        <MapPin className="text-ona-green w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-black text-ona-black uppercase tracking-tight ona-title">Identification Géo-Administrative</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-ona-gray uppercase tracking-widest pl-1">Code Wilaya</label>
                        <div className="relative">
                            <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray/40" />
                            <input
                                type="text"
                                value={formData.wilaya_code}
                                readOnly
                                className="w-full bg-white border-2 border-slate-100 rounded-2xl pl-12 pr-6 py-4 text-ona-black font-bold outline-none"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-ona-gray uppercase tracking-widest pl-1">Wilaya</label>
                        <input
                            type="text"
                            value={formData.wilaya_name}
                            readOnly
                            className="w-full bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-ona-black font-bold outline-none"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-ona-gray uppercase tracking-widest pl-1">Nombre de Communes</label>
                        <input
                            type="number"
                            name="nb_communes"
                            value={formData.nb_communes}
                            onChange={handleChange}
                            disabled={loading}
                            className="w-full bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-ona-black font-bold outline-none focus:ring-4 focus:ring-ona-green/10 focus:border-ona-green transition-all"
                        />
                    </div>
                </div>
            </div>

            {/* 2. Performance Aggregated Section */}
            <div className="space-y-6">
                <div className="flex items-center gap-4 mb-2">
                    <div className="bg-ona-green p-2 rounded-xl">
                        <TrendingUp className="text-white w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-black text-ona-black uppercase tracking-tight ona-title">Performance Mensuelle Consolidée</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    <div className="bg-white p-6 rounded-3xl border-2 border-slate-50 shadow-sm text-center group hover:border-ona-green/20 transition-all">
                        <div className="text-[9px] font-black text-ona-gray uppercase tracking-[0.2em] mb-2">Linéaire Curé</div>
                        <div className="text-2xl font-black text-ona-green">{formData.lineaire_cure_ml} <span className="text-[10px] text-ona-gray italic">ML</span></div>
                        <div className="w-8 h-1 bg-ona-green/10 mx-auto mt-4 rounded-full"></div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border-2 border-slate-50 shadow-sm text-center group hover:border-ona-green/20 transition-all">
                        <div className="text-[9px] font-black text-ona-gray uppercase tracking-[0.2em] mb-2">Regards Curés</div>
                        <div className="text-2xl font-black text-ona-green">{formData.nb_regards_cures}</div>
                        <div className="w-8 h-1 bg-ona-green/10 mx-auto mt-4 rounded-full"></div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border-2 border-slate-50 shadow-sm text-center group hover:border-ona-green/20 transition-all">
                        <div className="text-[9px] font-black text-ona-gray uppercase tracking-[0.2em] mb-2">Avaloirs Curés</div>
                        <div className="text-2xl font-black text-ona-green">{formData.nb_avaloirs_cures}</div>
                        <div className="w-8 h-1 bg-ona-green/10 mx-auto mt-4 rounded-full"></div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border-2 border-slate-50 shadow-sm text-center group hover:border-ona-green/20 transition-all">
                        <div className="text-[9px] font-black text-ona-gray uppercase tracking-[0.2em] mb-2">Caniveaux</div>
                        <div className="text-2xl font-black text-ona-green">{formData.caniveaux_cures_ml} <span className="text-[10px] text-ona-gray italic">ML</span></div>
                        <div className="w-8 h-1 bg-ona-green/10 mx-auto mt-4 rounded-full"></div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border-2 border-slate-50 shadow-sm text-center group hover:border-ona-green/20 transition-all">
                        <div className="text-[9px] font-black text-ona-gray uppercase tracking-[0.2em] mb-2">Déchets</div>
                        <div className="text-2xl font-black text-ona-green">{formData.dechets_evacues_m3} <span className="text-[10px] text-ona-gray italic">M3</span></div>
                        <div className="w-8 h-1 bg-ona-green/10 mx-auto mt-4 rounded-full"></div>
                    </div>
                </div>
            </div>

            {/* 3. Manual Inputs & Human Resources */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="bg-amber-50 p-3 rounded-2xl">
                            <Search className="text-amber-600 w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-black text-ona-black uppercase tracking-tight ona-title">Inspection & Contrôle</h3>
                    </div>
                    <div className="space-y-4">
                        <label className="text-[10px] font-black text-ona-gray uppercase tracking-widest pl-1">Nb Visites des Ouvrages</label>
                        <input
                            type="number"
                            name="nb_visites_ouvrages"
                            value={formData.nb_visites_ouvrages}
                            onChange={handleChange}
                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-ona-black font-bold outline-none focus:border-amber-500 transition-all"
                        />
                    </div>
                </div>

                <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="bg-blue-50 p-3 rounded-2xl">
                            <Users className="text-blue-600 w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-black text-ona-black uppercase tracking-tight ona-title">Moyens Humains Engagés</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-ona-gray uppercase tracking-widest pl-1">Nombre de Cadres</label>
                            <input
                                type="number"
                                name="nb_cadres"
                                value={formData.nb_cadres}
                                onChange={handleChange}
                                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-ona-black font-bold outline-none focus:border-blue-600 transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-ona-gray uppercase tracking-widest pl-1">Nombre d'Agents</label>
                            <input
                                type="number"
                                name="nb_agents"
                                value={formData.nb_agents}
                                onChange={handleChange}
                                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-ona-black font-bold outline-none focus:border-blue-600 transition-all"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. Structured Material Section */}
            <div className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-xl border-t-[8px] border-t-amber-500">
                <div className="flex items-center gap-5 mb-12">
                    <div className="bg-amber-50 p-4 rounded-2xl shadow-sm">
                        <Truck className="text-amber-600 w-8 h-8" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-ona-black uppercase tracking-tight ona-title leading-none mb-1">Moyens Matériels Hebdomadaires</h3>
                        <p className="text-ona-gray font-bold text-xs uppercase tracking-widest">Saisissez les quantités pour chaque équipement</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {PREVENTIVE_MATERIALS.map(material => (
                        <div key={material} className="group bg-slate-50/50 hover:bg-white hover:shadow-xl hover:shadow-amber-500/5 p-5 rounded-2xl border-2 border-transparent hover:border-amber-100 transition-all duration-300">
                            <label className="text-[10px] font-black text-ona-gray uppercase tracking-widest block mb-3 group-hover:text-amber-600 transition-colors">
                                {material}
                            </label>
                            <div className="relative">
                                <Construction className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-hover:text-amber-300 transition-colors" />
                                <input
                                    type="number"
                                    min="0"
                                    value={(formData.moyens_materiels && formData.moyens_materiels[material]) || 0}
                                    onChange={(e) => handleMaterialChange(material, e.target.value)}
                                    className="w-full bg-white border-2 border-slate-100 rounded-xl px-4 py-3 text-ona-black font-black outline-none focus:border-amber-500 transition-all pr-12"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 5. Observations */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                <div className="flex items-center gap-4 mb-2">
                    <div className="bg-slate-50 p-3 rounded-2xl">
                        <ClipboardList className="text-slate-600 w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-black text-ona-black uppercase tracking-tight ona-title">Observations Techniques</h3>
                </div>
                <textarea
                    name="observations"
                    value={formData.observations || ''}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Observations techniques..."
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-3xl px-6 py-5 text-ona-black font-medium outline-none focus:border-amber-500 transition-all resize-none"
                ></textarea>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end pt-8">
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-ona-green hover:bg-green-700 text-white px-20 py-8 rounded-[2.5rem] font-black shadow-2xl shadow-green-700/30 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 text-xl uppercase tracking-widest ona-title flex items-center gap-6"
                >
                    {loading ? (
                        <>
                            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-white"></div>
                            ENREGISTREMENT...
                        </>
                    ) : (
                        <>
                            <Target className="w-8 h-8" strokeWidth={3} />
                            SAUVEGARDER LE BILAN
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};

export default PreventiveForm;
