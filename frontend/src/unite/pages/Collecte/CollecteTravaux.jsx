import React, { useState, useEffect, useMemo } from 'react';
import {
    Wrench, Save, Download, FileSpreadsheet, FileText,
    Filter, CheckCircle2, MapPin, ChevronDown, CheckSquare,
    Truck, Settings, Boxes, TrendingUp, DollarSign, PieChart as PieIcon,
    BarChart as BarChartIcon
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useU2Api } from '../../hooks/useU2Api';
import { useUnite } from '../../context/UniteContext';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import FormField from '../../components/forms/FormField';

/**
 * Advanced Travaux & Prestations Interface
 */
const CollecteTravaux = () => {
    const { filters, setFilters, isRecordLocked, canModifyRecord } = useUnite();
    const { data, loading, error, fetchData } = useU2Api('U2CollecteTravaux');

    // States
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [selectedRows, setSelectedRows] = useState([]);
    const [showMap, setShowMap] = useState(false);
    const [isExporting, setIsExporting] = useState(null);
    const [isLayoutReady, setIsLayoutReady] = useState(false);

    // Initial delay to avoid chart width warnings
    useEffect(() => {
        const timer = setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
            setIsLayoutReady(true);
        }, 300);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        fetchData(filters);
    }, [filters, fetchData]);

    // KPI Calculations
    const kpis = useMemo(() => {
        if (!data || data.length === 0) return null;

        const totalTravaux = data.length;
        const totalPose = data.reduce((acc, r) => acc + parseFloat(r.pose_conduites_ml || 0), 0);
        const totalRegards = data.reduce((acc, r) => acc + parseInt(r.regards_realises || 0), 0);
        const totalAmount = data.reduce((acc, r) => acc + parseFloat(r.montant_ht || 0), 0);
        const signedCount = data.filter(r => r.status === 'signed').length;

        // Chart Data Prep
        const centerDataMap = data.reduce((acc, r) => {
            acc[r.centre_name] = (acc[r.centre_name] || 0) + parseFloat(r.montant_ht || 0);
            return acc;
        }, {});

        const chartDataCentres = Object.keys(centerDataMap).map(name => ({
            name,
            amount: centerDataMap[name]
        }));

        return {
            totalTravaux,
            totalPose,
            totalRegards,
            totalAmount,
            signedProgress: (signedCount / data.length * 100).toFixed(0),
            chartDataCentres
        };
    }, [data]);

    const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    const handleBulkSign = async () => {
        if (window.confirm(`Voulez-vous valider ${selectedRows.length} prestations ?`)) {
            alert(`✅ ${selectedRows.length} prestations validées`);
            setSelectedRows([]);
            fetchData(filters);
        }
    };

    const handleExport = (type) => {
        setIsExporting(type);
        setTimeout(() => {
            alert(`✅ Export ${type.toUpperCase()} terminé`);
            setIsExporting(null);
        }, 1500);
    };

    const groups = [
        { label: "Centres d'assainissement", colspan: 1, className: 'bg-yellow-400 text-slate-900 border-b-2 border-yellow-500' },
        { label: 'Localisation', colspan: 2, className: 'bg-slate-100 text-slate-700' },
        { label: 'Travaux de renouvellement et de réhabilitation', colspan: 3, className: 'bg-blue-50 text-blue-800 font-bold' },
        { label: 'Travaux de prestations', colspan: 3, className: 'bg-emerald-50 text-emerald-800 font-bold' },
        { label: 'Contrôle', colspan: 1, className: 'bg-slate-100 text-slate-700' },
    ];

    const columns = [
        { key: 'centre_name', label: "Centres", className: 'font-black bg-yellow-50/50' },
        { key: 'commune_name', label: "Communes", className: 'font-bold text-slate-700' },
        {
            key: 'map',
            label: "Map",
            render: () => <button onClick={(e) => { e.stopPropagation(); setShowMap(true); }} className="text-blue-600 hover:bg-blue-50 p-1 rounded-lg transition-colors"><MapPin size={14} /></button>
        },
        // Group: Renouvellement
        { key: 'pose_conduites_ml', label: "Pose de Conduites (ml)", className: 'text-center font-bold bg-blue-50/10' },
        { key: 'regards_realises', label: "Regards réalisés (unité)", className: 'text-center font-bold bg-blue-50/10' },
        { key: 'branchements_realises', label: "Nombre de branchements réalisés (unité)", className: 'text-center font-bold bg-blue-50/10' },
        // Group: Prestations
        {
            key: 'nature_prestation',
            label: "Nature de la prestation",
            render: (v) => Array.isArray(v) ? v.join(', ') : (typeof v === 'string' && v.startsWith('[') ? JSON.parse(v).join(', ') : v),
            className: 'text-xs italic text-slate-600 max-w-[150px] truncate'
        },
        { key: 'organisme', label: "Organisme", className: 'font-medium' },
        {
            key: 'montant_ht',
            label: "Montant",
            render: (v) => <span className="font-black text-emerald-700">{new Intl.NumberFormat('fr-DZ', { style: 'currency', currency: 'DZA' }).format(v)}</span>,
            className: 'text-right'
        },
        {
            key: 'status',
            label: 'Statut',
            render: (v) => <StatusBadge status={v} />,
            className: 'sticky right-0 bg-white/95'
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50 pb-10">
            <header className="bg-white p-8 border-b border-slate-200">
                <div className="max-w-[1600px] mx-auto space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-5">
                            <div className="bg-blue-600 p-4 rounded-3xl shadow-lg ring-4 ring-blue-50 animate-in zoom-in">
                                <Wrench className="text-white w-8 h-8" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Travaux & <span className="text-blue-600">Prestations</span></h1>
                                <p className="text-slate-500 font-medium">Suivi des travaux hors exploitation et prestations spéciales</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button onClick={() => handleExport('excel')} className="flex items-center gap-2 px-5 py-2.5 bg-blue-50 text-blue-700 rounded-xl font-bold hover:bg-blue-100 transition-all">
                                <FileSpreadsheet size={18} /> Excel
                            </button>
                            <button onClick={() => handleExport('pdf')} className="flex items-center gap-2 px-5 py-2.5 bg-rose-50 text-rose-700 rounded-xl font-bold hover:bg-rose-100 transition-all">
                                <FileText size={18} /> PDF
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-4 gap-6">
                        <div className="bg-white border border-slate-200 p-6 rounded-[32px] shadow-sm hover:shadow-md transition-all group">
                            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2">
                                <TrendingUp size={14} className="text-blue-500" /> Charge de Travail
                            </p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-slate-900">{kpis?.totalTravaux || 0} <span className="text-xs font-bold text-slate-400">Prestations</span></h3>
                                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:scale-110 transition-transform"><Settings size={28} /></div>
                            </div>
                        </div>
                        <div className="bg-white border border-slate-200 p-6 rounded-[32px] shadow-sm hover:shadow-md transition-all group">
                            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2">
                                <Truck size={14} className="text-emerald-500" /> Renouvellement
                            </p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-emerald-600">{kpis?.totalPose || 0} <span className="text-xs font-bold text-slate-400 text-emerald-600/50">ml</span></h3>
                                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:scale-110 transition-transform"><TrendingUp size={28} /></div>
                            </div>
                        </div>
                        <div className="bg-white border border-slate-200 p-6 rounded-[32px] shadow-sm hover:shadow-md transition-all group">
                            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2">
                                <DollarSign size={14} className="text-amber-500" /> Investissement HT
                            </p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-2xl font-black text-amber-600">
                                    {new Intl.NumberFormat('fr-DZ', { maximumFractionDigits: 0 }).format(kpis?.totalAmount || 0)} <span className="text-[10px]">DZD</span>
                                </h3>
                                <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl group-hover:scale-110 transition-transform"><Boxes size={28} /></div>
                            </div>
                        </div>
                        <div className="bg-white border border-slate-200 p-6 rounded-[32px] shadow-sm hover:shadow-md transition-all group">
                            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2">Statut Signature</p>
                            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mb-3">
                                <div className="bg-blue-600 h-full transition-all duration-1000 shadow-sm" style={{ width: `${kpis?.signedProgress || 0}%` }} />
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="font-black text-slate-800 text-xs">{kpis?.signedProgress || 0}% Signés</span>
                                <CheckCircle2 size={16} className="text-blue-500" />
                            </div>
                        </div>
                    </div>

                    {/* Dashboard Visuals */}
                    <div className="grid grid-cols-2 gap-6 pt-4">
                        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[40px] shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] rounded-full -mr-32 -mt-32"></div>
                            <h4 className="text-white font-black text-lg mb-6 flex items-center gap-2">
                                <BarChartIcon size={18} className="text-blue-400" /> Montant par Centre (DZD)
                            </h4>
                            <div className="h-[250px] w-full">
                                {isLayoutReady && (
                                    <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                                        <BarChart data={kpis?.chartDataCentres}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                                            <YAxis stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '16px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}
                                                itemStyle={{ color: '#fff' }}
                                            />
                                            <Bar dataKey="amount" fill="#3b82f6" radius={[8, 8, 0, 0]} barSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </div>

                        <div className="bg-white border border-slate-200 p-8 rounded-[40px] shadow-sm group">
                            <h4 className="text-slate-900 font-black text-lg mb-6 flex items-center gap-2">
                                <PieIcon size={18} className="text-emerald-500" /> Répartition des Travaux
                            </h4>
                            <div className="flex items-center gap-8 h-[250px]">
                                <div className="w-1/2 h-full">
                                    {isLayoutReady && (
                                        <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                                            <PieChart>
                                                <Pie
                                                    data={[
                                                        { name: 'Pose', value: kpis?.totalPose || 0 },
                                                        { name: 'Regards', value: kpis?.totalRegards || 0 }
                                                    ]}
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {COLORS.map((color, index) => <Cell key={index} fill={index === 0 ? '#2563eb' : '#10b981'} />)}
                                                </Pie>
                                                <Tooltip />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    )}
                                </div>
                                <div className="w-1/2 space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-4 h-4 rounded-full bg-blue-600"></div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase">Pose de Conduites</p>
                                            <p className="text-xl font-black text-slate-800">{kpis?.totalPose || 0} ml</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-4 h-4 rounded-full bg-emerald-500"></div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase">Regards & Branchements</p>
                                            <p className="text-xl font-black text-slate-800">{kpis?.totalRegards || 0} u</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <div className="p-8 max-w-[1600px] mx-auto space-y-6">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between backdrop-blur-md bg-white/90">
                    <div className="flex items-center gap-4">
                        <select
                            className="bg-white border border-slate-200 text-sm font-bold p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500"
                            onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}
                        >
                            <option value="all">Tous les Statuts</option>
                            <option value="submitted">Envoyés</option>
                        </select>
                        <select className="bg-white border border-slate-200 text-sm font-bold p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500">
                            <option value="all">Tous les Types</option>
                            <option value="curage">Curage</option>
                            <option value="reparations">Réparations</option>
                        </select>
                    </div>

                    {selectedRows.length > 0 && (
                        <div className="flex items-center gap-4 animate-in slide-in-from-right">
                            <span className="text-sm font-black text-slate-700">{selectedRows.length} prestations</span>
                            <button
                                onClick={handleBulkSign}
                                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-200"
                            >
                                <CheckSquare size={18} />
                                Valider la sélection
                            </button>
                        </div>
                    )}
                </div>

                {!loading ? (
                    <DataTable
                        data={data}
                        groups={groups}
                        columns={columns}
                        selectable={true}
                        selectedRows={selectedRows}
                        onSelectionChange={setSelectedRows}
                        onSelectRow={setSelectedRecord}
                        selectedRowId={selectedRecord?.id}
                        pageSize={20}
                    />
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-white border border-slate-200 rounded-3xl animate-pulse" />)}
                    </div>
                )}
            </div>

            {showMap && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-12 bg-slate-900/60 backdrop-blur-md">
                    <div className="bg-white w-full max-w-5xl h-full max-h-[700px] rounded-[48px] overflow-hidden shadow-2xl relative">
                        <button onClick={() => setShowMap(false)} className="absolute top-8 right-8 z-[110] p-3 bg-white shadow-xl rounded-2xl"><ChevronDown size={24} /></button>
                        <MapContainer center={[36.75, 3.05]} zoom={11} className="h-full w-full">
                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        </MapContainer>
                    </div>
                </div>
            )}

            {selectedRecord && (
                <div className="fixed inset-y-0 right-0 w-[500px] z-[120] bg-white shadow-2xl border-l animate-in slide-in-from-right duration-500">
                    <RecordDetailPanel
                        record={selectedRecord}
                        onClose={() => setSelectedRecord(null)}
                        onStatusChange={() => fetchData(filters)}
                        model="U2CollecteTravaux"
                        isLocked={isRecordLocked(selectedRecord.status)}
                    >
                        <div className="p-8 space-y-8 overflow-y-auto h-full">
                            <div className="flex items-center justify-between">
                                <h2 className="text-3xl font-black text-slate-900">Suivi <span className="text-blue-600">Prestation</span></h2>
                                <StatusBadge status={selectedRecord.status} />
                            </div>

                            <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-100 space-y-4 font-bold">
                                <div className="flex justify-between border-b pb-2"><span className="text-slate-400">Pose Conduites</span><span className="text-blue-600">{selectedRecord.pose_conduites_ml} ml</span></div>
                                <div className="flex justify-between border-b pb-2"><span className="text-slate-400">Regards réalisés</span><span className="text-blue-600">{selectedRecord.regards_realises}</span></div>
                                <div className="flex justify-between border-b pb-2"><span className="text-slate-400">Branchements</span><span className="text-blue-600">{selectedRecord.branchements_realises}</span></div>
                                <div className="flex justify-between border-b pb-2"><span className="text-slate-400">Organisme</span><span className="text-slate-700">{selectedRecord.organisme}</span></div>
                                <div className="flex justify-between"><span className="text-slate-400">Montant HT</span><span className="text-emerald-600 font-black">{new Intl.NumberFormat('fr-DZ', { style: 'currency', currency: 'DZA' }).format(selectedRecord.montant_ht)}</span></div>
                            </div>

                            <div className="p-6 bg-slate-900 rounded-[32px] text-white">
                                <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-3">Nature des prestations</p>
                                <p className="text-sm font-medium leading-relaxed">
                                    {Array.isArray(selectedRecord.nature_prestation)
                                        ? selectedRecord.nature_prestation.join(', ')
                                        : (typeof selectedRecord.nature_prestation === 'string' && selectedRecord.nature_prestation.startsWith('[')
                                            ? JSON.parse(selectedRecord.nature_prestation).join(', ')
                                            : selectedRecord.nature_prestation)}
                                </p>
                            </div>

                            <FormField label="Validation Technique Unité" type="textarea" placeholder="Note technique..." isLocked={isRecordLocked(selectedRecord.status)} />

                            <div className="flex gap-4">
                                <button className="flex-1 py-4 bg-slate-100 text-slate-700 rounded-3xl font-black">Rapport PDF</button>
                                <button className="flex-[1.5] py-4 bg-blue-600 text-white rounded-3xl font-black shadow-xl shadow-blue-100">Soumettre</button>
                            </div>
                        </div>
                    </RecordDetailPanel>
                </div>
            )}
        </div>
    );
};

export default CollecteTravaux;
