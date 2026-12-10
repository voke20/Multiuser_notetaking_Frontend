import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthState } from '../Type/authtype';

const useAuthStore = create<AuthState>() (
    persist<AuthState>(
        (set, get) => ({
            accessToken: null,
            refreshToken: null,
            email: null,
            firstName: null,
            lastName: null,

            setTokens: (access, refresh, email, firstName, lastName) => {
                // console.log('Settings token:', {access, refresh, email, firstName, lastName})
                set({ accessToken: access, refreshToken: refresh, email, firstName, lastName});
            },
            clearTokens: () => {
                set({accessToken: null, refreshToken: null, email: null, firstName: null, lastName: null })
            },
            isAuthenticated: () => {
                return get().accessToken !== null;
            },
        }),
        {
            name: 'auth-storage',
        }
    )
);
export default useAuthStore;