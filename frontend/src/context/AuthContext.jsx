import { createContext, useState, useEffect, useContext } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../lib/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const logout = () => {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        setUser(null);
        if (api.defaults.headers.common['Authorization']) {
            delete api.defaults.headers.common['Authorization'];
        }
    };

    const login = async (username, password) => {
        const { data } = await api.post('token/', { username, password });
        localStorage.setItem('access', data.access);
        localStorage.setItem('refresh', data.refresh);
        const decoded = jwtDecode(data.access);
        setUser(decoded);
        api.defaults.headers.common['Authorization'] = `Bearer ${data.access}`;
    };

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('access');
            if (token) {
                try {
                    const decoded = jwtDecode(token);
                    // Check expiry
                    if (decoded.exp * 1000 < Date.now()) {
                        logout();
                    } else {
                        setUser(decoded);
                        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                    }
                } catch (e) {
                    console.error("Token decode failed", e);
                    logout();
                }
            }
            setLoading(false);
        };
        checkAuth();
    }, []);

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
