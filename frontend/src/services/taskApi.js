// Universal API Client service with automatic fallback for local development
const PRIMARY_BASE = import.meta.env.VITE_API_BASE || '/api';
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
    // Attempt 1: via configured base / proxy
    response = await fetch(`${PRIMARY_BASE}${endpoint}`, config);
  } catch (primaryErr) {
    console.warn(`Primary endpoint ${PRIMARY_BASE}${endpoint} failed, trying direct backend...`, primaryErr.message);
    try {
      // Attempt 2: direct backend fallback
      response = await fetch(`${DIRECT_BACKEND_BASE}${endpoint}`, config);
    } catch (fallbackErr) {
      console.error(`All connection attempts failed on [${options.method || 'GET'}] ${endpoint}:`, fallbackErr.message);
      throw new Error('Unable to connect to the backend server. Please verify Express is running on port 5000.');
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

export const taskApi = {
  // GET /api/tasks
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

  // GET /api/tasks/:id
  getTaskById: (id) => request(`/tasks/${id}`),

  // POST /api/tasks
  createTask: (taskData) => request('/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData)
  }),

  // PATCH /api/tasks/:id/status
  updateTaskStatus: (id, status) => request(`/tasks/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  }),

  // PUT /api/tasks/:id
  updateTask: (id, taskData) => request(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(taskData)
  }),

  // DELETE /api/tasks/:id
  deleteTask: (id) => request(`/tasks/${id}`, {
    method: 'DELETE'
  }),

  // GET /api/stats
  getStats: () => request('/stats'),

  // POST /api/seed
  resetDemoData: () => request('/seed', {
    method: 'POST'
  })
};
