import React, { createContext, useContext, useMemo } from 'react';

/**
 * Enterprise Roles Definition
 */
export const ROLES = {
    ADMIN: 'admin',      // Full control
    MANAGER: 'manager',  // Edit / Validate records
    VIEWER: 'viewer',    // Read-only access
};

/**
 * Permissions Map
 */
const PERMISSIONS = {
    [ROLES.ADMIN]: ['*'], // All permissions
    [ROLES.MANAGER]: [
        'dashboard.view',
        'records.view',
        'records.edit',
        'records.validate',
        'reports.export',
        'signature.sign'
    ],
    [ROLES.VIEWER]: [
        'dashboard.view',
        'records.view'
    ]
};

const PermissionContext = createContext();

/**
 * RBAC Provider
 */
export const PermissionProvider = ({ children, userRole = ROLES.VIEWER }) => {
    const value = useMemo(() => ({
        role: userRole,
        permissions: PERMISSIONS[userRole] || [],
        hasPermission: (permission) => {
            if (!PERMISSIONS[userRole]) return false;
            if (PERMISSIONS[userRole].includes('*')) return true;
            return PERMISSIONS[userRole].includes(permission);
        }
    }), [userRole]);

    return (
        <PermissionContext.Provider value={value}>
            {children}
        </PermissionContext.Provider>
    );
};

/**
 * Hook for easy permission checking
 */
export const usePermission = () => {
    const context = useContext(PermissionContext);
    if (!context) {
        throw new Error('usePermission must be used within a PermissionProvider');
    }
    return context;
};

/**
 * Component Guard to wrap UI elements
 */
export const PermissionGate = ({ permission, children, fallback = null }) => {
    const { hasPermission } = usePermission();

    if (!hasPermission(permission)) {
        return fallback;
    }

    return <>{children}</>;
};
