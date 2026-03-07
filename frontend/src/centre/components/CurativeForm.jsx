import React, { useState, useEffect } from 'react';
import {
    Activity,
    ClipboardCheck,
    Truck,
    Users,
    Droplets,
    Trash2,
    MapPin,
    Hash,
    Briefcase,
    Construction,
    TrendingUp,
    AlertTriangle,
    CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';

const CURATIVE_MATERIALS = [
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

const CurativeForm = ({ data, onSave, loading }) => {
    const { user } = useAuth();
    const centre = user?.centre;

    const [formData, setFormData] = useState({
        wilaya_code: centre?.wilaya_code || '',
        wilaya_name: centre?.wilaya_name || '',
        nb_communes: 0,
        nature_incident: '',
        mesures_prises: '',
        nb_reclamations_total: 0,
        nb_reclamations_traitees: 0,
        nb_obstructions: 0,
        nb_obstructions_traitees: 0,
        nb_debordements: 0,
        nb_debordements_traitees: 0,
        nb_interventions_curatives: 0,
        dechets_evacues_m3: 0,
        epuisement_eaux_m3: 0,
        nb_cadres: 0,
        nb_agents: 0,
        moyens_materiels: {},
        ...data
    });

    const [natureData, setNatureData] = useState({
        points_noirs: 0,
        debordements: 0,
        obstructions: 0
    });

    useEffect(() => {
        if (data) {
            setFormData(prev => ({
                ...prev,
                ...data,
                moyens_materiels: data.moyens_materiels || {}
            }));

            // Reconstruct natureData from the stored string
            if (data.nature_incident) {
                const text = data.nature_incident;
                setNatureData({
                    points_noirs: parseInt(text.match(/(\d+)\s+Point noirs/i)?.[1] || 0, 10),
                    debordements: parseInt(text.match(/(\d+)\s+Débordements/i)?.[1] || 0, 10),
                    obstructions: parseInt(text.match(/(\d+)\s+Obstructions/i)?.[1] || 0, 10)
                });
            }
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

        let natureStrArr = [];
        if (natureData.points_noirs > 0) natureStrArr.push(`${String(natureData.points_noirs).padStart(2, '0')} Point noirs`);
        if (natureData.debordements > 0) natureStrArr.push(`${String(natureData.debordements).padStart(2, '0')} Débordements`);
        if (natureData.obstructions > 0) natureStrArr.push(`${String(natureData.obstructions).padStart(2, '0')} Obstructions`);

        const finalData = {
            ...formData,
            nature_incident: natureStrArr.join('\n')
        };

        onSave(finalData);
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
                    <div className="bg-ona-red p-2 rounded-xl shadow-lg shadow-ona-red/20">
                        <TrendingUp className="text-white w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-black text-ona-black uppercase tracking-tight ona-title">Performance Curative Hebdomadaire</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-3xl border-2 border-slate-50 shadow-sm text-center group hover:border-ona-red/20 transition-all">
                        <div className="text-[9px] font-black text-ona-gray uppercase tracking-[0.2em] mb-2 text-ona-red">Interventions Totales</div>
                        <div className="text-2xl font-black text-ona-black">{formData.nb_interventions_curatives}</div>
                        <div className="w-8 h-1 bg-ona-red/10 mx-auto mt-4 rounded-full"></div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border-2 border-slate-50 shadow-sm text-center group hover:border-ona-green/20 transition-all">
                        <div className="text-[9px] font-black text-ona-gray uppercase tracking-[0.2em] mb-2 text-ona-green">Réclamations Traitées</div>
                        <div className="text-2xl font-black text-ona-black">{formData.nb_reclamations_traitees} <span className="text-[10px] text-ona-gray">/ {formData.nb_reclamations_total}</span></div>
                        <div className="w-8 h-1 bg-ona-green/10 mx-auto mt-4 rounded-full"></div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border-2 border-slate-50 shadow-sm text-center group hover:border-amber-500/20 transition-all">
                        <div className="text-[9px] font-black text-ona-gray uppercase tracking-[0.2em] mb-2 text-amber-600">Obstructions Traitées</div>
                        <div className="text-2xl font-black text-ona-black">{formData.nb_obstructions_traitees} <span className="text-[10px] text-ona-gray">/ {formData.nb_obstructions}</span></div>
                        <div className="w-8 h-1 bg-amber-500/10 mx-auto mt-4 rounded-full"></div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border-2 border-slate-50 shadow-sm text-center group hover:border-blue-500/20 transition-all">
                        <div className="text-[9px] font-black text-ona-gray uppercase tracking-[0.2em] mb-2 text-blue-600">Débordements Traités</div>
                        <div className="text-2xl font-black text-ona-black">{formData.nb_debordements_traitees} <span className="text-[10px] text-ona-gray">/ {formData.nb_debordements}</span></div>
                        <div className="w-8 h-1 bg-blue-500/10 mx-auto mt-4 rounded-full"></div>
                    </div>
                </div>
            </div>

            {/* 3. Incident & Action Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="bg-ona-red/10 p-3 rounded-2xl">
                            <Activity className="text-ona-red w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-black text-ona-black uppercase tracking-tight ona-title">Nature de l'incident</h3>
                    </div>
                    <div className="space-y-4 mt-6">
                        {['points_noirs', 'debordements', 'obstructions'].map(type => {
                            const labels = {
                                points_noirs: "Point noirs",
                                debordements: "Débordements",
                                obstructions: "Obstructions"
                            };
                            return (
                                <div key={type} className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100 hover:border-ona-red/20 transition-all">
                                    <label className="font-black text-ona-gray uppercase tracking-widest text-xs">{labels[type]}</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={natureData[type] || ''}
                                        onChange={(e) => setNatureData(prev => ({ ...prev, [type]: parseInt(e.target.value) || 0 }))}
                                        placeholder="0"
                                        disabled={loading}
                                        className="w-24 bg-white border-2 border-slate-200 rounded-xl px-4 py-2 text-center text-ona-black font-black outline-none focus:border-ona-red transition-all"
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="bg-blue-50 p-3 rounded-2xl">
                            <ClipboardCheck className="text-blue-600 w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-black text-ona-black uppercase tracking-tight ona-title">Mesures prises</h3>
                    </div>
                    <textarea
                        name="mesures_prises"
                        value={formData.mesures_prises || ''}
                        onChange={handleChange}
                        disabled={loading}
                        rows="4"
                        placeholder="Actions correctives entreprises..."
                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-3xl px-6 py-5 text-ona-black font-medium outline-none focus:ring-4 focus:ring-ona-green/10 focus:border-ona-green transition-all resize-none shadow-inner"
                    ></textarea>
                </div>
            </div>

            {/* 4. Volumes & Resources Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

                {/* Volumes */}
                <div className="space-y-6">
                    <h3 className="text-xs font-black text-ona-gray uppercase tracking-[0.2em] mb-4 border-l-4 border-ona-green pl-4">Indicateurs de Volume Curatif</h3>
                    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm space-y-6">
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-ona-gray uppercase tracking-widest pl-1">
                                <Trash2 className="w-3 h-3 text-ona-green" /> Déchets évacués (m3)
                            </label>
                            <input
                                type="number"
                                name="dechets_evacues_m3"
                                value={formData.dechets_evacues_m3}
                                onChange={handleChange}
                                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-3 text-lg font-black text-ona-black outline-none focus:border-ona-green transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-ona-gray uppercase tracking-widest pl-1">
                                <Droplets className="w-3 h-3 text-ona-green" /> Épuisement eaux usées (m3)
                            </label>
                            <input
                                type="number"
                                name="epuisement_eaux_m3"
                                value={formData.epuisement_eaux_m3}
                                onChange={handleChange}
                                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-3 text-lg font-black text-ona-black outline-none focus:border-ona-green transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Moyens Humains */}
                <div className="space-y-6">
                    <h3 className="text-xs font-black text-ona-gray uppercase tracking-[0.2em] mb-4 border-l-4 border-blue-600 pl-4">Moyens Humains Engagés</h3>
                    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm space-y-6">
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-ona-gray uppercase tracking-widest pl-1">
                                <Users className="w-3 h-3 text-blue-600" /> Nombre de Cadres
                            </label>
                            <input
                                type="number"
                                name="nb_cadres"
                                value={formData.nb_cadres}
                                onChange={handleChange}
                                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-3 text-lg font-black text-ona-black outline-none focus:border-blue-600 transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-ona-gray uppercase tracking-widest pl-1">
                                <Users className="w-3 h-3 text-blue-600" /> Nombre d'Agents
                            </label>
                            <input
                                type="number"
                                name="nb_agents"
                                value={formData.nb_agents}
                                onChange={handleChange}
                                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-3 text-lg font-black text-ona-black outline-none focus:border-blue-600 transition-all"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* 5. Structured Material Section */}
            <div className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-xl border-t-[8px] border-t-amber-500">
                <div className="flex items-center gap-5 mb-12">
                    <div className="bg-amber-50 p-4 rounded-2xl shadow-sm">
                        <Truck className="text-amber-600 w-8 h-8" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-ona-black uppercase tracking-tight ona-title leading-none mb-1">Moyens Matériels Curatifs</h3>
                        <p className="text-ona-gray font-bold text-xs uppercase tracking-widest">Saisissez les quantités pour chaque équipement</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {CURATIVE_MATERIALS.map(material => (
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
                                    className="w-full bg-white border-2 border-slate-100 rounded-xl px-4 py-3 text-ona-black font-black outline-none focus:border-amber-500 transition-all pr-12 shadow-sm"
                                />
                            </div>
                        </div>
                    ))}
                </div>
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
                            <ClipboardCheck className="w-8 h-8" strokeWidth={3} />
                            SAUVEGARDER LE BILAN CURATIF
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};

export default CurativeForm;
