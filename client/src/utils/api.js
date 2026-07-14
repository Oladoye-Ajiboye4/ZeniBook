const rawApiBaseUrl = import.meta.env.VITE_BASE_URL || 'http://localhost:7890';

const normalizedApiBaseUrl = rawApiBaseUrl.endsWith('/') ? rawApiBaseUrl : `${rawApiBaseUrl}/`;

export const apiUrl = (path) => new URL(path, normalizedApiBaseUrl).toString();
