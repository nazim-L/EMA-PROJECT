import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DGLayout from './components/DGLayout';
import DGDashboard from './pages/DGDashboard';
import DGZonesExplorer from './pages/DGZonesExplorer';
import DGBilanExplorer from './pages/DGBilanExplorer';
import DGQuotidien from './pages/DGQuotidien';
import DGRapports from './pages/DGRapports';

const DgRoutes = () => {
    return (
        <Routes>
            <Route element={<DGLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<DGDashboard />} />
                <Route path="zones" element={<DGZonesExplorer />} />
                <Route path="bilan" element={<DGBilanExplorer />} />
                <Route path="quotidien" element={<DGQuotidien />} />
                <Route path="rapports" element={<DGRapports />} />
                {/* Add more DG routes here */}
            </Route>
        </Routes>
    );
};

export default DgRoutes;
