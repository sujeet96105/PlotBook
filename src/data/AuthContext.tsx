import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types/types';
import { getUserById } from './dbHelpers';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (userId: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    isLoading: true,
    login: async () => { },
    logout: async () => { },
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadSession();
    }, []);

    const loadSession = async () => {
        try {
            const storedId = await AsyncStorage.getItem('plotbook_user_id');
            if (storedId) {
                const u = await getUserById(storedId);
                if (u) {
                    setUser(u);
                } else {
                    // User not found in DB but ID was in storage
                    await AsyncStorage.removeItem('plotbook_user_id');
                }
            }
        } catch (error) {
            console.error('[Auth] Failed to load session', error);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (userId: string) => {
        try {
            await AsyncStorage.setItem('plotbook_user_id', userId);
            const u = await getUserById(userId);
            if (u) {
                setUser(u);
            }
        } catch (error) {
            console.error('[Auth] Login failed', error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await AsyncStorage.removeItem('plotbook_user_id');
            setUser(null);
        } catch (error) {
            console.error('[Auth] Logout failed', error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
