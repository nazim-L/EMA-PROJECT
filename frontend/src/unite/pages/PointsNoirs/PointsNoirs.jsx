import React, { useState, useEffect, useMemo } from 'react';
import {
    AlertTriangle, AlertCircle, X, Save, Map as MapIcon,
    Layers, Search, Filter, Database, TrendingUp,
    Navigation, Activity, DollarSign, Clock, MapPin
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, LayersControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useU2Api } from '../../hooks/useU2Api';
import { useUnite } from '../../context/UniteContext';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/tables/StatusBadge';
import RecordDetailPanel from '../../components/forms/RecordDetailPanel';
import FormField from '../../components/forms/FormField';
import KpiCard from '../../components/Dashboard/KpiCard';
import ModuleFilters from '../../components/dashboard/ModuleFilters';

const PointsNoirs = () => {
    const { isRecordLocked, canModifyRecord } = useUnite();
    const { data, loading, error, fetchData, clearError, clearData } = useU2Api('U2PointNoir');
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [viewMode, setViewMode] = useState('table'); // 'table' or 'map'
    const [formData, setFormData] = useState({});
    const [saveLoading, setSaveLoading] = useState(false);

    // Dedicated filters for Points Noirs
    const [pnFilters, setPnFilters] = useState({
        month: 'all',
        year: 'all',
        status: 'all',
        commune: 'all',
        centre_id: 'all',
        nature: 'all',
        search: ''
    });

    const hasLocationFilter = Boolean(
        pnFilters.centre_id && pnFilters.centre_id !== 'all'
        && pnFilters.commune && pnFilters.commune !== 'all'
    );

    const pnFetchParams = useMemo(() => ({
        ...pnFilters,
        point_noir_location_only: true,
    }), [pnFilters]);

    useEffect(() => {
        if (!hasLocationFilter) {
            clearData();
            return;
        }
        fetchData(pnFetchParams);
    }, [hasLocationFilter, pnFetchParams, fetchData, clearData]);

    useEffect(() => {
        if (selectedRecord) {
            setFormData(selectedRecord);
        }
    }, [selectedRecord]);

    // KPI Calculations
    const stats = useMemo(() => {
        if (!data || !Array.isArray(data)) return null;
        return {
            totalPoints: data.reduce((sum, r) => sum + (Number(r.nb_points_noirs) || 0), 0),
            totalCost: data.reduce((sum, r) => sum + (Number(r.estimation_cout_ht) || 0), 0),
            pendingCount: data.filter(r => r.status === 'submitted').length,
            validatedCount: data.filter(r => r.status === 'validated' || r.status === 'signed').length
        };
    }, [data]);

    const handleStatusChange = (newStatus) => {
        fetchData(pnFetchParams);
        setSelectedRecord(prev => prev ? { ...prev, status: newStatus } : null);
    };

    const handleFieldChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        setSaveLoading(true);
        try {
            // In a real scenario, we would call an API here. 
            // For now, we refresh the data to show latest state.
            await fetchData(pnFetchParams);
        } catch (err) {
            console.error('Failed to save', err);
        } finally {
            setSaveLoading(false);
        }
    };

    const isLocked = selectedRecord ? isRecordLocked(selectedRecord.status) : false;
    const canEdit = selectedRecord ? canModifyRecord(selectedRecord.status) : false;

    // Table Columns matching the user's image structure EXACTLY
    const columns = [
        {
            key: 'source_id',
            label: "Centre d'assainissement/secteur",
            render: (v, row) => (
                <div className="flex flex-col min-w-[200px]">
                    <span className="font-black text-slate-900 leading-none">{row.centre_name || 'Centre A'}</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter mt-1">{row.sector_name || 'Secteur Alpha'}</span>
                </div>
            )
        },
        { key: 'commune', label: 'Commune', className: 'font-bold text-slate-700 min-w-[120px]' },
        { key: 'agglomeration', label: 'Agglomération', className: 'italic text-slate-600 min-w-[120px]' },
        { key: 'adresse', label: 'Adresse', className: 'text-xs text-slate-500 min-w-[150px]' },
        {
            key: 'nb_points_noirs',
            label: 'Nombre de points noirs ressencés',
            className: 'text-center font-black text-amber-600 bg-amber-50/30'
        },
        { key: 'nature', label: 'Nature du point noir', className: 'max-w-[200px] truncate text-xs font-bold' },
        {
            key: 'date_debut',
            label: 'Date du début du dysfontionnement',
            render: (v) => v ? new Date(v).toLocaleDateString() : 'N/A',
            className: 'text-center text-xs min-w-[100px]'
        },
        { key: 'frequence', label: 'Fréquence d\'intervention', className: 'text-xs italic min-w-[120px]' },
        { key: 'impact', label: 'Impact', className: 'text-xs max-w-[150px] truncate' },
        { key: 'action_entreprise', label: 'Actions entreprise', className: 'text-xs max-w-[150px] truncate' },
        { key: 'action_a_entreprendre', label: 'Actions à entreprendre pour sa prise en charge', className: 'text-xs max-w-[180px] truncate italic' },
        {
            key: 'estimation_cout_ht',
            label: 'Estimation des coût (les prix sont en HT)',
            render: (v) => v ? `${new Intl.NumberFormat().format(v)} DA` : '-',
            className: 'text-right font-black text-emerald-700 min-w-[120px]'
        },
        {
            key: 'status',
            label: 'Statut',
            render: (v) => <StatusBadge status={v} />,
            className: 'sticky right-0 bg-white/80 backdrop-blur-md'
        },
    ];

    const MapView = () => (
        <div className="h-[600px] w-full rounded-[32px] overflow-hidden border-4 border-white shadow-2xl relative">
            <MapContainer
                center={[36.75, 3.05]}
                zoom={11}
                className="h-full w-full"
            >
                <LayersControl position="topright">
                    <LayersControl.BaseLayer name="Satellite">
                        <TileLayer
                            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                            attribution="&copy; Esri &mdash; Source: Esri"
                        />
                    </LayersControl.BaseLayer>
                    <LayersControl.BaseLayer checked name="OpenStreetMap">
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                    </LayersControl.BaseLayer>
                </LayersControl>

                {(hasLocationFilter ? data : [])?.map(point => (
                    point.latitude && point.longitude && (
                        <Marker
                            key={point.id}
                            position={[point.latitude, point.longitude]}
                        >
                            <Popup className="premium-popup">
                                <div className="p-2 space-y-2">
                                    <h5 className="font-black text-slate-900 border-b pb-1">{point.commune} - {point.agglomeration}</h5>
                                    <p className="text-xs text-slate-600 font-bold leading-tight">{point.nature}</p>
                                    <div className="flex justify-between items-center bg-amber-50 p-2 rounded-lg border border-amber-100">
                                        <span className="text-[10px] uppercase font-black text-amber-600">Impact:</span>
                                        <span className="text-xs font-bold text-slate-800">{point.impact}</span>
                                    </div>
                                    <button
                                        onClick={() => setSelectedRecord(point)}
                                        className="w-full mt-2 py-1.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-md hover:bg-slate-800 transition-colors"
                                    >
                                        Voir Détails
                                    </button>
                                </div>
                            </Popup>
                        </Marker>
                    )
                ))}
            </MapContainer>

            <div className="absolute bottom-6 left-6 z-[1000] bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/50">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 flex items-center gap-2">
                    <Navigation size={12} className="text-blue-500" /> Légende de la carte
                </p>
                <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-sm"></div>
                    <span className="text-xs font-bold text-slate-700">Point Noir Actif</span>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header section with Stats */}
            <header className="bg-white p-10 pb-0 border-b border-slate-200">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-5">
                        <div className="bg-amber-500 p-3 rounded-2xl shadow-lg ring-4 ring-amber-50 text-white">
                            <AlertTriangle size={32} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                                Points <span className="text-amber-500">Noirs</span>
                            </h1>
                            <p className="text-slate-500 font-medium text-lg mt-1 flex items-center gap-2">
                                <Activity size={18} className="text-emerald-500" />
                                Surveillance géospatiale et validation des points critiques
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={() => setViewMode('table')}
                            className={`px-6 py-3 rounded-xl font-black text-sm uppercase flex items-center gap-2 transition-all ${viewMode === 'table' ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            <Database size={18} /> Liste
                        </button>
                        <button
                            onClick={() => setViewMode('map')}
                            className={`px-6 py-3 rounded-xl font-black text-sm uppercase flex items-center gap-2 transition-all ${viewMode === 'map' ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            <MapIcon size={18} /> Carte Satellite
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-4 gap-6 mb-10">
                    <KpiCard
                        title="Points Noirs Ressencés"
                        value={stats?.totalPoints || 0}
                        icon={AlertCircle}
                        accent="amber"
                        suffix="PN"
                    />
                    <KpiCard
                        title="Estimation Coûts HT"
                        value={stats?.totalCost || 0}
                        icon={DollarSign}
                        accent="emerald"
                        suffix="DA"
                        isCurrency={true}
                    />
                    <KpiCard
                        title="En attente"
                        value={stats?.pendingCount || 0}
                        icon={Clock}
                        accent="blue"
                    />
                    <KpiCard
                        title="Taux Traité"
                        value={stats?.totalPoints > 0 ? ((stats.validatedCount / data.length) * 100).toFixed(1) : 0}
                        icon={TrendingUp}
                        accent="purple"
                        suffix="%"
                    />
                </div>
            </header>

            <div className="p-10">
                <ModuleFilters
                    filters={pnFilters}
                    onFilterChange={(newFilters) => setPnFilters(prev => ({ ...prev, ...newFilters }))}
                    onSearch={(s) => setPnFilters(prev => ({ ...prev, search: s }))}
                    type="monthly"
                    showCentre={true}
                    showCommune={true}
                    showNature={true}
                    totalCount={hasLocationFilter ? (data?.length || 0) : 0}
                    allowAllPeriods
                />

                {!hasLocationFilter && (
                    <div className="mb-8 flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50/90 p-5 text-amber-950">
                        <AlertCircle className="w-6 h-6 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="font-black text-sm">Sélectionnez un centre et une commune</p>
                            <p className="text-sm font-medium mt-1 text-amber-900/90">
                                Les points noirs consolidés sont chargés pour la combinaison centre + commune (toutes périodes).
                            </p>
                            <p className="text-sm font-medium mt-2 text-amber-900/85" dir="rtl">
                                اختر المركز والبلدية لعرض النقاط السوداء المرسلة من ذلك المركز.
                            </p>
                        </div>
                    </div>
                )}

                {hasLocationFilter && !loading && (!data || data.length === 0) && !error && (
                    <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                        <p className="font-black text-slate-800">Aucune donnée envoyée</p>
                        <p className="text-slate-600 font-medium mt-2">
                            Aucun point noir consolidé pour ce centre et cette commune.
                        </p>
                        <p className="text-slate-600 font-medium mt-2" dir="rtl">
                            لم يتم إرسال معلومات النقاط السوداء من هذا المركز لهذه البلدية.
                        </p>
                    </div>
                )}

                {/* Advanced Error/Empty state handling */}
                {error && (
                    <div className="bg-white border-l-[6px] border-red-500 p-6 rounded-2xl shadow-lg mb-8 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <div className="bg-red-50 p-2 rounded-xl text-red-500"><AlertCircle size={24} /></div>
                            <span className="font-bold text-slate-700">{error}</span>
                        </div>
                        <button onClick={clearError} className="p-2 hover:bg-slate-50 rounded-lg"><X /></button>
                    </div>
                )}

                <div className="grid grid-cols-12 gap-8">
                    <div className={selectedRecord ? 'col-span-12 lg:col-span-7' : 'col-span-12'}>
                        {viewMode === 'map' ? (
                            <MapView />
                        ) : (
                            <div className="bg-white rounded-[40px] shadow-2xl overflow-hidden border border-slate-200">
                                <DataTable
                                    data={hasLocationFilter ? data : []}
                                    columns={columns}
                                    loading={loading}
                                    onSelectRow={setSelectedRecord}
                                    selectedRowId={selectedRecord?.id}
                                    pageSize={10}
                                />
                            </div>
                        )}
                    </div>

                    {selectedRecord && (
                        <div className="col-span-12 lg:col-span-5">
                            <RecordDetailPanel
                                record={selectedRecord}
                                onClose={() => setSelectedRecord(null)}
                                onStatusChange={handleStatusChange}
                                model="U2PointNoir"
                                isLocked={isLocked}
                            >
                                <div className="space-y-6">
                                    <h4 className="text-2xl font-black text-slate-900 border-b pb-4 flex items-center gap-3">
                                        <MapPin className="text-amber-500" /> Fiche Technique PN
                                    </h4>

                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField label="Commune" value={formData.commune} isLocked={true} />
                                        <FormField label="Agglomération" value={formData.agglomeration} isLocked={true} />
                                    </div>
                                    <FormField label="Adresse" value={formData.adresse} isLocked={true} />

                                    <div className="bg-slate-900 p-8 rounded-[40px] text-white shadow-xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-3xl -mr-16 -mt-16"></div>
                                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-6 border-b border-white/10 pb-2">Analyse du Dysfonctionnement</p>

                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-[10px] text-amber-400 font-bold uppercase mb-1">Nature de l'Obstruction</p>
                                                <p className="text-lg font-bold leading-tight">{formData.nature}</p>
                                            </div>
                                            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-white/5">
                                                <div>
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Fréquence</p>
                                                    <p className="font-bold">{formData.frequence}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Impact</p>
                                                    <p className="font-bold">{formData.impact}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <FormField label="Actions Entreprises" value={formData.action_entreprise} type="textarea" isLocked={true} />
                                        <FormField
                                            label="Actions à entreprendre (Préconisations)"
                                            value={formData.action_a_entreprendre}
                                            type="textarea"
                                            onChange={(e) => handleFieldChange('action_a_entreprendre', e.target.value)}
                                            isLocked={isLocked}
                                        />
                                        <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 border-dashed">
                                            <FormField
                                                label="Estimation Coût HT (DA)"
                                                value={formData.estimation_cout_ht}
                                                type="number"
                                                onChange={(e) => handleFieldChange('estimation_cout_ht', e.target.value)}
                                                isLocked={isLocked}
                                                className="bg-transparent border-emerald-200"
                                            />
                                        </div>
                                    </div>

                                    {canEdit && !isLocked && (
                                        <button
                                            onClick={handleSave}
                                            disabled={saveLoading}
                                            className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95"
                                        >
                                            <Save size={20} />
                                            {saveLoading ? 'Enregistrement...' : 'Enregistrer la Fiche'}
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

export default PointsNoirs;
