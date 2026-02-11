import React from 'react';
import {
    MapPin,
    Target,
    Users,
    Truck,
    TrendingUp,
    ClipboardList,
    Search,
    Hash
} from 'lucide-react';

const WeeklyPreventiveTable = ({ data }) => {
    if (!data) return null;

    const materials = data.moyens_materiels || {};
    const materialList = Object.entries(materials).filter(([_, val]) => val > 0);

    const sectionHeaderClasses = "bg-slate-50 p-4 border-l-4 border-ona-green flex items-center gap-3 mt-8 mb-4";
    const sectionTitleClasses = "text-sm font-black text-ona-black uppercase tracking-widest ona-title";
    const gridItemClasses = "bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-center transition-all hover:shadow-md";
    const labelClasses = "text-[9px] font-black text-ona-gray uppercase tracking-[0.2em] mb-2";
    const valueClasses = "text-xl font-black text-ona-black";

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* 1. Géo-Administrative */}
            <div className={sectionHeaderClasses}>
                <MapPin className="w-5 h-5 text-ona-green" />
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
                <TrendingUp className="w-5 h-5 text-ona-green" />
                <h3 className={sectionTitleClasses}>Performance Hebdomadaire Consolidée</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                <div className={gridItemClasses}>
                    <span className={labelClasses}>Linéaire Curé</span>
                    <span className={valueClasses}>{data.lineaire_cure_ml} <span className="text-[10px] text-ona-gray font-bold">ML</span></span>
                </div>
                <div className={gridItemClasses}>
                    <span className={labelClasses}>Regards Curés</span>
                    <span className={valueClasses}>{data.nb_regards_cures} <span className="text-[10px] text-ona-gray font-bold">U</span></span>
                </div>
                <div className={gridItemClasses}>
                    <span className={labelClasses}>Avaloirs Curés</span>
                    <span className={valueClasses}>{data.nb_avaloirs_cures} <span className="text-[10px] text-ona-gray font-bold">U</span></span>
                </div>
                <div className={gridItemClasses}>
                    <span className={labelClasses}>Caniveaux</span>
                    <span className={valueClasses}>{data.caniveaux_cures_ml} <span className="text-[10px] text-ona-gray font-bold">ML</span></span>
                </div>
                <div className={gridItemClasses}>
                    <span className={labelClasses}>Déchets</span>
                    <span className={valueClasses}>{data.dechets_evacues_m3} <span className="text-[10px] text-ona-gray font-bold">M3</span></span>
                </div>
            </div>

            {/* 3. Ressources & Contrôle */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <div className={sectionHeaderClasses}>
                        <Users className="w-5 h-5 text-ona-green" />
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
                        <Search className="w-5 h-5 text-ona-green" />
                        <h3 className={sectionTitleClasses}>Inspections</h3>
                    </div>
                    <div className={gridItemClasses}>
                        <span className={labelClasses}>Visites des Ouvrages</span>
                        <span className={valueClasses}>{data.nb_visites_ouvrages}</span>
                    </div>
                </div>
            </div>

            {/* 4. Moyens Matériels */}
            <div className={sectionHeaderClasses}>
                <Truck className="w-5 h-5 text-ona-green" />
                <h3 className={sectionTitleClasses}>Moyens Matériels Engagés</h3>
            </div>
            {materialList.length > 0 ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {materialList.map(([name, qty]) => (
                        <div key={name} className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                            <span className="text-[11px] font-bold text-ona-black uppercase tracking-tight">{name}</span>
                            <span className="bg-ona-green text-white px-3 py-1 rounded-lg text-xs font-black">{qty}</span>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-ona-gray font-bold text-sm">
                    Aucun matériel enregistré
                </div>
            )}

            {/* 5. Observations */}
            <div className={sectionHeaderClasses}>
                <ClipboardList className="w-5 h-5 text-ona-green" />
                <h3 className={sectionTitleClasses}>Observations</h3>
            </div>
            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm min-h-[100px] text-ona-black font-medium italic">
                {data.observations || "Aucune observation particulière."}
            </div>
        </div>
    );
};

export default WeeklyPreventiveTable;
