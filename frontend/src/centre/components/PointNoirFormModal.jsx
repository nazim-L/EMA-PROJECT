import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, LayersControl } from 'react-leaflet';
import L from 'leaflet';
import {
    X,
    MapPin,
    AlertOctagon,
    Calendar,
    RefreshCcw,
    Zap,
    Hammer,
    Coins,
    Save,
    Loader2,
    Crosshair,
    Navigation,
    Globe
} from 'lucide-react';
import onboardingService from '../services/onboarding.service';

// Fix for default Leaflet marker icons in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const { BaseLayer } = LayersControl;

const LocationMarker = ({ position, setPosition }) => {
    const map = useMapEvents({
        click(e) {
            setPosition(e.latlng);
            map.flyTo(e.latlng, map.getZoom());
        },
    });

    return position === null ? null : (
        <Marker position={position}></Marker>
    );
};

const PointNoirFormModal = ({ isOpen, onClose, onSave, communes, initialData, loading }) => {
    const [formData, setFormData] = useState({
        commune_id: '',
        nature: '',
        date_debut: '',
        frequence: '',
        impact: '',
        action_entreprise: '',
        estimation_cout_ht: '',
        latitude: '',
        longitude: ''
    });

    const [mapPosition, setMapPosition] = useState(null);
    const [locLoading, setLocLoading] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                estimation_cout_ht: initialData.estimation_cout_ht || ''
            });
            if (initialData.latitude && initialData.longitude) {
                setMapPosition({ lat: initialData.latitude, lng: initialData.longitude });
            }
        } else {
            setFormData({
                commune_id: communes && communes.length > 0 ? communes[0].id : '',
                nature: '',
                date_debut: '',
                frequence: '',
                impact: '',
                action_entreprise: '',
                estimation_cout_ht: '',
                latitude: '',
                longitude: ''
            });
            setMapPosition(null);
        }
    }, [initialData, isOpen, communes]);

    const handleGeolocation = async () => {
        setLocLoading(true);
        try {
            const pos = await onboardingService.getCurrentPosition();
            const newPos = { lat: pos.latitude, lng: pos.longitude };
            setMapPosition(newPos);
        } catch (err) {
            console.error('Geolocation error:', err);
        } finally {
            setLocLoading(false);
        }
    };

    useEffect(() => {
        if (mapPosition) {
            setFormData(prev => ({
                ...prev,
                latitude: mapPosition.lat.toFixed(8),
                longitude: mapPosition.lng.toFixed(8)
            }));
        }
    }, [mapPosition]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const inputClasses = "w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-ona-black focus:ring-4 focus:ring-ona-red/10 focus:border-ona-red outline-none transition-all disabled:opacity-50";
    const labelClasses = "text-[10px] font-black uppercase tracking-widest text-ona-gray mb-1.5 block px-1";

    return (
        <div className="fixed inset-0 z-[9999] overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen p-4">
                <div className="fixed inset-0 bg-ona-black/60 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

                <div className="relative bg-white w-full max-w-5xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                    <div className="flex h-[85vh]">
                        {/* Left Side: Map */}
                        <div className="w-1/2 relative bg-slate-100 border-r border-slate-100 shadow-inner">
                            <div className="absolute top-6 left-6 z-[1000] space-y-3">
                                <div className="bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-xl border border-white/50 flex items-center gap-3">
                                    <div className="w-2 h-2 bg-ona-red rounded-full animate-pulse" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-ona-black">Localisation du point</span>
                                </div>

                                <div className="bg-white/90 backdrop-blur-md p-1.5 rounded-2xl shadow-xl border border-white/50 inline-flex flex-col gap-1">
                                    <button
                                        onClick={handleGeolocation}
                                        disabled={locLoading}
                                        className={`p-3 rounded-xl transition-all ${locLoading ? 'bg-slate-100' : 'hover:bg-ona-red/10 text-ona-black hover:text-ona-red active:scale-95'}`}
                                        title="Ma position (GPS)"
                                    >
                                        <Crosshair className={`w-5 h-5 ${locLoading ? 'animate-spin' : ''}`} />
                                    </button>
                                </div>
                            </div>

                            <MapContainer
                                center={mapPosition || [36.7538, 3.0588]}
                                zoom={10}
                                style={{ height: '100%', width: '100%', zIndex: 10 }}
                                zoomControl={false}
                            >
                                <LayersControl position="topright">
                                    <BaseLayer checked name="Plan Standard">
                                        <TileLayer
                                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                        />
                                    </BaseLayer>
                                    <BaseLayer name="Vue Satellite">
                                        <TileLayer
                                            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                                            attribution='Powered by Esri'
                                        />
                                    </BaseLayer>
                                </LayersControl>
                                <LocationMarker position={mapPosition} setPosition={setMapPosition} />
                            </MapContainer>
                        </div>

                        {/* Right Side: Form */}
                        <div className="w-1/2 flex flex-col">
                            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
                                <div className="flex items-center gap-4">
                                    <div className="bg-ona-red/10 p-2.5 rounded-xl">
                                        <AlertOctagon className="w-6 h-6 text-ona-red" />
                                    </div>
                                    <h2 className="text-xl font-black text-ona-black uppercase tracking-tight ona-title">
                                        {initialData ? 'Modifier' : 'Signaler'} <span className="text-ona-red">Point Noir</span>
                                    </h2>
                                </div>
                                <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                                    <X className="w-6 h-6 text-ona-gray" />
                                </button>
                            </div>

                            <div className="p-8 overflow-y-auto flex-1">
                                <form id="point-noir-form" onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className={labelClasses}>📍 Latitude</label>
                                            <input
                                                type="text"
                                                value={formData.latitude}
                                                readOnly
                                                placeholder="Cliquez sur la carte"
                                                className={`${inputClasses} bg-slate-100 cursor-not-allowed text-ona-red`}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className={labelClasses}>📍 Longitude</label>
                                            <input
                                                type="text"
                                                value={formData.longitude}
                                                readOnly
                                                placeholder="Cliquez sur la carte"
                                                className={`${inputClasses} bg-slate-100 cursor-not-allowed text-ona-red`}
                                                required
                                            />
                                        </div>
                                    </div>


                                    <div className="space-y-1">
                                        <label className={labelClasses}>Nature du point noir *</label>
                                        <select
                                            name="nature"
                                            value={formData.nature}
                                            onChange={handleChange}
                                            className={inputClasses}
                                            required
                                        >
                                            <option value="">-- Sélectionner --</option>
                                            <option value="Reclamations">Réclamations</option>
                                            <option value="Inondations/Debordements">Inondations/Débordements</option>
                                            <option value="Obstructions">Obstructions</option>
                                            <option value="Casse conduite">Casse conduite</option>
                                            <option value="Autre">Autre</option>
                                        </select>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className={labelClasses}>Date début dysfonctionnement</label>
                                            <div className="relative">
                                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                                                <input
                                                    type="date"
                                                    name="date_debut"
                                                    value={formData.date_debut}
                                                    onChange={handleChange}
                                                    className={`${inputClasses} pl-12`}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <label className={labelClasses}>Fréquence d'intervention</label>
                                            <div className="relative">
                                                <RefreshCcw className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                                                <input
                                                    type="text"
                                                    name="frequence"
                                                    value={formData.frequence}
                                                    onChange={handleChange}
                                                    placeholder="Ex: Mensuelle"
                                                    className={`${inputClasses} pl-12`}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className={labelClasses}>Impact</label>
                                        <div className="relative">
                                            <Zap className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                                            <input
                                                type="text"
                                                name="impact"
                                                value={formData.impact}
                                                onChange={handleChange}
                                                placeholder="Secteur ou population impactée"
                                                className={`${inputClasses} pl-12`}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className={labelClasses}>Action entreprise</label>
                                        <div className="relative">
                                            <Hammer className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                                            <textarea
                                                name="action_entreprise"
                                                value={formData.action_entreprise}
                                                onChange={handleChange}
                                                rows="3"
                                                className={`${inputClasses} pl-12 py-4 resize-none`}
                                                placeholder="Description des travaux réalisés..."
                                            ></textarea>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className={labelClasses}>Estimation des coûts (HT) - DA</label>
                                        <div className="relative">
                                            <Coins className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ona-gray opacity-30" />
                                            <input
                                                type="number"
                                                step="0.01"
                                                name="estimation_cout_ht"
                                                value={formData.estimation_cout_ht}
                                                onChange={handleChange}
                                                className={`${inputClasses} pl-12 font-black text-ona-red border-ona-red/10`}
                                                placeholder="0.00"
                                            />
                                        </div>
                                    </div>
                                </form>
                            </div>

                            <div className="p-8 border-t border-slate-100 bg-slate-50 flex justify-end gap-4 sticky bottom-0 z-10">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="px-8 py-4 rounded-xl font-black text-ona-gray hover:bg-white transition-all uppercase tracking-widest text-xs"
                                >
                                    Annuler
                                </button>
                                <button
                                    form="point-noir-form"
                                    type="submit"
                                    disabled={loading}
                                    className="bg-ona-red hover:bg-red-700 text-white px-10 py-4 rounded-xl font-black shadow-xl shadow-red-700/20 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center gap-3 uppercase tracking-widest text-xs"
                                >
                                    {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <Save className="w-4 h-4" />}
                                    {loading ? 'Hachage...' : 'Enregistrer le Point Noir'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PointNoirFormModal;
