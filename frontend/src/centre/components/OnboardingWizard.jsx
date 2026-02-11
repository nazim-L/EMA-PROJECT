import React, { useState, useEffect } from 'react';
import {
    MapPin,
    Building2,
    CheckCircle2,
    ArrowRight,
    ArrowLeft,
    ShieldCheck,
    Navigation
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, LayersControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Lock, Unlock, Crosshair, Map as MapIcon, Globe } from 'lucide-react';

import useOnboarding from '../hooks/useOnboarding';
import onboardingService from '../services/onboarding.service';
import { useAuth } from '../../auth/AuthProvider';

// Fix Leaflet marker icon issue
import L from 'leaflet';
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

const MapViewUpdater = ({ center, isLocked }) => {
    const map = useMapEvents({});

    useEffect(() => {
        if (center) {
            map.setView(center, map.getZoom());
            // Force a slight delay to ensure container is ready
            setTimeout(() => {
                map.invalidateSize();
            }, 100);
        }
    }, [center, map]);

    useEffect(() => {
        // Run invalidation when the component mounts or window resizes
        const handleResize = () => map.invalidateSize();
        window.addEventListener('resize', handleResize);
        setTimeout(handleResize, 500); // After modal animation
        return () => window.removeEventListener('resize', handleResize);
    }, [map]);

    return null;
};

const LocationMarker = ({ position, setPosition, isLocked }) => {
    const map = useMapEvents({
        click(e) {
            if (!isLocked) {
                setPosition(e.latlng);
                map.flyTo(e.latlng, map.getZoom());
            }
        },
    });

    return position === null ? null : (
        <Marker position={position}>
            <Popup>
                <div className="font-bold text-ona-black">Position du Centre</div>
                <div className="text-xs text-ona-gray">Lat: {position.lat.toFixed(6)}, Lng: {position.lng.toFixed(6)}</div>
            </Popup>
        </Marker>
    );
};

const OnboardingWizard = ({ onClose }) => {
    const {
        currentStep,
        nextStep,
        prevStep,
        status,
        updateLocalization,
        completeOnboarding,
        loading,
        error
    } = useOnboarding();

    const { user } = useAuth();
    const centre = user?.centre;

    const [position, setPosition] = useState(null);
    const [address, setAddress] = useState('');
    const [locLoading, setLocLoading] = useState(false);
    const [isLocked, setIsLocked] = useState(false);

    useEffect(() => {
        if (status?.steps?.localization?.latitude) {
            setPosition({
                lat: parseFloat(status.steps.localization.latitude),
                lng: parseFloat(status.steps.localization.longitude)
            });
            setAddress(status.steps.localization.address || '');
        }
    }, [status]);

    // Force map resize when step becomes active
    useEffect(() => {
        if (currentStep === 3) {
            const timer = setTimeout(() => {
                window.dispatchEvent(new Event('resize'));
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [currentStep]);

    const handleGeolocation = async () => {
        setLocLoading(true);
        try {
            const pos = await onboardingService.getCurrentPosition();
            setPosition({ lat: pos.latitude, lng: pos.longitude });
        } catch (err) {
            console.error('Geolocation error:', err);
            // Fallback or alert could be added here
        } finally {
            setLocLoading(false);
        }
    };

    const handleFinish = async () => {
        if (currentStep === 3) {
            if (!position) {
                // Should show error if position not set
                return;
            }
            if (!isLocked) {
                // Optional: force locking before finish for "professional" feel
                // setIsLocked(true);
            }
            await updateLocalization(position.lat, position.lng, address);
            await completeOnboarding();
            onClose();
        } else {
            nextStep();
        }
    };

    if (loading && !status) return <div className="fixed inset-0 bg-white z-[60] flex items-center justify-center">Chargement...</div>;

    const progress = (currentStep / 3) * 100;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-[2.5rem] w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header with Progress */}
                <div className="bg-slate-50 p-8 border-b border-slate-100">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-ona-green rounded-2xl flex items-center justify-center">
                                <ShieldCheck className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-ona-black uppercase tracking-tight">Configuration Initiale</h2>
                                <p className="text-sm font-bold text-ona-gray uppercase tracking-widest">
                                    Étape {currentStep} sur 3
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-ona-green transition-all duration-500 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-8 relative">

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6">
                            {error}
                        </div>
                    )}

                    {/* Step 1: Welcome & Centre Info */}
                    {currentStep === 1 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
                            <div className="text-center mb-8">
                                <h3 className="text-2xl font-black text-ona-black mb-2">Bienvenue, Chef de Centre</h3>
                                <p className="text-ona-gray">Veuillez vérifier les informations de votre centre.</p>
                            </div>

                            <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100 space-y-4">
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-xs font-black text-ona-gray uppercase tracking-widest block mb-2">Centre</label>
                                        <div className="text-lg font-bold text-ona-black">{centre?.name}</div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-black text-ona-gray uppercase tracking-widest block mb-2">Wilaya</label>
                                        <div className="text-lg font-bold text-ona-black">{centre?.wilaya_name} ({centre?.wilaya_code})</div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-black text-ona-gray uppercase tracking-widest block mb-2">Unité</label>
                                        <div className="text-lg font-bold text-ona-black">{centre?.unite?.name}</div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-black text-ona-gray uppercase tracking-widest block mb-2">Zone</label>
                                        <div className="text-lg font-bold text-ona-black">{centre?.unite?.zone?.name}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Communes Verification */}
                    {currentStep === 2 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
                            <div className="text-center mb-8">
                                <h3 className="text-2xl font-black text-ona-black mb-2">Communes Rattachées</h3>
                                <p className="text-ona-gray">Vérifiez les communes gérées par votre centre.</p>
                            </div>

                            <div className="bg-white border-2 border-slate-100 rounded-[2rem] overflow-hidden">
                                {status?.steps?.communes?.count > 0 ? (
                                    <div className="p-8">
                                        <div className="flex items-center justify-center p-8 bg-green-50 rounded-2xl mb-4">
                                            <Building2 className="w-12 h-12 text-green-600 mb-2" />
                                        </div>
                                        <div className="text-center">
                                            <div className="text-3xl font-black text-ona-black mb-2">
                                                {status.steps.communes.count}
                                            </div>
                                            <div className="text-sm font-bold text-ona-gray uppercase tracking-widest">
                                                Communes Configurées
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-12 text-center text-slate-400">
                                        <Building2 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                                        <p>Aucune commune configurée. Veuillez contacter l'administrateur.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Step 3: Localization */}
                    {currentStep === 3 && (
                        <div className="h-full flex flex-col animate-in fade-in slide-in-from-right-8 duration-500">
                            <div className="text-center mb-6">
                                <h3 className="text-2xl font-black text-ona-black mb-2">Géolocalisation du Centre</h3>
                                <p className="text-ona-gray">Définissez l'emplacement exact de votre centre.</p>
                            </div>

                            <div className="flex-1 relative rounded-[2.5rem] overflow-hidden border-2 border-slate-200 min-h-[500px] shadow-inner bg-slate-100">
                                <MapContainer
                                    center={position ? [parseFloat(position.lat), parseFloat(position.lng)] : [36.75, 3.05]}
                                    zoom={13}
                                    style={{ height: '100%', width: '100%', zIndex: 10 }}
                                    zoomControl={false}
                                >
                                    <MapViewUpdater center={position ? [parseFloat(position.lat), parseFloat(position.lng)] : [36.75, 3.05]} isLocked={isLocked} />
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
                                    <LocationMarker position={position} setPosition={setPosition} isLocked={isLocked} />
                                </MapContainer>

                                {/* Professional Control Overlay */}
                                <div className="absolute top-6 left-6 z-[500] flex flex-col gap-3">
                                    <div className="bg-white/90 backdrop-blur-md p-1.5 rounded-2xl shadow-xl border border-white/50 flex flex-col gap-1">
                                        <button
                                            onClick={handleGeolocation}
                                            disabled={locLoading || isLocked}
                                            className={`p-3 rounded-xl transition-all ${locLoading ? 'bg-slate-100' : 'hover:bg-ona-green/10 text-ona-black hover:text-ona-green active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed'}`}
                                            title="Ma position (GPS)"
                                        >
                                            <Crosshair className={`w-5 h-5 ${locLoading ? 'animate-spin' : ''}`} />
                                        </button>
                                        <div className="h-px bg-slate-100 mx-2" />
                                        <button
                                            onClick={() => position && setIsLocked(!isLocked)}
                                            disabled={!position}
                                            className={`p-3 rounded-xl transition-all ${isLocked ? 'bg-red-500 text-white shadow-lg shadow-red-200' : 'bg-white text-ona-black hover:bg-slate-50 active:scale-95 disabled:opacity-30'}`}
                                            title={isLocked ? "Déverrouiller la position" : "Verrouiller la position"}
                                        >
                                            {isLocked ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                                        </button>
                                    </div>

                                    {isLocked && (
                                        <div className="bg-red-500 text-white text-[10px] font-black uppercase tracking-tighter px-3 py-1 rounded-full shadow-lg animate-bounce">
                                            Position Verrouillée
                                        </div>
                                    )}
                                </div>

                                {/* Selection Status Indicator */}
                                {!position && (
                                    <div className="absolute inset-x-0 bottom-8 z-[500] flex justify-center pointer-events-none">
                                        <div className="bg-ona-black/80 backdrop-blur-md text-white px-6 py-3 rounded-full text-sm font-bold shadow-2xl border border-white/10 flex items-center gap-3">
                                            <div className="w-2 h-2 bg-ona-green rounded-full animate-pulse" />
                                            Cliquez sur la carte pour définir l'emplacement
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="mt-6">
                                <label className="text-xs font-black text-ona-gray uppercase tracking-widest block mb-2">Adresse Physique (Optionnel)</label>
                                <input
                                    type="text"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-ona-black focus:outline-none focus:border-ona-green transition-colors"
                                    placeholder="Ex: Cité 500 Logements, ..."
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Controls */}
                <div className="p-8 border-t border-slate-100 flex justify-between items-center bg-slate-50">
                    <button
                        onClick={prevStep}
                        disabled={currentStep === 1}
                        className={`
                            px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-sm flex items-center gap-2
                            ${currentStep === 1
                                ? 'text-slate-300 cursor-not-allowed'
                                : 'text-ona-gray hover:bg-slate-200 transition-colors'}
                        `}
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Précédent
                    </button>

                    <button
                        onClick={handleFinish}
                        disabled={loading || (currentStep === 2 && status?.steps?.communes?.count === 0)}
                        className="bg-ona-green hover:bg-green-700 text-white px-8 py-3 rounded-xl font-black uppercase tracking-widest text-sm shadow-lg shadow-green-700/20 transform transition-all hover:scale-105 flex items-center gap-3"
                    >
                        {loading ? 'Chargement...' : (
                            currentStep === 3 ? (
                                <>
                                    Terminer
                                    <CheckCircle2 className="w-5 h-5" />
                                </>
                            ) : (
                                <>
                                    Suivant
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OnboardingWizard;
