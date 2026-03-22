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
import SaisieFraisStep from './pages/entry/SaisieFraisStep';
import SaisieMoyensMateriels from './pages/entry/SaisieMoyensMateriels';
import SaisieEffectifs from './pages/entry/SaisieEffectifs';
import SaisieFraisSr from './pages/entry/SaisieFraisSr';
import RatiosExploitation from './pages/entry/RatiosExploitation';
import PointsNoirs from './pages/PointsNoirs/PointsNoirs';
import SrStatique from './pages/Sr/SrStatique';
import SrExploitation from './pages/Sr/SrExploitation';
import SrArret from './pages/Sr/SrArret';
import SrHighlights from './pages/Sr/SrHighlights';
import SrDiagnostic from './pages/Sr/SrDiagnostic';
import MaintenanceBilan from './pages/Maintenance/MaintenanceBilan';
import MaintenanceEnergie from './pages/Maintenance/MaintenanceEnergie';
import MaintenanceEnergieSr from './pages/Maintenance/MaintenanceEnergieSr';
import UniteRapports from './pages/UniteRapports';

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
                <Route path="diagnostic" element={<SrDiagnostic />} />

                {/* Maintenance */}
                <Route path="maintenance/interventions" element={<MaintenanceBilan />} />
                <Route path="maintenance/energie-step" element={<MaintenanceEnergie />} />
                <Route path="maintenance/energie-sr" element={<MaintenanceEnergieSr />} />
                <Route path="maintenance" element={<Navigate to="maintenance/interventions" replace />} />

                {/* Coûts */}
                <Route path="couts/centres" element={<CoutsCentres />} />
                <Route path="couts/saisie-step" element={<SaisieFraisStep />} />
                <Route path="couts/saisie-sr" element={<SaisieFraisSr />} />
                <Route path="couts/ratios" element={<RatiosExploitation />} />
                <Route path="couts/moyens-materiels" element={<SaisieMoyensMateriels />} />
                <Route path="couts/effectifs" element={<SaisieEffectifs />} />
                <Route path="rapports" element={<UniteRapports />} />
            </Route>
        </Routes>
    );
};

export default UniteRoutes;
