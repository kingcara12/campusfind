/**
 * CampusFind — API Helper
 * 
 * A small wrapper around fetch() for making authenticated API calls.
 * - Automatically sends JSON and includes credentials (session cookie)
 * - Returns parsed JSON on success
 * - Throws an Error with the server's message on failure
 */

const API_BASE = '/api';

/**
 * Core fetch wrapper
 * @param {string} url - API endpoint (e.g., '/auth/login' or 'https://...')
 * @param {Object} options - fetch options (method, body, headers, etc.)
 * @returns {Promise<any>} Parsed JSON response
 * @throws {Error} With message from server response on non-OK status
 */
async function apiFetch(url, options = {}) {
  const fullUrl = url.startsWith('http') ? url : `${API_BASE}${url}`;
  
  const defaultHeaders = options._skipDefaultContentType ? {} : {
    'Content-Type': 'application/json',
    // Include credentials so session cookie is sent with cross-origin requests
    // (not needed for same-origin, but harmless)
  };

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...(options.headers || {}),
    },
    credentials: 'include', // Always send cookies
  };

  // If body is an object and not FormData, stringify it
  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(fullUrl, config);

  // Parse JSON regardless of status (error responses also contain JSON)
  let data;
  try {
    data = await response.json();
  } catch {
    // If response is not JSON, create a generic error
    data = { error: true, msg: `HTTP ${response.status}: ${response.statusText}` };
  }

  if (!response.ok) {
    // Server returned an error status (4xx, 5xx)
    // Use the server's error message if available
    const message = data?.msg || data?.message || data?.errors?.[0] || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

/**
 * Convenience methods for common HTTP verbs
 */
const api = {
  get: (url, options = {}) => apiFetch(url, { ...options, method: 'GET' }),
  post: (url, body, options = {}) => apiFetch(url, { ...options, method: 'POST', body }),
  put: (url, body, options = {}) => apiFetch(url, { ...options, method: 'PUT', body }),
  patch: (url, body, options = {}) => apiFetch(url, { ...options, method: 'PATCH', body }),
  delete: (url, options = {}) => apiFetch(url, { ...options, method: 'DELETE' }),
};

/**
 * Helper to check if user is authenticated
 * Calls GET /api/users/me
 * @returns {Promise<Object|null>} User object or null if not logged in
 */
api.getCurrentUser = async () => {
  try {
    return await api.get('/users/me');
  } catch (err) {
    if (err.status === 401) return null;
    throw err;
  }
};

/**
 * Login helper
 * @param {string} email
 * @param {string} password
 * @returns {Promise<Object>} User object
 */
api.login = (email, password) => api.post('/auth/login', { email, password });

/**
 * Register helper
 * @param {Object} data - { full_name, email, password, user_type }
 * @returns {Promise<Object>} User object
 */
api.register = (data) => api.post('/auth/register', data);

/**
 * Logout helper
 * @returns {Promise<Object>} Success message
 */
api.logout = () => api.post('/auth/logout');

/**
 * Create a multipart form data request (for file uploads)
 * @param {FormData} formData
 * @param {string} url
 * @returns {Promise<Object>}
 */
api.upload = (url, formData) => {
  // Don't set Content-Type for FormData; browser sets it with boundary
  return apiFetch(url, {
    method: 'POST',
    body: formData,
    headers: {},
    _skipDefaultContentType: true,
  });
};

// Export for ES modules and global scope
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { apiFetch, api };
} else {
  window.apiFetch = apiFetch;
  window.api = api;
}