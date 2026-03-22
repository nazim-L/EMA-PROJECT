import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ZoneLayout from './components/Layout/ZoneLayout';
import ZoneDashboard from './pages/ZoneDashboard';
import ZoneBilanExplorer from './pages/ZoneBilanExplorer';
import ZoneFluxTracker from './pages/ZoneFluxTracker';
import ZoneComparison from './pages/ZoneComparison';
import ZoneRapports from './pages/ZoneRapports';

const ZoneRoutes = () => {
    return (
        <Routes>
            <Route element={<ZoneLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<ZoneDashboard />} />
                <Route path="bilan" element={<ZoneBilanExplorer />} />
                <Route path="flux" element={<ZoneFluxTracker />} />
                <Route path="compare" element={<ZoneComparison />} />
                <Route path="rapports" element={<ZoneRapports />} />
            </Route>
        </Routes>
    );
};

export default ZoneRoutes;
