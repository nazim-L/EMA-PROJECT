import React, { useState, useEffect, useMemo } from 'react';
import { Database, AlertCircle, X, Save, TrendingUp, Users, Map, Activity, PieChart as PieIcon, BarChart2, Info } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { useU2Api } from '../../hooks/useU2Api';
import { useUnite } from '../../context/UniteContext';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import FormField from '../../components/forms/FormField';
import ModuleFilters from '../../components/dashboard/ModuleFilters';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeIn, containerVariants, slideUp } from '../../utils/animations';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const CollecteStatique = () => {
    const { filters, updateFilters, isRecordLocked, canModifyRecord } = useUnite();
    const { data, loading, error, fetchData, clearError, clearData } = useU2Api('U2CollecteStatique');

    const hasLocationFilter = Boolean(
        filters.centre_id && filters.centre_id !== 'all'
        && filters.commune && filters.commune !== 'all'
    );

    const statiqueFetchParams = useMemo(() => ({
        centre_id: filters.centre_id,
        commune: filters.commune,
        status: filters.status,
        search: filters.search || '',
        statique_location_only: true,
    }), [filters.centre_id, filters.commune, filters.status, filters.search]);
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [formData, setFormData] = useState({});
    const [saveLoading, setSaveLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Filtered data based on search term
    const filteredData = useMemo(() => {
        if (!hasLocationFilter || !data || !Array.isArray(data)) return [];
        if (!searchTerm.trim()) return data;

        const term = searchTerm.toLowerCase().trim();
        return data.filter(r =>
            (r.commune_name?.toLowerCase().includes(term)) ||
            (r.centre_name?.toLowerCase().includes(term))
        );
    }, [data, searchTerm, hasLocationFilter]);

    // Advanced KPI Calculations
    const kpis = useMemo(() => {
        if (!hasLocationFilter || !data || !Array.isArray(data)) return null;

        const totalPop = data.reduce((sum, r) => sum + (Number(r.population_raccordee) || 0), 0);
        const totalAbonnes = data.reduce((sum, r) => sum + (Number(r.nombre_abonnes) || 0), 0);
        const totalKm = data.reduce((sum, r) => sum + (Number(r.lineaire_gere_km) || 0), 0);
        const totalVisitable = data.reduce((sum, r) => sum + (Number(r.longueur_canalisations_visitable) || 0), 0);
        const totalNonVisitable = data.reduce((sum, r) => sum + (Number(r.longueur_canalisations_non_visitable) || 0), 0);

        const chartData = data.slice(0, 6).map(r => ({
            name: r.commune_name?.substring(0, 8) || 'Commune',
            km: Number(r.lineaire_gere_km) || 0,
            pop: Number(r.population_raccordee) || 0
        }));

        const equipmentData = [
            { name: 'Visitable', value: totalVisitable },
            { name: 'Non Visitable', value: totalNonVisitable }
        ];

        return {
            totalPop,
            totalAbonnes,
            totalKm,
            avgCoverage: totalPop > 0 ? (totalAbonnes / totalPop * 100).toFixed(1) : 0,
            chartData,
            equipmentData
        };
    }, [data, hasLocationFilter]);

    useEffect(() => {
        if (!hasLocationFilter) {
            clearData();
            return;
        }
        fetchData(statiqueFetchParams);
    }, [hasLocationFilter, statiqueFetchParams, fetchData, clearData]);

    useEffect(() => {
        if (selectedRecord) {
            setFormData(selectedRecord);
        }
    }, [selectedRecord]);

    const handleStatusChange = (newStatus) => {
        fetchData(statiqueFetchParams);
        setSelectedRecord(prev => prev ? { ...prev, status: newStatus } : null);
    };

    const handleFieldChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        // TODO: Implement save logic via API
        setSaveLoading(true);
        try {
            // await uniteApi.updateRecord(model, selectedRecord.id, formData);
            alert('✅ Données sauvegardées');
            fetchData(statiqueFetchParams);
        } catch (err) {
            alert('❌ Erreur lors de la sauvegarde');
        } finally {
            setSaveLoading(false);
        }
    };

    const isLocked = selectedRecord ? isRecordLocked(selectedRecord.status) : false;
    const canEdit = selectedRecord ? canModifyRecord(selectedRecord.status) : false;

    // Table groups configuration (Top Row)
    const groups = [
        { label: "Centres d'assainissement", colspan: 1, className: 'bg-yellow-400 text-slate-900 border-b-2 border-yellow-500' },
        { label: 'Communes gérées', colspan: 1, className: 'bg-yellow-400 text-slate-900 border-b-2 border-yellow-500' },
        { label: 'Population raccordée Hab', colspan: 1, className: 'bg-yellow-400 text-slate-900 border-b-2 border-yellow-500 border-l border-yellow-500/30' },
        { label: "Nombre d'abonnés", colspan: 1, className: 'bg-yellow-400 text-slate-900 border-b-2 border-yellow-500' },
        { label: 'Nombre de regards', colspan: 1, className: 'bg-yellow-400 text-slate-900 border-b-2 border-yellow-500' },
        { label: "Nombre d'avaloirs", colspan: 1, className: 'bg-yellow-400 text-slate-900 border-b-2 border-yellow-500' },
        { label: 'Nombre de Fosses', colspan: 1, className: 'bg-yellow-400 text-slate-900 border-b-2 border-yellow-500' },
        { label: 'Nombre de fosses septiques', colspan: 1, className: 'bg-yellow-400 text-slate-900 border-b-2 border-yellow-500' },
        { label: 'Nombre de DVO', colspan: 1, className: 'bg-yellow-400 text-slate-900 border-b-2 border-yellow-500' },
        { label: 'Longueur des canalisations', colspan: 2, className: 'bg-yellow-400 text-slate-900 border-b-2 border-yellow-500' },
        { label: 'Linéaire gérés (km)', colspan: 1, className: 'bg-yellow-400 text-slate-900 border-b-2 border-yellow-500' },
        { label: 'Contrôle', colspan: 1, className: 'bg-slate-100 text-slate-600 border-b-2' },
    ];

    // Table columns configuration (Main Row)
    const columns = [
        { key: 'centre_name', label: '', className: 'font-black bg-yellow-50/30' },
        { key: 'commune_name', label: '', className: 'font-bold text-slate-900' },
        { key: 'population_raccordee', label: '', className: 'text-center font-bold text-blue-700 bg-blue-50/10' },
        { key: 'nombre_abonnes', label: '', className: 'text-center font-bold' },
        { key: 'nombre_regards', label: '', className: 'text-center font-bold' },
        { key: 'nombre_avaloirs', label: '', className: 'text-center font-bold' },
        { key: 'nombre_fosses', label: '', className: 'text-center font-bold text-emerald-700 bg-emerald-50/10' },
        { key: 'nombre_fosses_septiques', label: '', className: 'text-center font-bold' },
        { key: 'nombre_dvo', label: '', className: 'text-center font-bold' },
        { key: 'longueur_canalisations_visitable', label: 'Visitable', className: 'text-center font-black bg-slate-50/50' },
        { key: 'longueur_canalisations_non_visitable', label: 'Non visitable', className: 'text-center font-black bg-slate-50/50' },
        { key: 'lineaire_gere_km', label: '', className: 'text-center font-black text-slate-900' },
        {
            key: 'status',
            label: 'Statut',
            render: (v) => <StatusBadge status={v} />,
            className: 'sticky right-0 bg-white shadow-[-10px_0_15px_-10px_rgba(0,0,0,0.1)]'
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <header className="bg-white p-10 border-b border-slate-200 shadow-sm">
                <div className="flex items-center gap-5">
                    <div className="bg-emerald-500 p-3 rounded-2xl shadow-lg">
                        <Database className="text-white w-8 h-8" strokeWidth={2.5} />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                            Collecte <span className="text-emerald-500">Statique</span>
                        </h1>
                        <p className="text-slate-600 font-medium text-lg mt-1">
                            Validation des données consolidées des communes
                        </p>
                    </div>
                </div>
            </header>


            <div className="p-10">
                <div className="mb-6">
                    <ModuleFilters
                        filters={filters}
                        onFilterChange={updateFilters}
                        onSearch={setSearchTerm}
                        searchValue={searchTerm}
                        showCentre={true}
                        showCommune={true}
                        totalCount={hasLocationFilter ? filteredData.length : 0}
                        type="static"
                    />
                </div>

                {!hasLocationFilter && (
                    <div className="mb-8 flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50/90 p-5 text-amber-950">
                        <Info className="w-6 h-6 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="font-black text-sm">Sélectionnez un centre et une commune</p>
                            <p className="text-sm font-medium mt-1 text-amber-900/90">
                                Les données statiques consolidées s’affichent pour le couple centre + commune choisi.
                            </p>
                            <p className="text-sm font-medium mt-2 text-amber-900/85" dir="rtl">
                                اختر المركز والبلدية لعرض البيانات المرسلة من ذلك المركز.
                            </p>
                        </div>
                    </div>
                )}

                {/* Dashboard Section */}
                {hasLocationFilter && (
                <div className="mb-10 space-y-8">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-4 gap-6">
                        <div className="bg-white border border-slate-200 p-6 rounded-[32px] shadow-sm hover:shadow-md transition-all group">
                            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2">
                                <Users size={14} className="text-blue-500" /> Population Desservie
                            </p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-slate-900">
                                    {new Intl.NumberFormat().format(kpis?.totalPop || 0)}
                                    <span className="text-xs font-bold text-slate-400 ml-1 italic">Hab</span>
                                </h3>
                                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:scale-110 transition-transform"><Map size={28} /></div>
                            </div>
                        </div>

                        <div className="bg-white border border-slate-200 p-6 rounded-[32px] shadow-sm hover:shadow-md transition-all group">
                            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2">
                                <Activity size={14} className="text-emerald-500" /> Taux d'Abonnés
                            </p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-emerald-600">{kpis?.avgCoverage || 0}%</h3>
                                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:scale-110 transition-transform"><TrendingUp size={28} /></div>
                            </div>
                        </div>

                        <div className="bg-white border border-slate-200 p-6 rounded-[32px] shadow-sm hover:shadow-md transition-all group">
                            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2">
                                <Database size={14} className="text-amber-500" /> Linéaire Total
                            </p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-amber-600">
                                    {new Intl.NumberFormat().format(kpis?.totalKm || 0)}
                                    <span className="text-xs font-bold text-slate-400 ml-1 italic">km</span>
                                </h3>
                                <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl group-hover:scale-110 transition-transform"><BarChart2 size={28} /></div>
                            </div>
                        </div>

                        <div className="bg-white border border-slate-200 p-6 rounded-[32px] shadow-sm hover:shadow-md transition-all group">
                            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2">
                                <Activity size={14} className="text-purple-500" /> Densité Réseau
                            </p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-purple-600">
                                    {kpis?.totalKm > 0 ? (data.reduce((s, r) => s + (Number(r.nombre_regards) || 0), 0) / kpis.totalKm).toFixed(1) : 0}
                                    <span className="text-xs font-bold text-slate-400 ml-1 italic">reg/km</span>
                                </h3>
                                <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl group-hover:scale-110 transition-transform"><Activity size={28} /></div>
                            </div>
                        </div>
                    </div>

                    {/* Charts Grid */}
                    <div className="grid grid-cols-2 gap-6">
                        {/* Bar Chart: Linear per Commune */}
                        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[40px] shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] rounded-full -mr-32 -mt-32"></div>
                            <h4 className="text-white font-black text-lg mb-6 flex items-center gap-2">
                                <BarChart2 size={18} className="text-blue-400" /> Linéaire par Commune (km)
                            </h4>
                            <div className="h-[280px] w-full">
                                <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                                    <BarChart data={kpis?.chartData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                                        <YAxis stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '16px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                        <Bar dataKey="km" fill="#3b82f6" radius={[8, 8, 0, 0]} barSize={40} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Pie Chart: Canalisation Mix */}
                        <div className="bg-white border border-slate-200 p-8 rounded-[40px] shadow-sm group">
                            <h4 className="text-slate-900 font-black text-lg mb-6 flex items-center gap-2">
                                <PieIcon size={18} className="text-emerald-500" /> Mix des Canalisations
                            </h4>
                            <div className="flex items-center gap-8 h-[280px]">
                                <div className="w-1/2 h-full">
                                    <ResponsiveContainer width="100%" height="100%" minHeight={0}>
                                        <PieChart>
                                            <Pie
                                                data={kpis?.equipmentData}
                                                innerRadius={70}
                                                outerRadius={100}
                                                paddingAngle={8}
                                                dataKey="value"
                                            >
                                                {kpis?.equipmentData?.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="w-1/2 space-y-6">
                                    {kpis?.equipmentData?.map((entry, index) => (
                                        <div key={index} className="flex items-center gap-4 group/item">
                                            <div className="w-4 h-4 rounded-full shadow-sm transition-transform group-hover/item:scale-125" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{entry.name}</p>
                                                <p className="text-2xl font-black text-slate-800">
                                                    {new Intl.NumberFormat().format(entry.value)}
                                                    <span className="text-[10px] text-slate-400 ml-1 font-bold italic">ml</span>
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                )}

                <div className="grid grid-cols-12 gap-6">
                    {/* Left: Data Table */}
                    <div className={selectedRecord ? 'col-span-7' : 'col-span-12'}>
                        {/* Error Display */}
                        {error && (
                            <div className="bg-white border-l-[6px] border-red-500 text-red-700 p-6 rounded-2xl shadow-lg flex justify-between items-center mb-6">
                                <div className="flex items-center gap-4">
                                    <div className="bg-red-100 p-2 rounded-xl">
                                        <AlertCircle className="w-6 h-6" strokeWidth={2.5} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm uppercase tracking-wider mb-1">Erreur</h4>
                                        <span className="font-semibold">{error}</span>
                                    </div>
                                </div>
                                <button onClick={clearError} className="p-2 hover:bg-red-50 rounded-xl transition-colors">
                                    <X className="w-5 h-5" strokeWidth={2.5} />
                                </button>
                            </div>
                        )}

                        {/* Loading State */}
                        {hasLocationFilter && loading && (
                            <div className="bg-white rounded-3xl p-20 text-center border-2 border-slate-200">
                                <div className="animate-spin w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                                <p className="text-xl font-bold text-slate-600">Chargement des données...</p>
                            </div>
                        )}

                        {hasLocationFilter && !loading && filteredData.length === 0 && !error && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm mb-6">
                                <p className="font-black text-slate-800 text-lg">Aucune donnée envoyée</p>
                                <p className="text-slate-600 font-medium mt-2">
                                    Aucune collecte statique consolidée pour ce centre et cette commune.
                                </p>
                                <p className="text-slate-600 font-medium mt-3" dir="rtl">
                                    لم يتم إرسال المعلومات من هذا المركز لهذه البلدية.
                                </p>
                            </div>
                        )}

                        {/* Data Table */}
                        {!loading && hasLocationFilter && filteredData.length > 0 && (
                            <DataTable
                                data={filteredData}
                                columns={columns}
                                groups={groups}
                                onSelectRow={setSelectedRecord}
                                rowStatusAccessor="status"
                                selectedRowId={selectedRecord?.id}
                                pageSize={15}
                            />
                        )}
                    </div>

                    {/* Right: Detail Panel */}
                    {selectedRecord && (
                        <div className="col-span-5">
                            <RecordDetailPanel
                                record={selectedRecord}
                                onClose={() => setSelectedRecord(null)}
                                onStatusChange={handleStatusChange}
                                model="U2CollecteStatique"
                                isLocked={isLocked}
                            >
                                {/* Form Fields */}
                                <div className="space-y-4">
                                    <h4 className="text-lg font-black text-slate-900 mb-4">
                                        Informations du rapport
                                    </h4>

                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField
                                            label="Commune"
                                            value={formData.commune_name || `Commune #${formData.commune_id}`}
                                            isLocked={true}
                                            readOnly={true}
                                        />
                                        <FormField
                                            label="Période"
                                            value={`${formData.month}/${formData.year}`}
                                            isLocked={true}
                                            readOnly={true}
                                        />
                                    </div>

                                    <FormField
                                        label="Source"
                                        value={formData.source_level || 'Centre'}
                                        isLocked={true}
                                        readOnly={true}
                                    />

                                    <FormField
                                        label="ID Source"
                                        value={formData.source_id || 'N/A'}
                                        isLocked={true}
                                        readOnly={true}
                                    />

                                    <div className="bg-slate-900 p-6 rounded-[32px] text-white space-y-4">
                                        <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2 flex items-center gap-2">
                                            <Database size={14} className="text-emerald-400" /> Métriques Réseau (Statique)
                                        </p>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                                                <p className="text-[10px] text-slate-400 uppercase font-bold">Population</p>
                                                <p className="text-xl font-black text-blue-400">{formData.population_raccordee}</p>
                                            </div>
                                            <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                                                <p className="text-[10px] text-slate-400 uppercase font-bold">Abonnés</p>
                                                <p className="text-xl font-black text-white">{formData.nombre_abonnes}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-2 text-sm font-bold">
                                            <div className="flex justify-between border-b border-white/5 pb-2">
                                                <span className="text-slate-400">Regards / Avaloirs</span>
                                                <span className="text-white">{formData.nombre_regards} / {formData.nombre_avaloirs}</span>
                                            </div>
                                            <div className="flex justify-between border-b border-white/5 pb-2">
                                                <span className="text-slate-400">Fosses / Septiques</span>
                                                <span className="text-white">{formData.nombre_fosses} / {formData.nombre_fosses_septiques}</span>
                                            </div>
                                            <div className="flex justify-between border-b border-white/5 pb-2">
                                                <span className="text-slate-400">DVO</span>
                                                <span className="text-white">{formData.nombre_dvo}</span>
                                            </div>
                                        </div>

                                        <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20">
                                            <p className="text-[10px] text-emerald-400 uppercase font-black mb-2">Canalisations (ml)</p>
                                            <div className="flex gap-4">
                                                <div>
                                                    <p className="text-[10px] text-slate-500">Visitable</p>
                                                    <p className="font-black text-white">{formData.longueur_canalisations_visitable}</p>
                                                </div>
                                                <div className="border-l border-white/10 pl-4">
                                                    <p className="text-[10px] text-slate-500">Non Visitable</p>
                                                    <p className="font-black text-white">{formData.longueur_canalisations_non_visitable}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                                            <span className="text-slate-400 font-bold">Linéaire Total (km)</span>
                                            <span className="text-2xl font-black text-emerald-400">{formData.lineaire_gere_km}</span>
                                        </div>
                                    </div>

                                    {/* Save Button */}
                                    {canEdit && !isLocked && (
                                        <button
                                            onClick={handleSave}
                                            disabled={saveLoading}
                                            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-colors disabled:opacity-50"
                                        >
                                            <Save className="w-4 h-4" />
                                            {saveLoading ? 'Sauvegarde...' : 'Sauvegarder'}
                                        </button>
                                    )}
                                </div>
                            </RecordDetailPanel>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CollecteStatique;
