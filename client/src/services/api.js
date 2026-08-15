// Universal API Client service with automatic fallback for local development
const PRIMARY_BASE = '/api';
const DIRECT_BACKEND_BASE = 'http://127.0.0.1:5000/api';

async function request(endpoint, options = {}) {
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(`${PRIMARY_BASE}${endpoint}`, config);
  } catch (primaryErr) {
    console.warn(`Primary endpoint ${PRIMARY_BASE}${endpoint} failed, trying direct backend...`, primaryErr.message);
    try {
      response = await fetch(`${DIRECT_BACKEND_BASE}${endpoint}`, config);
    } catch (fallbackErr) {
      console.error(`All connection attempts failed on [${options.method || 'GET'}] ${endpoint}:`, fallbackErr.message);
      throw new Error('Unable to connect to backend server. Please verify Express is running on port 5000.');
    }
  }

  let result;
  try {
    result = await response.json();
  } catch (parseErr) {
    throw new Error(`Invalid JSON response from server (HTTP ${response.status})`);
  }

  if (!response.ok) {
    const errorMessage =
      result.error?.message ||
      (typeof result.error === 'string' ? result.error : null) ||
      `Request failed with HTTP status ${response.status}`;
    
    const errorObj = new Error(errorMessage);
    errorObj.code = result.error?.code || 'VALIDATION_ERROR';
    errorObj.status = response.status;
    throw errorObj;
  }

  return result;
}

export const api = {
  // Tasks
  getTasks: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'all') query.append('status', params.status);
    if (params.priority && params.priority !== 'all') query.append('priority', params.priority);
    if (params.assignee && params.assignee !== 'all') query.append('assignee', params.assignee);
    if (params.search) query.append('search', params.search);
    if (params.sortBy) query.append('sortBy', params.sortBy);

    const queryString = query.toString();
    return request(`/tasks${queryString ? `?${queryString}` : ''}`);
  },

  getTaskById: (id) => request(`/tasks/${id}`),

  createTask: (taskData) => request('/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData)
  }),

  updateTask: (id, taskData) => request(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(taskData)
  }),

  patchTaskStatus: (id, status, progress) => request(`/tasks/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, progress })
  }),

  deleteTask: (id) => request(`/tasks/${id}`, {
    method: 'DELETE'
  }),

  // Analytics & Stats
  getStats: () => request('/stats'),

  // Team Members
  getMembers: () => request('/members'),
  createMember: (memberData) => request('/members', {
    method: 'POST',
    body: JSON.stringify(memberData)
  }),

  // Seed / Reset
  resetSampleData: () => request('/seed', {
    method: 'POST'
  })
};
