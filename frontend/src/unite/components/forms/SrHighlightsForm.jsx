import React from 'react';
import { MoveRight, XCircle, Building2, Wrench, Plus, Trash2 } from 'lucide-react';
import FormField from './FormField';

const TagInput = ({ label, icon: Icon, iconColor, value = [], onChange, disabled, placeholder }) => {
    const [inputVal, setInputVal] = React.useState('');

    const handleAdd = () => {
        const trimmed = inputVal.trim();
        if (!trimmed) return;
        onChange([...value, trimmed]);
        setInputVal('');
    };

    const handleRemove = (index) => {
        onChange(value.filter((_, i) => i !== index));
    };

    return (
        <div className="space-y-3">
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                <Icon size={14} className={iconColor} />
                {label}
            </label>
            {!disabled && (
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={inputVal}
                        onChange={(e) => setInputVal(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
                        placeholder={placeholder}
                        className="flex-1 bg-white border-2 border-slate-100 rounded-2xl py-3 px-4 text-sm font-medium focus:border-blue-400 focus:ring-4 focus:ring-blue-400/10 transition-all outline-none"
                    />
                    <button
                        type="button"
                        onClick={handleAdd}
                        className="px-4 py-2 bg-slate-100 rounded-2xl font-black text-slate-600 hover:bg-slate-200 transition-all"
                    >
                        <Plus size={16} />
                    </button>
                </div>
            )}
            <div className="flex flex-wrap gap-2 min-h-[2rem] bg-slate-50 rounded-2xl p-3 border border-slate-100">
                {value.length === 0 && (
                    <span className="text-xs text-slate-400 italic">Aucune entrée</span>
                )}
                {value.map((item, i) => (
                    <span key={i} className="flex items-center gap-2 text-xs font-bold bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm">
                        {item}
                        {!disabled && (
                            <button
                                type="button"
                                onClick={() => handleRemove(i)}
                                className="text-red-400 hover:text-red-600 transition-colors"
                            >
                                <Trash2 size={12} />
                            </button>
                        )}
                    </span>
                ))}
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
        <div className="space-y-3">
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                <Wrench size={14} className="text-emerald-500" />
                SR en cours de réhabilitation + Organisme
            </label>
            {!disabled && (
                <div className="grid grid-cols-5 gap-2">
                    <input
                        type="text"
                        value={srName}
                        onChange={(e) => setSrName(e.target.value)}
                        placeholder="Nom de la SR..."
                        className="col-span-2 bg-white border-2 border-slate-100 rounded-2xl py-3 px-4 text-sm font-medium focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10 transition-all outline-none"
                    />
                    <input
                        type="text"
                        value={organism}
                        onChange={(e) => setOrganism(e.target.value)}
                        placeholder="Organisme chargé..."
                        className="col-span-2 bg-white border-2 border-slate-100 rounded-2xl py-3 px-4 text-sm font-medium focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10 transition-all outline-none"
                    />
                    <button
                        type="button"
                        onClick={handleAdd}
                        className="bg-emerald-50 rounded-2xl font-black text-emerald-700 hover:bg-emerald-100 transition-all flex items-center justify-center"
                    >
                        <Plus size={16} />
                    </button>
                </div>
            )}
            <div className="space-y-2 bg-slate-50 rounded-2xl p-3 border border-slate-100 min-h-[3rem]">
                {value.length === 0 && (
                    <p className="text-xs text-slate-400 italic">Aucune SR en réhabilitation</p>
                )}
                {value.map((item, i) => (
                    <div key={i} className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm">
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                                {item.sr_name}
                            </span>
                            <span className="text-xs text-slate-500">→</span>
                            <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-lg">
                                {item.organism || 'N/A'}
                            </span>
                        </div>
                        {!disabled && (
                            <button
                                type="button"
                                onClick={() => onChange(value.filter((_, idx) => idx !== i))}
                                className="text-red-400 hover:text-red-600 transition-colors"
                            >
                                <Trash2 size={14} />
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

const SrHighlightsForm = ({ formData, setFormData, isLocked }) => {
    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="space-y-8 p-2 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* ── Période ── */}
            <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 shadow-inner">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Période de Rapport</h3>
                <div className="grid grid-cols-2 gap-6">
                    <FormField
                        label="Mois"
                        type="number"
                        value={formData.month || ''}
                        onChange={(val) => handleChange('month', val)}
                        disabled={isLocked || !!formData.id}
                        min={1}
                        max={12}
                    />
                    <FormField
                        label="Année"
                        type="number"
                        value={formData.year || ''}
                        onChange={(val) => handleChange('year', val)}
                        disabled={isLocked || !!formData.id}
                    />
                </div>
            </div>

            {/* ── SR Transférées ── */}
            <div className="bg-blue-50 p-8 rounded-[2.5rem] border border-blue-100">
                <TagInput
                    label="SR Transférées"
                    icon={MoveRight}
                    iconColor="text-blue-500"
                    value={formData.sr_transferees || []}
                    onChange={(val) => handleChange('sr_transferees', val)}
                    disabled={isLocked}
                    placeholder="Nom de la SR transférée..."
                />
            </div>

            {/* ── SR Déclassées ── */}
            <div className="bg-red-50 p-8 rounded-[2.5rem] border border-red-100">
                <TagInput
                    label="SR Déclassées"
                    icon={XCircle}
                    iconColor="text-red-500"
                    value={formData.sr_declassees || []}
                    onChange={(val) => handleChange('sr_declassees', val)}
                    disabled={isLocked}
                    placeholder="Nom de la SR déclassée..."
                />
            </div>

            {/* ── SR Délocalisées ── */}
            <div className="bg-amber-50 p-8 rounded-[2.5rem] border border-amber-100">
                <TagInput
                    label="SR Délocalisées"
                    icon={Building2}
                    iconColor="text-amber-500"
                    value={formData.sr_delocalisees || []}
                    onChange={(val) => handleChange('sr_delocalisees', val)}
                    disabled={isLocked}
                    placeholder="Nom de la SR délocalisée..."
                />
            </div>

            {/* ── SR Réhabilitation ── */}
            <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-50 shadow-sm">
                <RehabilitationEditor
                    value={formData.rehabilitation_data || []}
                    onChange={(val) => handleChange('rehabilitation_data', val)}
                    disabled={isLocked}
                />
            </div>
        </div>
    );
};

export default SrHighlightsForm;
