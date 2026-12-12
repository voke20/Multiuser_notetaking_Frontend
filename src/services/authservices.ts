import fetchclient from "../utils/fetchclient";
import type { LoginCredentials, RegisterCredentials,AuthResponse } from "../Type/authtype";

export const loginUser = async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const data = await fetchclient('/api/auth/login/', {
        method: 'POST',
        body: JSON.stringify(credentials),
    });
    return data;
};

export const registerUser = async(credentials: RegisterCredentials) => {
    const data = await fetchclient(`/api/auth/register/`, {
        method: 'POST',
        body: JSON.stringify(credentials),
    });
    return data;
};

export const logoutUser = async (refreshToken: string) => {
    const data = fetchclient('/api/auth/logout/', {
        method: 'POST',
        body: JSON.stringify({refresh: refreshToken}),
    });
    return data;
};

export const SearchUsers = async (email: string) => {
  return await fetchclient(`/api/auth/search/?email=${email}`, { method: 'GET' });
};

export const GetGoogleAuthUrl = async () => {
  return await fetchclient('/api/auth/google/', { method: 'GET' });
};

export const UploadToGoogleDrive = async (noteId: number) => {
  return await fetchclient(`/api/notes/${noteId}/drive/`, { method: 'POST' });
};

export const GetOneDriveAuthUrl = async () => {
  return await fetchclient('/api/auth/onedrive/', { method: 'GET' });
};

export const UploadToOneDrive = async (noteId: number) => {
  return await fetchclient(`/api/notes/${noteId}/onedrive/`, { method: 'POST' });
};

