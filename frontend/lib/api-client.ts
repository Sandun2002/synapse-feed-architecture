import axios from 'axios';

/**
 * Public API client for SSR and Client-side data fetching.
 * Features:
 * 1. Base URL configuration from environment.
 * 2. Automatic Bearer token injection (when called from server-side BFF).
 * 3. Graceful error handling for API failures.
 */

export const publicApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor logic for Auth handling
publicApi.interceptors.request.use((config) => {
  // [PRIVATE LOGIC: Token extraction from httpOnly cookies via BFF proxy]
  return config;
});
