import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const loadUser = async () => {
            try {
                const response = await api.get('/auth/profile');
                setUser(response.data);
            } catch (error) {
                console.log('No user logged in');
            } finally {
                setLoading(false);
            }
        };
        loadUser();
    }, []);

    // Auto-refresh token every 60 minutes if user is logged in
    useEffect(() => {
        if (!user) return;

        const refreshInterval = setInterval(async () => {
            try {
                console.log('🔄 Auto-refreshing token...');

                await api.post('/auth/login-refresh');
                console.log('✅ Token auto-refreshed successfully');
            } catch (error) {
                // If refresh fails, properly logout to clear cookies
                console.log('❌ Auto-refresh failed:', error);
                try {
                    await api.post('/auth/logout');
                } catch (logoutError) {
                    console.error('Logout API failed:', logoutError);
                }
                setUser(null);

                window.location.href = '/login';
            }
        }, 20 * 1000); // 5 seconds
        return () => clearInterval(refreshInterval);
    }, [user]);

    const login = async (username, password) => {
        setLoading(true);
        try {
            await api.post('/auth/login', { username, password });
            // Fetch user profile from server instead of using hardcoded data
            const response = await api.get('/auth/profile');
            setUser(response.data);
            return response.data;
        } catch (error) {
            console.error('Login failed', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const register = async (username, password, email, firstName, lastName) => {
        try {
            await api.post('/users/register', { username, password, email, firstName, lastName });
            return true;
        } catch (error) {
            console.error('Registration failed', error);
            throw error;
        }
    };

    const sendCode = async (username) => {
        try {
            // Backend expects { username } in body, but the endpoint is GET /auth/send-code
            // Axios GET with body: axios.get(url, { data: { ... } })
            await api.post('/auth/send-code', { username });
            return true;
        } catch (error) {
            console.error('Send code failed', error);
            throw error;
        }
    };

    const sendOrderSuccessMail = async (idOrder) => {
        try {
            await api.post(`/orders/send-order-success-mail/${idOrder}`);
            return true;
        } catch (error) {
            console.error('Send order success mail failed', error);
            throw error;
        }
    };

    const resetPassword = async (username, confirmationCode, newPassword, newPasswordconfirmation) => {
        try {
            await api.post('/auth/forgot-password', {
                username,
                confirmationCode: Number(confirmationCode),
                newPassword,
                newPasswordconfirmation
            });
            return true;
        } catch (error) {
            console.error('Reset password failed', error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
            setUser(null);
        } catch (error) {
            console.error('Logout failed', error);
        }
    };

    const updateUser = async (id, userData) => {
        try {
            await api.patch(`/users/${id}`, userData);
            // Update local user state with new data
            setUser(prev => ({ ...prev, ...userData }));
            return true;
        } catch (error) {
            console.error('Update user failed', error);
            throw error;
        }
    };

    const isAdmin = () => {
        return user?.role === 'admin';
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, sendCode, resetPassword, updateUser, loading, isAdmin, sendOrderSuccessMail }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
