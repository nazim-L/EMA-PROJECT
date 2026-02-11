import React from 'react';
import {
    MapPin,
    Activity,
    Users,
    Truck,
    TrendingUp,
    ClipboardCheck,
    AlertTriangle,
    Trash2,
    Droplets
} from 'lucide-react';

const WeeklyCurativeTable = ({ data }) => {
    if (!data) return null;

    const materials = data.moyens_materiels || {};
    const materialList = Object.entries(materials).filter(([_, val]) => val > 0);

    const sectionHeaderClasses = "bg-slate-50 p-4 border-l-4 border-ona-red flex items-center gap-3 mt-8 mb-4";
    const sectionTitleClasses = "text-sm font-black text-ona-black uppercase tracking-widest ona-title";
    const gridItemClasses = "bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-center transition-all hover:shadow-md";
    const labelClasses = "text-[9px] font-black text-ona-gray uppercase tracking-[0.2em] mb-2";
    const valueClasses = "text-xl font-black text-ona-black";

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* 1. Géo-Administrative */}
            <div className={sectionHeaderClasses}>
                <MapPin className="w-5 h-5 text-ona-red" />
                <h3 className={sectionTitleClasses}>Identification Géo-Administrative</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className={gridItemClasses}>
                    <span className={labelClasses}>Wilaya</span>
                    <span className={valueClasses}>{data.wilaya_name} ({data.wilaya_code})</span>
                </div>
                <div className={gridItemClasses}>
                    <span className={labelClasses}>Nombre de Communes</span>
                    <span className={valueClasses}>{data.nb_communes}</span>
                </div>
            </div>

            {/* 2. Performance Consolidée */}
            <div className={sectionHeaderClasses}>
                <TrendingUp className="w-5 h-5 text-ona-red" />
                <h3 className={sectionTitleClasses}>Performance Curative Consolideé</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className={gridItemClasses}>
                    <span className={labelClasses}>Interventions Totales</span>
                    <span className={valueClasses + " text-ona-red"}>{data.nb_interventions_curatives}</span>
                </div>
                <div className={gridItemClasses}>
                    <span className={labelClasses}>Réclamations Traitées</span>
                    <div className="flex items-baseline gap-2">
                        <span className={valueClasses}>{data.nb_reclamations_traitees}</span>
                        <span className="text-xs font-bold text-ona-gray">/ {data.nb_reclamations_total}</span>
                    </div>
                </div>
                <div className={gridItemClasses}>
                    <span className={labelClasses}>Obstructions Traitées</span>
                    <div className="flex items-baseline gap-2">
                        <span className={valueClasses}>{data.nb_obstructions_traitees}</span>
                        <span className="text-xs font-bold text-ona-gray">/ {data.nb_obstructions}</span>
                    </div>
                </div>
                <div className={gridItemClasses}>
                    <span className={labelClasses}>Débordements Traités</span>
                    <div className="flex items-baseline gap-2">
                        <span className={valueClasses}>{data.nb_debordements_traitees}</span>
                        <span className="text-xs font-bold text-ona-gray">/ {data.nb_debordements}</span>
                    </div>
                </div>
            </div>

            {/* 3. Ressources & Environnement */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <div className={sectionHeaderClasses}>
                        <Users className="w-5 h-5 text-ona-red" />
                        <h3 className={sectionTitleClasses}>Moyens Humains</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <div className={gridItemClasses}>
                            <span className={labelClasses}>Cadres</span>
                            <span className={valueClasses}>{data.nb_cadres}</span>
                        </div>
                        <div className={gridItemClasses}>
                            <span className={labelClasses}>Agents</span>
                            <span className={valueClasses}>{data.nb_agents}</span>
                        </div>
                    </div>
                </div>
                <div>
                    <div className={sectionHeaderClasses}>
                        <Trash2 className="w-5 h-5 text-ona-red" />
                        <h3 className={sectionTitleClasses}>Volumes Evacués</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <div className={gridItemClasses}>
                            <span className={labelClasses}>Déchets</span>
                            <span className={valueClasses}>{data.dechets_evacues_m3} <span className="text-[10px] text-ona-gray italic">M3</span></span>
                        </div>
                        <div className={gridItemClasses}>
                            <span className={labelClasses}>Eaux Usées</span>
                            <span className={valueClasses}>{data.epuisement_eaux_m3} <span className="text-[10px] text-ona-gray italic">M3</span></span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. Moyens Matériels */}
            <div className={sectionHeaderClasses}>
                <Truck className="w-5 h-5 text-ona-red" />
                <h3 className={sectionTitleClasses}>Moyens Matériels Curatifs</h3>
            </div>
            {materialList.length > 0 ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {materialList.map(([name, qty]) => (
                        <div key={name} className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                            <span className="text-[11px] font-bold text-ona-black uppercase tracking-tight">{name}</span>
                            <span className="bg-ona-red text-white px-3 py-1 rounded-lg text-xs font-black">{qty}</span>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-ona-gray font-bold text-sm">
                    Aucun matériel enregistré
                </div>
            )}

            {/* 5. Incidents & Mesures */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <div className={sectionHeaderClasses}>
                        <Activity className="w-5 h-5 text-ona-red" />
                        <h3 className={sectionTitleClasses}>Nature de l'incident</h3>
                    </div>
                    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm min-h-[100px] text-ona-black font-medium text-sm">
                        {data.nature_incident || "Non spécifiée."}
                    </div>
                </div>
                <div className="space-y-4">
                    <div className={sectionHeaderClasses}>
                        <ClipboardCheck className="w-5 h-5 text-ona-red" />
                        <h3 className={sectionTitleClasses}>Mesures prises</h3>
                    </div>
                    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm min-h-[100px] text-ona-black font-medium text-sm">
                        {data.mesures_prises || "Aucune mesure documentée."}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WeeklyCurativeTable;
