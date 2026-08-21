const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "API request failed.");
  return data;
}

const api = {
  users: {
    list: () => request("/users"),
    get: (id) => request(`/users/${id}`),
    update: (id, updates) => request(`/users/${id}`, { method: "PATCH", body: JSON.stringify(updates) }),
  },
  projects: {
    list: () => request("/projects"),
    get: (id) => request(`/projects/${id}`),
    create: (project) => request("/projects", { method: "POST", body: JSON.stringify(project) }),
    join: (id, userId) => request(`/projects/${id}/join`, { method: "POST", body: JSON.stringify({ userId }) }),
  },
  health: () => request("/health"),
};

export default api;

