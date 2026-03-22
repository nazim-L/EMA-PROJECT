import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Trophy, CheckCircle2, Clock } from 'lucide-react';

// Official ONA Territorial Organization Coordinates
const ZONE_COORDINATES = {
    'Alger': [36.7538, 3.0588],
    'Tizi Ouzou': [36.7118, 4.0459],
    'Setif': [36.1898, 5.4108],
    'Constantine': [36.3650, 6.6147],
    'Annaba': [36.9000, 7.7667],
    'Batna': [35.5559, 6.1741],
    'Chlef': [36.1652, 1.3533],
    'Oran': [35.6987, -0.6308],
    'Tiaret': [35.3710, 1.3169],
    'Saida': [34.8252, 0.1504],
    'Laghouat': [33.7997, 2.8624],
    'Bechar': [31.6212, -2.2155],
    'Tamanrasset': [22.7850, 5.5228],
    'Ouargla': [31.9493, 5.3250],
    'El Oued': [33.3683, 6.8674],
    'Touggourt': [33.1000, 6.0667]
};

// Official ONA Territorial Organization Colors (Extracted from Legend)
const ZONE_COLORS = {
    'Alger': '#d97706',          // Orange
    'Tizi Ouzou': '#065f46',     // Dark Green
    'Setif': '#818cf8',          // Indigo/Purple
    'Constantine': '#ef4444',    // Coral/Red-Orange
    'Annaba': '#1e3a8a',         // Dark Blue
    'Batna': '#eab308',          // Yellow
    'Chlef': '#94a3b8',          // Slate/Blue-Gray
    'Oran': '#7dd3fc',           // Light Blue
    'Tiaret': '#f43f5e',         // Pink/Rose
    'Saida': '#fdba74',          // Peach/Light Orange
    'Laghouat': '#d1d5db',       // Light Gray
    'Bechar': '#86efac',         // Light Green
    'Tamanrasset': '#fef08a',    // Sand/Beige
    'Ouargla': '#fef08a',        // Light Yellow/Sand
    'El Oued': '#b45309',        // Brown/Bronze
    'Touggourt': '#a3e635'       // Lime/Olive
};

// Colors based on Status / Score
const getMarkerColor = (status, score) => {
    if (status !== 'submitted_to_dg') return '#f59e0b'; // Amber (Pending)
    if (score >= 90) return '#10b981'; // Emerald (Excellent)
    if (score >= 50) return '#3b82f6'; // Blue (Average)
    return '#f43f5e'; // Rose (Poor Performance but Submitted)
};

const NationalMap = ({ rankingData = [], onZoneClick }) => {
    // Default center to Algeria
    const center = [33.5, 3.5]; 

    return (
        <div className="w-full h-full rounded-[2rem] overflow-hidden relative border border-slate-200 shadow-inner bg-slate-50">
            {/* Map styling specifically tailored for a light premium theme */}
            <MapContainer 
                center={center} 
                zoom={5} 
                scrollWheelZoom={false} 
                className="w-full h-full z-0"
                zoomControl={false}
            >
                {/* Premium Light Map Tiles */}
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://carto.com/">Carto</a>'
                />
                <ZoomControl position="bottomright" />

                {rankingData.map((zone, idx) => {
                    // Try to match zone name to coordinates, fallback to center + random offset if unknown
                    let coords = null;
                    let officialColor = '#94a3b8'; // Default fallback 
                    for (const [key, value] of Object.entries(ZONE_COORDINATES)) {
                        if (zone.name.toLowerCase().includes(key.toLowerCase())) {
                            coords = value;
                            officialColor = ZONE_COLORS[key] || officialColor;
                            break;
                        }
                    }
                    if (!coords) {
                        coords = [33.5 + (idx * 0.5), 3.5 + (idx * 0.5)]; // very basic fallback
                    }

                    const color = getMarkerColor(zone.status, zone.score);

                    return (
                        <CircleMarker
                            key={zone.id || idx}
                            center={coords}
                            pathOptions={{ 
                                color: color,        // Border showing performance/status
                                fillColor: officialColor, // Inner color Official Zone Color
                                fillOpacity: 0.9,
                                weight: 4           // Thicker border for performance visibility
                            }}
                            radius={zone.status === 'submitted_to_dg' ? 16 : 12}
                            eventHandlers={{
                                click: () => {
                                    if (onZoneClick) onZoneClick(zone);
                                },
                            }}
                        >
                            <Tooltip direction="top" offset={[0, -10]} className="custom-leaflet-tooltip" opacity={1}>
                                <div className="p-1">
                                    <p className="font-black text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-2">
                                        {zone.name}
                                        {zone.status === 'submitted_to_dg' ? <CheckCircle2 className="w-3 h-3 text-emerald-500"/> : <Clock className="w-3 h-3 text-amber-500"/>}
                                    </p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className="w-full bg-slate-200 rounded-full h-1.5 w-16 overflow-hidden">
                                            <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${zone.score}%` }}></div>
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-600">{zone.score}%</span>
                                    </div>
                                    <p className="text-[9px] text-slate-400 mt-1 uppercase">Cliquez pour analyser</p>
                                </div>
                            </Tooltip>
                        </CircleMarker>
                    );
                })}
            </MapContainer>
            
            {/* Map Overlay HUD - Performance Status */}
            <div className="absolute top-4 left-4 z-[400] bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-lg border border-slate-200 flex flex-col gap-2 pointer-events-none">
                <p className="text-[10px] font-black text-slate-800 uppercase tracking-widest mb-1 border-b border-slate-100 pb-1">Statut (Bordure)</p>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full border-2 border-emerald-500 bg-slate-100"></div>
                    <span className="text-[9px] font-black uppercase text-slate-600 tracking-widest">Performant (&gt;90%)</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full border-2 border-blue-500 bg-slate-100"></div>
                    <span className="text-[9px] font-black uppercase text-slate-600 tracking-widest">Moyen (&gt;50%)</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full border-2 border-rose-500 bg-slate-100"></div>
                    <span className="text-[9px] font-black uppercase text-slate-600 tracking-widest">Critique (&lt;50%)</span>
                </div>
                <p className="text-[8px] font-bold text-slate-400 mt-2 pt-2 border-t border-slate-100 max-w-[150px] leading-tight">
                    * La couleur interne correspond à la charte graphique officielle de la Zone.
                </p>
            </div>
        </div>
    );
};

export default NationalMap;
