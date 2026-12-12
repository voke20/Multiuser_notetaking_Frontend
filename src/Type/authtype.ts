export interface AuthState {
    accessToken: string | null;
    refreshToken: string | null;
    email: string | null;
    firstName: string | null;
    lastName: string | null;
    setTokens: (access: string, refresh: string, email: string, firstName: string, lastName: string) => void;
    clearTokens: () => void;
    isAuthenticated: () => boolean;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterCredentials {
    email: string;
    password: string;
    phone_number?: string;
    first_name?: string;
    last_name?: string;
}

export interface AuthResponse {
    access: string;
    refresh: string;
    email: string;
    first_name: string;
    last_name: string;
}