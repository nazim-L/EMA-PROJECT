import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MoveRight, XCircle, Building2, Wrench, Plus, Trash2, ArrowRight, Info, Calendar } from 'lucide-react';
import FormField from './FormField';

const TagInput = ({ label, icon: Icon, iconColor, value = [], onChange, disabled, placeholder, colorTheme = 'blue' }) => {
    const [inputVal, setInputVal] = React.useState('');

    const handleAdd = () => {
        const trimmed = inputVal.trim();
        if (!trimmed) return;
        if (value.includes(trimmed)) {
            alert("Cette station est déjà dans la liste");
            return;
        }
        onChange([...value, trimmed]);
        setInputVal('');
    };

    const handleRemove = (index) => {
        onChange(value.filter((_, i) => i !== index));
    };

    const themes = {
        blue: { bg: 'bg-blue-50', border: 'border-blue-100', text: 'text-blue-700', ring: 'focus:ring-blue-400/20', btn: 'bg-blue-600 hover:bg-blue-700 text-white' },
        red: { bg: 'bg-red-50', border: 'border-red-100', text: 'text-red-700', ring: 'focus:ring-red-400/20', btn: 'bg-red-600 hover:bg-red-700 text-white' },
        amber: { bg: 'bg-amber-50', border: 'border-amber-100', text: 'text-amber-700', ring: 'focus:ring-amber-400/20', btn: 'bg-amber-600 hover:bg-amber-700 text-white' },
    };

    const theme = themes[colorTheme] || themes.blue;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg ${theme.bg} ${iconColor}`}>
                        <Icon size={14} strokeWidth={3} />
                    </div>
                    {label}
                </label>
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                    {value.length} Entrée{value.length !== 1 ? 's' : ''}
                </span>
            </div>

            {!disabled && (
                <div className="flex gap-2 p-1">
                    <div className="relative flex-1 group">
                        <input
                            type="text"
                            value={inputVal}
                            onChange={(e) => setInputVal(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
                            placeholder={placeholder}
                            className={`w-full bg-white border-2 border-slate-100 rounded-2xl py-4 px-5 text-sm font-black text-slate-700 transition-all outline-none shadow-sm group-hover:border-slate-200 focus:border-slate-900 ${theme.ring} focus:ring-4`}
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-slate-900 transition-colors">
                            <ArrowRight size={18} />
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleAdd}
                        className={`px-6 rounded-2xl font-black transition-all shadow-lg active:scale-95 flex items-center gap-2 ${theme.btn}`}
                    >
                        <Plus size={18} strokeWidth={3} />
                        <span className="text-xs uppercase tracking-tight">Ajouter</span>
                    </button>
                </div>
            )}

            <div className="flex flex-wrap gap-2.5 min-h-[4rem] bg-slate-50/50 rounded-[2rem] p-5 border border-slate-100 shadow-inner">
                {value.length === 0 && (
                    <div className="flex flex-col items-center justify-center w-full py-2 opacity-30">
                        <Info size={16} className="mb-1" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Aucune station enregistrée</span>
                    </div>
                )}
                <AnimatePresence>
                    {value.map((item, i) => (
                        <motion.span
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            key={item}
                            className={`flex items-center gap-3 text-[11px] font-black uppercase bg-white border border-slate-200 rounded-xl pl-4 pr-2 py-2 shadow-sm hover:border-slate-900 transition-colors group`}
                        >
                            <span className="text-slate-800">{item}</span>
                            {!disabled && (
                                <button
                                    type="button"
                                    onClick={() => handleRemove(i)}
                                    className="p-1.5 rounded-lg text-slate-300 hover:text-red-600 hover:bg-red-50 transition-all"
                                >
                                    <Trash2 size={12} strokeWidth={3} />
                                </button>
                            )}
                        </motion.span>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};

const RehabilitationEditor = ({ value = [], onChange, disabled }) => {
    const [srName, setSrName] = React.useState('');
    const [organism, setOrganism] = React.useState('');

    const handleAdd = () => {
        if (!srName.trim()) return;
        onChange([...value, { sr_name: srName.trim(), organism: organism.trim() }]);
        setSrName('');
        setOrganism('');
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-500">
                        <Wrench size={14} strokeWidth={3} />
                    </div>
                    Stations en cours de réhabilitation
                </label>
            </div>

            {!disabled && (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3 p-1">
                    <div className="md:col-span-2">
                        <input
                            type="text"
                            value={srName}
                            onChange={(e) => setSrName(e.target.value)}
                            placeholder="Nom de la station..."
                            className="w-full bg-white border-2 border-slate-100 rounded-2xl py-4 px-5 text-sm font-black text-slate-700 transition-all outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-400/20 shadow-sm"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <input
                            type="text"
                            value={organism}
                            onChange={(e) => setOrganism(e.target.value)}
                            placeholder="Organisme en charge..."
                            className="w-full bg-white border-2 border-slate-100 rounded-2xl py-4 px-5 text-sm font-black text-slate-700 transition-all outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-400/20 shadow-sm"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={handleAdd}
                        className="bg-emerald-600 text-white rounded-2xl font-black hover:bg-emerald-700 transition-all flex items-center justify-center shadow-lg shadow-emerald-100 active:scale-95 py-4 px-6 gap-2"
                    >
                        <Plus size={20} strokeWidth={3} />
                        <span className="text-xs uppercase md:hidden lg:inline">Ajouter</span>
                    </button>
                </div>
            )}

            <div className="space-y-2 bg-slate-50/50 rounded-[2rem] p-5 border border-slate-100 shadow-inner min-h-[4rem]">
                {value.length === 0 && (
                    <div className="flex flex-col items-center justify-center w-full py-2 opacity-30">
                        <Info size={16} className="mb-1" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Aucun projet de réhabilitation</span>
                    </div>
                )}
                <AnimatePresence>
                    {value.map((item, i) => (
                        <motion.div
                            initial={{ x: -10, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: 10, opacity: 0 }}
                            key={i}
                            className="flex items-center justify-between bg-white border border-slate-100 rounded-2xl px-5 py-3 shadow-sm hover:border-emerald-500 transition-colors group"
                        >
                            <div className="flex items-center gap-4">
                                <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg uppercase">
                                    {item.sr_name}
                                </span>
                                <div className="h-4 w-px bg-slate-200"></div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Organisme:</span>
                                    <span className="text-[11px] font-black text-purple-600 uppercase">
                                        {item.organism || 'Non spécifié'}
                                    </span>
                                </div>
                            </div>
                            {!disabled && (
                                <button
                                    type="button"
                                    onClick={() => onChange(value.filter((_, idx) => idx !== i))}
                                    className="p-2 rounded-xl text-slate-300 hover:text-red-600 hover:bg-red-50 transition-all"
                                >
                                    <Trash2 size={16} strokeWidth={3} />
                                </button>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};

const SrHighlightsForm = ({ formData, setFormData, isLocked }) => {
    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="space-y-12 pb-4">
            {/* ── Période ── */}
            <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-slate-500/5 blur-[50px] -mr-16 -mt-16 group-hover:bg-slate-500/10 transition-colors"></div>
                <div className="relative">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
                        <Calendar size={14} className="text-slate-400" />
                        Période du Rapport
                    </h3>
                    <div className="max-w-md">
                        <FormField
                            label="Sélectionnez une date"
                            type="date"
                            value={formData.date || ''}
                            onChange={(e) => handleChange('date', e.target.value)}
                            disabled={isLocked || !!formData.id}
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-8">
                {/* ── SR Transférées ── */}
                <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[50px] -mr-16 -mt-16 group-hover:bg-blue-500/10 transition-colors"></div>
                    <div className="relative">
                        <TagInput
                            label="Stations Transférées"
                            icon={MoveRight}
                            iconColor="text-blue-500"
                            colorTheme="blue"
                            value={formData.sr_transferees || []}
                            onChange={(val) => handleChange('sr_transferees', val)}
                            disabled={isLocked}
                            placeholder="Entrez le nom de la station..."
                        />
                    </div>
                </div>

                {/* ── SR Déclassées ── */}
                <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 blur-[50px] -mr-16 -mt-16 group-hover:bg-red-500/10 transition-colors"></div>
                    <div className="relative">
                        <TagInput
                            label="Stations Déclassées"
                            icon={XCircle}
                            iconColor="text-red-500"
                            colorTheme="red"
                            value={formData.sr_declassees || []}
                            onChange={(val) => handleChange('sr_declassees', val)}
                            disabled={isLocked}
                            placeholder="Entrez le nom de la station..."
                        />
                    </div>
                </div>

                {/* ── SR Délocalisées ── */}
                <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-[50px] -mr-16 -mt-16 group-hover:bg-amber-500/10 transition-colors"></div>
                    <div className="relative">
                        <TagInput
                            label="Stations Délocalisées"
                            icon={Building2}
                            iconColor="text-amber-500"
                            colorTheme="amber"
                            value={formData.sr_delocalisees || []}
                            onChange={(val) => handleChange('sr_delocalisees', val)}
                            disabled={isLocked}
                            placeholder="Entrez le nom de la station..."
                        />
                    </div>
                </div>

                {/* ── SR Réhabilitation ── */}
                <div className="bg-white p-10 rounded-[3rem] border-2 border-slate-900 shadow-2xl relative overflow-hidden group shadow-slate-200">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-[50px] -mr-16 -mt-16 group-hover:bg-emerald-500/10 transition-colors"></div>
                    <div className="relative">
                        <RehabilitationEditor
                            value={formData.rehabilitation_data || []}
                            onChange={(val) => handleChange('rehabilitation_data', val)}
                            disabled={isLocked}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SrHighlightsForm;
