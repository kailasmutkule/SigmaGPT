export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export const apiFetch = (path, options = {}) => {
  const token = localStorage.getItem("sigma_token");

  const headers = {
    ...(options.headers || {}),
  };

  // Add JWT token if the user is logged in
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Automatically send JSON content type when a body exists
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  return fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });
};
