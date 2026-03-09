import React from 'react';
import { Lock } from 'lucide-react';

/**
 * Smart Form Field Component
 * Auto-switches between read and edit modes based on lock status
 * 
 * @param {string} label - Field label
 * @param {string} value - Field value
 * @param {Function} onChange - Change handler
 * @param {boolean} isLocked - Whether field is locked
 * @param {boolean} required - Whether field is required
 * @param {string} type - Input type (text, number, date, textarea)
 * @param {string} placeholder - Placeholder text
 * @param {boolean} readOnly - Force read-only mode
 */
const FormField = ({
    label,
    name,
    value,
    onChange,
    isLocked = false,
    required = false,
    type = 'text',
    placeholder = '',
    readOnly = false,
    error = null,
    options = [],
    ...props
}) => {
    const isDisabled = isLocked || readOnly;

    const inputClassName = `w-full px-4 py-3 border-2 rounded-xl outline-none transition-all ${isDisabled
        ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed'
        : 'border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200'
        } ${error ? 'border-red-500' : ''}`;

    const renderInput = () => {
        if (type === 'textarea') {
            return (
                <textarea
                    name={name}
                    value={value ?? ''}
                    onChange={(e) => !isDisabled && onChange && onChange(e)}
                    placeholder={placeholder}
                    disabled={isDisabled}
                    readOnly={readOnly}
                    className={`${inputClassName} resize-none`}
                    rows="4"
                    {...props}
                />
            );
        }

        if (type === 'select') {
            return (
                <select
                    name={name}
                    value={value ?? ''}
                    onChange={(e) => !isDisabled && onChange && onChange(e)}
                    disabled={isDisabled}
                    className={inputClassName}
                    {...props}
                >
                    {options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            );
        }

        return (
            <input
                type={type}
                name={name}
                value={value ?? ''}
                onChange={(e) => !isDisabled && onChange && onChange(e)}
                placeholder={placeholder}
                disabled={isDisabled}
                readOnly={readOnly}
                className={inputClassName}
                {...props}
            />
        );
    };

    return (
        <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-700">
                {label}
                {required && <span className="text-red-500">*</span>}
                {isLocked && (
                    <Lock className="w-3 h-3 text-slate-400" title="Champ verrouillé" />
                )}
            </label>

            {renderInput()}

            {error && (
                <p className="text-red-600 text-xs font-semibold">{error}</p>
            )}

            {isLocked && (
                <p className="text-xs text-slate-500 italic">
                    🛑 Données validées/signées – modification interdite
                </p>
            )}
        </div>
    );
};

export default FormField;
