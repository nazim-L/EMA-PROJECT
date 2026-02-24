import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import UniteLayout from './UniteLayout';

// Pages
import UniteDashboard from './pages/Dashboard/UniteDashboard';
import CollecteStatique from './pages/Collecte/CollecteStatique';
import CollecteDaily from './pages/Collecte/CollecteDaily';
import CollecteTravaux from './pages/Collecte/CollecteTravaux';
import CollecteWeekly from './pages/Collecte/CollecteWeekly';
import CoutsCentres from './pages/Couts/CoutsCentres';
import CoutsSr from './pages/Couts/CoutsSr';
import PointsNoirs from './pages/PointsNoirs/PointsNoirs';
import SrStatique from './pages/Sr/SrStatique';
import SrExploitation from './pages/Sr/SrExploitation';
import SrArret from './pages/Sr/SrArret';
import SrHighlights from './pages/Sr/SrHighlights';

// Placeholder component for unimplemented pages
const PlaceholderPage = ({ title }) => (
    <div className="min-h-screen bg-slate-50 p-10">
        <div className="bg-white rounded-3xl p-20 text-center border-2 border-dashed border-slate-200">
            <p className="text-2xl font-bold text-slate-400">{title}</p>
            <p className="text-slate-500 mt-2">Phase 4: En cours de développement</p>
        </div>
    </div>
);

const UniteRoutes = () => {
    return (
        <Routes>
            <Route element={<UniteLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<UniteDashboard />} />

                {/* Collecte */}
                <Route path="collecte/statique" element={<CollecteStatique />} />
                <Route path="collecte/daily" element={<CollecteDaily />} />
                <Route path="collecte/travaux" element={<CollecteTravaux />} />
                <Route path="collecte/preventive" element={<CollecteWeekly type="preventive" />} />
                <Route path="collecte/curative" element={<CollecteWeekly type="curative" />} />

                {/* Points Noirs */}
                <Route path="points-noirs" element={<PointsNoirs />} />

                {/* Gestion SR */}
                <Route path="sr/statique" element={<SrStatique />} />
                <Route path="sr/exploitation" element={<SrExploitation />} />
                <Route path="sr/arrets" element={<SrArret />} />
                <Route path="sr/highlights" element={<SrHighlights />} />

                {/* Diagnostic */}
                <Route path="diagnostic" element={<PlaceholderPage title="Diagnostic SR" />} />

                {/* Maintenance */}
                <Route path="maintenance" element={<PlaceholderPage title="Maintenance" />} />

                {/* Coûts */}
                <Route path="couts/centres" element={<CoutsCentres />} />
                <Route path="couts/sr" element={<CoutsSr />} />
                <Route path="couts/effectifs" element={<PlaceholderPage title="Effectifs" />} />
                <Route path="couts/energie" element={<PlaceholderPage title="Énergie" />} />
            </Route>
        </Routes>
    );
};

export default UniteRoutes;
