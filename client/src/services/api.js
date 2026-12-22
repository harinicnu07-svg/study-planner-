const TOKEN_STORAGE_KEY = 'ssp_auth_token';

const RAW_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const API_BASE_URL = RAW_API_URL.replace(/\/+$/, '').replace(/\/api$/, '');

let onUnauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorizedHandler = handler;
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota/privacy restrictions gracefully.
  }
}

export class ApiError extends Error {
  constructor(message, { status = 0, code = null, errors = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

async function request(path, options = {}) {
  const { method = 'GET', body, auth = true, signal } = options;
  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (networkErr) {
    if (networkErr.name === 'AbortError') {
      throw networkErr;
    }
    throw new ApiError(
      'Unable to reach the server. Please verify that the backend API is running and try again.',
      { status: 0, code: 'NETWORK_ERROR' }
    );
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth && typeof onUnauthorizedHandler === 'function') {
      onUnauthorizedHandler(data?.code || 'UNAUTHORIZED', data?.message);
    }

    throw new ApiError(data?.message || `Request failed with status ${response.status}.`, {
      status: response.status,
      code: data?.code || null,
      errors: data?.errors || null,
    });
  }

  return data;
}

export const authApi = {
  register(payload) {
    return request('/auth/register', { method: 'POST', body: payload, auth: false });
  },
  login(payload) {
    return request('/auth/login', { method: 'POST', body: payload, auth: false });
  },
  me(signal) {
    return request('/auth/me', { method: 'GET', auth: true, signal });
  },
};

export const sessionApi = {
  getAll(params = {}, signal) {
    const qs = new URLSearchParams();
    if (params.status) qs.set('status', params.status);
    if (params.search) qs.set('search', params.search);
    if (params.date) qs.set('date', params.date);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/sessions${suffix}`, { method: 'GET', signal });
  },
  getToday(localDateKey, signal) {
    const suffix = localDateKey ? `?date=${encodeURIComponent(localDateKey)}` : '';
    return request(`/sessions/today${suffix}`, { method: 'GET', signal });
  },
  getById(id, signal) {
    return request(`/sessions/${encodeURIComponent(id)}`, { method: 'GET', signal });
  },
  create(payload) {
    return request('/sessions', { method: 'POST', body: payload });
  },
  update(id, payload) {
    return request(`/sessions/${encodeURIComponent(id)}`, { method: 'PUT', body: payload });
  },
  updateStatus(id, status) {
    return request(`/sessions/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
    });
  },
  remove(id) {
    return request(`/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};

export { API_BASE_URL };
