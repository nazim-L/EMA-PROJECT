import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthService } from '../services/auth.service';

const AuthContext = createContext(null);

/**
 * Provider component that manages authentication state across the application
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @returns {JSX.Element}
 */
export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    /**
     * Set authentication token and persist to local storage
     * @param {string} newToken The JWT or access token
     */
    const login = (newToken) => {
        localStorage.setItem('token', newToken);
        setToken(newToken);
    };

    /**
     * Clear authentication state and remove token from local storage
     */
    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
    };

    useEffect(() => {
        const fetchUser = async () => {
            if (token) {
                try {
                    const data = await AuthService.me(token);
                    setUser(data);
                } catch (err) {
                    logout();
                }
            }
            setLoading(false);
        };
        fetchUser();
    }, [token]);

    return (
        <AuthContext.Provider value={{ token, user, loading, login, logout, isAuthenticated: !!token }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

/**
 * Custom hook to access authentication context
 * @returns {Object} Authentication state and methods
 */
export const useAuth = () => useContext(AuthContext);
