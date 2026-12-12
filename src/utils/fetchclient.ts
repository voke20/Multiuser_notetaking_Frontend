import useAuthStore from "../store/authstore";


const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://notetaking-omega.vercel.app').replace(/\/$/, '');
interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
}

const fetchclient = async (endpoint: string, options: FetchOptions = {}) => {
    const { accessToken } = useAuthStore.getState();

    const { skipAuth, headers: providedHeaders, body, ...rest } = options;

    const headers: Record<string, string> = {
      ...(providedHeaders as Record<string, string> || {}),
    };

    // Only set Content-Type when a body is present (avoids unnecessary CORS preflight)
    if (body && !('Content-Type' in headers)) {
      headers['Content-Type'] = 'application/json';
    }

    if (accessToken && !skipAuth) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      credentials: "include",
      ...rest,
      body,
      headers,
    });

    const text = await response.text();
    let data: any = {};

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        const isHtml = text.trimStart().toLowerCase().startsWith('<!doctype')
          || text.trimStart().toLowerCase().startsWith('<html');
        data = {
          detail: isHtml
            ? 'The API URL returned HTML instead of JSON. Verify VITE_API_BASE_URL and your deployed backend routes.'
            : text,
        };
      }
    }

    if (response.status === 401 && !endpoint.includes('/auth/')) {
      useAuthStore.getState().clearTokens();
      window.location.href = '/login';
      return;
    }

    if (!response.ok) {
      const message = data.message || data.detail || data.error || data.msg || 'Something went wrong';
      const error: Error & { responseData?: any; status?: number } = new Error(message);
      error.responseData = data;
      error.status = response.status;
      throw error;
    }

    return data;
};

export default fetchclient;
