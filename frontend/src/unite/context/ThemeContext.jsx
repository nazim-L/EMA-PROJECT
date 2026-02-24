import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * Default Enterprise Themes
 */
export const THEMES = {
    ONA: {
        name: 'Office National de l\'Assainissement',
        primary: '#10b981',   // Emerald 500
        secondary: '#3b82f6', // Blue 500
        logo: '/logos/ona-logo.png',
        favicon: '/favicon-ona.ico'
    },
    WILAYA: {
        name: 'Direction de l\'Hydraulique - Wilaya',
        primary: '#0369a1',   // Sky 700
        secondary: '#f59e0b', // Amber 500
        logo: '/logos/wilaya-logo.png',
        favicon: '/favicon-wilaya.ico'
    }
};

const ThemeContext = createContext();

/**
 * Dynamic Theme Provider
 */
export const ThemeProvider = ({ children, initialTenant = 'ONA' }) => {
    const [tenant, setTenant] = useState(initialTenant);
    const theme = THEMES[tenant] || THEMES.ONA;

    useEffect(() => {
        // Inject CSS variables for White-labeling
        const root = document.documentElement;
        root.style.setProperty('--color-primary', theme.primary);
        root.style.setProperty('--color-secondary', theme.secondary);

        // Update Document Title
        document.title = `${theme.name} - EMA Platform`;
    }, [theme]);

    return (
        <ThemeContext.Provider value={{ tenant, setTenant, theme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within ThemeProvider');
    return context;
};
