import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
    Loader2, AlertCircle, FileSpreadsheet, Lock,
    ChevronDown, ChevronRight, Building2, MapPin,
    TrendingUp, TrendingDown, Minus, BarChart3,
    Eye, Download, Calendar, Filter
} from "lucide-react";
import { exportBilanToExcel, exportBilanToPDF } from '../../unite/utils/bilanExportUtils';
import { getZoneBilan } from '../services/zoneDashboardService';

// ─── Utility: Format numbers ───────────────────────────────────────────────
const fmt = (val, suffix = '') => {
    if (val === undefined || val === null || val === '-') return <span className="text-slate-300">—</span>;
    const num = parseFloat(val);
    if (isNaN(num)) return <span className="text-slate-400">{val}</span>;
    return <span>{num.toLocaleString('fr-DZ')}{suffix && <span className="text-xs ml-1 text-slate-400">{suffix}</span>}</span>;
};

// ─── Cell Color Logic ───────────────────────────────────────────────────────
const getCellStyle = (col, val) => {
    if (val === null || val === undefined) return 'text-slate-300';
    const num = parseFloat(val);
    if (isNaN(num)) return 'text-slate-600';
    if (col.key.includes('non_traitees') && num > 0) return 'text-rose-600 font-bold bg-rose-50';
    if (col.key.includes('taux') && num < 50) return 'text-amber-600 font-semibold bg-amber-50';
    if (col.key.includes('taux') && num >= 80) return 'text-emerald-600 font-semibold bg-emerald-50';
    if (col.key.includes('volume') || col.key.includes('energie')) return 'text-blue-700 font-semibold';
    return 'text-slate-700';
};

// ─── Aggregate row values ───────────────────────────────────────────────────
const aggregateRows = (centres, columns) => {
    const totals = {};
    columns.forEach(col => totals[col.key] = 0);
    Object.values(centres || {}).forEach(communes => {
        Object.values(communes || {}).forEach(row => {
            columns.forEach(col => {
                const v = parseFloat(row[col.key]);
                if (!isNaN(v)) totals[col.key] += v;
            });
        });
    });
    return totals;
};

// ─── Professional Table Component ──────────────────────────────────────────
const ZoneHierarchicalTable = ({ data, columns }) => {
    const [expandedUnites, setExpandedUnites] = useState({});
    const [expandedCentres, setExpandedCentres] = useState({});
    const initDone = useRef(false);
    const hasData = data && Object.keys(data).length > 0;

    // ✅ useEffect MUST come before any early return
    useEffect(() => {
        if (!data || Object.keys(data).length === 0 || initDone.current) return;

        const firstUnite = Object.keys(data)[0];
        const newExpandedU = { [firstUnite]: true };
        const newExpandedC = {};
        if (data[firstUnite]) {
            const firstCentre = Object.keys(data[firstUnite])[0];
            if (firstCentre) newExpandedC[`${firstUnite}_${firstCentre}`] = true;
        }
        setExpandedUnites(newExpandedU);
        setExpandedCentres(newExpandedC);
        initDone.current = true;
    }, [data]);

    const toggleUnite = (name) => setExpandedUnites(p => ({ ...p, [name]: !p[name] }));
    const toggleCentre = (key) => setExpandedCentres(p => ({ ...p, [key]: !p[key] }));

    // ✅ Compute Grand Totals safely using useMemo
    const zoneTotals = useMemo(() => {
        const totals = {};
        columns.forEach(col => totals[col.key] = 0);
        if (!hasData) return totals;

        Object.values(data || {}).forEach(centres => {
            Object.values(centres || {}).forEach(communes => {
                Object.values(communes || {}).forEach(row => {
                    columns.forEach(col => {
                        const v = parseFloat(row?.[col.key]);
                        if (!isNaN(v)) totals[col.key] += v;
                    });
                });
            });
        });
        return totals;
    }, [data, columns, hasData]);

    return (
        <div className="rounded-2xl border border-slate-200 shadow-sm overflow-hidden bg-white min-h-[400px]">
            {!hasData ? (
                <div className="flex flex-col items-center justify-center p-20">
                    <BarChart3 className="w-16 h-16 text-slate-200 mb-4" />
                    <h3 className="text-lg font-bold text-slate-500">Aucune donnée disponible</h3>
                    <p className="text-sm text-slate-400 mt-1">Aucun bilan validé pour cette période.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                        <thead>
                            <tr className="bg-gradient-to-r from-slate-800 to-slate-700 text-white">
                                <th className="text-left px-5 py-4 font-bold tracking-wide w-64 min-w-[16rem]">
                                    <div className="flex items-center gap-2">
                                        <Building2 className="w-4 h-4 text-slate-300" />
                                        Entité
                                    </div>
                                </th>
                                {columns.map(col => (
                                    <th key={col.key} className="text-right px-4 py-4 font-bold tracking-wide whitespace-nowrap border-l border-slate-600/30">
                                        <span className="text-xs uppercase">{col.label}</span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {Object.entries(data || {}).map(([uniteName, centres], uIdx) => {
                                const uniteTotals = aggregateRows(centres, columns);
                                const isExpandedU = !!expandedUnites[uniteName];

                                return (
                                    <React.Fragment key={uniteName}>
                                        {/* ── UNITÉ ROW ── */}
                                        <tr
                                            onClick={() => toggleUnite(uniteName)}
                                            className="cursor-pointer select-none border-b border-slate-300 bg-gradient-to-r from-blue-900 to-blue-800 hover:from-blue-800 hover:to-blue-700 transition-colors"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    {isExpandedU
                                                        ? <ChevronDown className="w-5 h-5 text-blue-300 flex-shrink-0" />
                                                        : <ChevronRight className="w-5 h-5 text-blue-300 flex-shrink-0" />
                                                    }
                                                    <div>
                                                        <div className="font-bold text-white text-sm tracking-wide">{uniteName}</div>
                                                        <div className="text-blue-300 text-xs mt-0.5">{Object.keys(centres || {}).length} centre(s)</div>
                                                    </div>
                                                </div>
                                            </td>
                                            {columns.map(col => (
                                                <td key={col.key} className="px-4 py-4 text-right border-l border-blue-700/40">
                                                    <span className="text-white font-bold text-sm">
                                                        {uniteTotals[col.key] 
                                                            ? (col.type === 'currency' 
                                                                ? uniteTotals[col.key].toLocaleString('fr-DZ') 
                                                                : uniteTotals[col.key].toLocaleString('fr-DZ')) 
                                                            : '—'
                                                        }
                                                    </span>
                                                    {col.suffix && <span className="text-blue-300 text-xs ml-1">{col.suffix}</span>}
                                                </td>
                                            ))}
                                        </tr>

                                        {/* ── CENTRES (collapsible) ── */}
                                        {isExpandedU && Object.entries(centres || {}).map(([centreName, communes]) => {
                                            const centreKey = `${uniteName}_${centreName}`;
                                            const isExpandedC = !!expandedCentres[centreKey];
                                            const centreTotals = aggregateRows({ [centreName]: communes }, columns);

                                            return (
                                                <React.Fragment key={centreKey}>
                                                    {/* Centre Row */}
                                                    <tr
                                                        onClick={() => toggleCentre(centreKey)}
                                                        className="cursor-pointer select-none bg-slate-100 border-b border-slate-200 hover:bg-slate-200 transition-colors"
                                                    >
                                                        <td className="px-5 py-3 pl-12">
                                                            <div className="flex items-center gap-2">
                                                                {isExpandedC
                                                                    ? <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" />
                                                                    : <ChevronRight className="w-4 h-4 text-slate-500 flex-shrink-0" />
                                                                }
                                                                <Building2 className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                                                                <div>
                                                                    <span className="font-semibold text-slate-700 text-sm">{centreName}</span>
                                                                    <span className="text-slate-400 text-xs ml-2">{Object.keys(communes || {}).length} commune(s)</span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        {columns.map(col => (
                                                            <td key={col.key} className="px-4 py-3 text-right border-l border-slate-200">
                                                                <span className="font-semibold text-slate-600 text-sm">
                                                                    {centreTotals[col.key] 
                                                                        ? (col.type === 'currency'
                                                                            ? centreTotals[col.key].toLocaleString('fr-DZ')
                                                                            : centreTotals[col.key].toLocaleString('fr-DZ'))
                                                                        : '—'
                                                                    }
                                                                </span>
                                                            </td>
                                                        ))}
                                                    </tr>

                                                    {/* Commune Rows */}
                                                    {isExpandedC && Object.entries(communes || {}).map(([communeName, values]) => (
                                                        <tr
                                                            key={communeName}
                                                            className="border-b border-slate-100 hover:bg-blue-50/50 transition-colors bg-white"
                                                        >
                                                            <td className="px-5 py-2.5 pl-20">
                                                                <div className="flex items-center gap-2">
                                                                    <MapPin className="w-3 h-3 text-slate-300 flex-shrink-0" />
                                                                    <span className="text-slate-600 text-xs font-medium">{communeName}</span>
                                                                </div>
                                                            </td>
                                                            {columns.map(col => {
                                                                const val = values[col.key];
                                                                return (
                                                                    <td
                                                                        key={col.key}
                                                                        className={`px-4 py-2.5 text-right text-xs border-l border-slate-100 ${getCellStyle(col, val)}`}
                                                                    >
                                                                        {col.type === 'currency' && val !== null && val !== undefined
                                                                           ? <span>{parseFloat(val).toLocaleString('fr-DZ')} <span className="text-[10px] ml-1 text-slate-400">{col.suffix}</span></span>
                                                                           : fmt(val, col.suffix)
                                                                        }
                                                                    </td>
                                                                );
                                                            })}
                                                        </tr>
                                                    ))}
                                                </React.Fragment>
                                            );
                                        })}
                                    </React.Fragment>
                                );
                            })}
                        </tbody>

                        {/* Grand Total Footer */}
                        <tfoot>
                            <tr className="bg-gradient-to-r from-slate-700 to-slate-600 text-white border-t-2 border-slate-400">
                                <td className="px-5 py-4 font-bold text-sm tracking-wide">
                                    <div className="flex items-center gap-2">
                                        <BarChart3 className="w-4 h-4 text-slate-300" />
                                        TOTAL ZONE
                                    </div>
                                </td>
                                {columns.map(col => (
                                    <td key={col.key} className="px-4 py-4 text-right border-l border-slate-500/40">
                                        <span className="font-bold text-sm text-white">
                                            {zoneTotals[col.key] 
                                                ? (col.type === 'currency'
                                                    ? zoneTotals[col.key].toLocaleString('fr-DZ')
                                                    : zoneTotals[col.key].toLocaleString('fr-DZ'))
                                                : '—'
                                            }
                                        </span>
                                        {col.suffix && <span className="text-slate-300 text-xs ml-1">{col.suffix}</span>}
                                    </td>
                                ))}
                            </tr>
                        </tfoot>
                    </table>
                </div>
            )}
        </div>
    );
};

// ─── Tabs Config ────────────────────────────────────────────────────────────
const TABS = [
    { id: 'collecte', label: 'Réseau & Collecte (D)' },
    { id: 'collecte_statique', label: 'Réseau & Collecte (S)' },
    { id: 'collecte_travaux', label: 'Travaux & Prestations' },
    { id: 'points_noirs', label: 'Points Noirs' },
    { id: 'gestion_sr', label: 'Gestion SR' },
    { id: 'diagnostic_sr', label: 'Diagnostic SR' },
    { id: 'maintenance', label: 'Maintenance' },
    { id: 'couts', label: 'Coûts & Ratios' },
];

const COLUMNS = {
    // ── Tab 1: Réseau & Collecte ── source: u2_collecte_daily
    collecte: [
        { key: 'nb_reclamations_total', label: 'Réclamations Total', suffix: '' },
        { key: 'nb_reclamations_traitees', label: 'Traitées', suffix: '' },
        { key: 'nb_reclamations_non_traitees', label: 'Non Traitées', suffix: '' },
        { key: 'nb_obstructions', label: 'Obstructions', suffix: '' },
        { key: 'nb_obstructions_traitees', label: 'Obst. Traitées', suffix: '' },
        { key: 'nb_debordements', label: 'Débordements', suffix: '' },
        { key: 'nb_debordements_traitees', label: 'Déb. Traités', suffix: '' },
        { key: 'nb_interventions_preventives', label: 'Int. Préventives', suffix: '' },
        { key: 'nb_interventions_curatives', label: 'Int. Curatives', suffix: '' },
        { key: 'volume_collecte_m3', label: 'Vol. Collecté', suffix: 'm³' },
        { key: 'dechets_evacues_m3', label: 'Déchets Évacués', suffix: 'm³' },
        { key: 'lineaire_reseau_cure_ml', label: 'Linéaire Curé', suffix: 'ml' },
        { key: 'nb_regards_cures', label: 'Regards Curés', suffix: '' },
        { key: 'nb_avaloirs_cures', label: 'Avaloirs Curés', suffix: '' },
        { key: 'caniveaux_cures_ml', label: 'Caniveaux Curés', suffix: 'ml' },
    ],

    // ── Tab: Collecte Statique ── source: u2_collecte_statique
    collecte_statique: [
        { key: 'population_raccordee', label: 'Pop. Raccordée', suffix: 'Hab' },
        { key: 'nombre_abonnes', label: 'Abonnés', suffix: '' },
        { key: 'nombre_regards', label: 'Regards', suffix: '' },
        { key: 'nombre_avaloirs', label: 'Avaloirs', suffix: '' },
        { key: 'nombre_fosses', label: 'Fosses', suffix: '' },
        { key: 'nombre_fosses_septiques', label: 'F. Septiques', suffix: '' },
        { key: 'nombre_dvo', label: 'DVO', suffix: '' },
        { key: 'longueur_canalisations_visitable', label: 'Canal. Visitable', suffix: 'ml' },
        { key: 'longueur_canalisations_non_visitable', label: 'Canal. Non Vis.', suffix: 'ml' },
        { key: 'lineaire_gere_km', label: 'Linéaire Géré', suffix: 'km' },
    ],

    // ── Tab: Collecte Travaux ── source: u2_collecte_travaux
    collecte_travaux: [
        { key: 'pose_conduites_ml', label: 'Pose Conduites', suffix: 'ml' },
        { key: 'regards_realises', label: 'Regards Réalisés', suffix: '' },
        { key: 'branchements_realises', label: 'Branch. Réalisés', suffix: '' },
        { key: 'montant_ht', label: 'Montant HT', suffix: 'DA', type: 'currency' },
    ],

    // ── Tab 2: Points Noirs ── source: u2_points_noirs
    points_noirs: [
        { key: 'nb_points_noirs', label: 'Nb Points Noirs', suffix: '' },
        { key: 'commune', label: 'Commune', suffix: '' },
        { key: 'agglomeration', label: 'Agglomération', suffix: '' },
        { key: 'nature', label: 'Nature', suffix: '' },
        { key: 'frequence', label: 'Fréquence', suffix: '' },
        { key: 'estimation_cout_ht', label: 'Coût Estimé', suffix: 'DA' },
    ],

    // ── Tab 3: Gestion SR ── source: u2_sr_exploitation
    gestion_sr: [
        { key: 'nom_sr', label: 'Nom SR' },
        { key: 'volume_releve_m3', label: 'Vol. Relevé', suffix: 'm³' },
        { key: 'dechets_extraits_m3', label: 'Déchets Extraits', suffix: 'm³' },
        { key: 'energie_kwh', label: 'Énergie', suffix: 'kWh' },
        { key: 'nb_pompes_marche', label: 'Pompes (M)' },
        { key: 'nb_pompes_arret', label: 'Pompes (A)' },
    ],

    // ── Tab 4: Diagnostic SR ── source: u2_sr_arrets / u2_sr_diagnostics
    diagnostic_sr: [
        { key: 'nom_sr', label: 'Nom SR' },
        { key: 'ouvrage', label: 'Ouvrage' },
        { key: 'equipement', label: 'Équipement' },
        { key: 'etat_detaille', label: 'État Détaillé' },
        { key: 'nb_arrets', label: 'Nb Arrêts' },
        { key: 'cause', label: 'Dernière Cause' },
    ],

    // ── Tab 5: Maintenance ── source: u2_maintenance_bilan
    maintenance: [
        { key: 'step_sr_name', label: 'Ouvrage', suffix: '' },
        { key: 'designation_operation', label: 'Opération', suffix: '' },
        { key: 'nature_intervention', label: 'Type', suffix: '' },
        { key: 'couts_directs_da', label: 'Coûts Directs', suffix: 'DA' },
        { key: 'observations', label: 'Observations', suffix: '' },
    ],

    // ── Tab 6: Coûts & Ratios ── source: u2_couts_frais_centres + u2_ratios_exploitation
    couts: [
        { key: 'cost_personnel_da', label: 'Charges Personnel', suffix: 'DA' },
        { key: 'cost_energy_da', label: 'Charges Énergie', suffix: 'DA' },
        { key: 'cost_maintenance_da', label: 'Charges Maintenance', suffix: 'DA' },
        { key: 'cost_other_da', label: 'Autres Charges', suffix: 'DA' },
        { key: 'total_da', label: 'Total Charges', suffix: 'DA' },
        { key: 'volume_epure_m3', label: 'Vol. Épuré (STEP)', suffix: 'm³' },
        { key: 'volume_releve_m3', label: 'Vol. Relevé (SR)', suffix: 'm³' },
        { key: 'volume_collecte_m3', label: 'Vol. Collecté', suffix: 'm³' },
    ],
};

// ─── Main Page ──────────────────────────────────────────────────────────────
export default function ZoneBilanExplorer() {
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('collecte');

    const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

    const loadData = async () => {
        setLoading(true); setError(null);
        try {
            const res = await getZoneBilan(month, year);
            setData(res.data);
        } catch (err) {
            if (err.response && err.response.status === 404) {
                // No active units/data for this zone
                setData(null);
            } else {
                console.error(err);
                setError('Erreur lors du chargement des données de la Zone.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadData(); }, [month, year]);

    const handleExportExcel = async () => {
        if (!data) return;
        try { await exportBilanToExcel(data, { month, year: parseInt(year) }); }
        catch { alert("Erreur lors de l'export Excel"); }
    };
    const handleExportPDF = () => {
        if (!data) return;
        try { exportBilanToPDF(data, { month, year: parseInt(year) }); }
        catch { alert("Erreur lors de l'export PDF"); }
    };

    const columns = COLUMNS[activeTab] || [];
    const tabData = data?.[activeTab];

    return (
        <div className="min-h-screen bg-slate-50 p-6 space-y-5">

            {/* ── Header ── */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col lg:flex-row justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg">
                        <FileSpreadsheet className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-extrabold text-slate-800">Explorateur Bilan Zone</h1>
                        <p className="text-xs text-amber-600 flex items-center gap-1 mt-0.5 font-medium">
                            <Lock className="w-3 h-3" /> Lecture Seule — Données consolidées des Unités
                        </p>
                    </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-3">
                    {/* Period Selector */}
                    <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1.5">
                        <Calendar className="w-4 h-4 text-slate-400 ml-2" />
                        <select
                            value={month}
                            onChange={e => setMonth(+e.target.value)}
                            className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer pr-2"
                        >
                            {months.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
                        </select>
                        <select
                            value={year}
                            onChange={e => setYear(+e.target.value)}
                            className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer pr-2"
                        >
                            {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>

                    {/* Export Buttons */}
                    <button
                        onClick={handleExportExcel}
                        disabled={!data}
                        className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition-all disabled:opacity-40 shadow-sm"
                    >
                        <Download className="w-4 h-4" /> Excel
                    </button>
                    <button
                        onClick={handleExportPDF}
                        disabled={!data}
                        className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-sm transition-all disabled:opacity-40 shadow-sm"
                    >
                        <Download className="w-4 h-4" /> PDF
                    </button>
                </div>
            </div>

            {/* ── Error ── */}
            {error && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3">
                    <AlertCircle className="text-rose-500 w-5 h-5 mt-0.5 flex-shrink-0" />
                    <div>
                        <h3 className="font-bold text-rose-800 text-sm">Erreur de chargement</h3>
                        <p className="text-rose-700 text-xs mt-1">{error}</p>
                    </div>
                </div>
            )}

            {/* ── Tabs ── */}
            <div className="flex gap-2 overflow-x-auto pb-1">
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm whitespace-nowrap transition-all border
                            ${activeTab === tab.id
                                ? 'bg-blue-600 text-white border-blue-700 shadow-md shadow-blue-200'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ── Legend ── */}
            <div className="flex items-center gap-6 text-xs text-slate-500 px-1">
                <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-blue-900 inline-block"></span> Unité (cliquer pour déplier)
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-slate-200 inline-block"></span> Centre
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-white border border-slate-200 inline-block"></span> Commune
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-rose-100 inline-block"></span> Valeur critique
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-amber-100 inline-block"></span> Sous seuil
                </div>
            </div>

            {/* ── Main Content ── */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-slate-200">
                    <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-3" />
                    <p className="text-slate-400 text-sm font-medium">Chargement des données...</p>
                </div>
            ) : (
                <ZoneHierarchicalTable data={tabData} columns={columns} activeTab={activeTab} />
            )}
        </div>
    );
}
