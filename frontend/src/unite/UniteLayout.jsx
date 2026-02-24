import React from 'react';
import { Outlet } from 'react-router-dom';
import UniteSidebar from './components/layout/UniteSidebar';
import { UniteProvider } from './context/UniteContext';

const UniteLayout = () => {
    return (
        <UniteProvider>
            <div className="flex min-h-screen bg-slate-50">
                <UniteSidebar />
                <main className="flex-1 overflow-auto">
                    <Outlet />
                </main>
            </div>
        </UniteProvider>
    );
};

export default UniteLayout;
