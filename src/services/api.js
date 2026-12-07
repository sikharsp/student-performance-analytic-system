
const API_BASE_URL = "http://localhost/spas-api/api";

async function apiRequest(endpoint, data) {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result;
}

export function registerUser(userData) {
  return apiRequest("auth/register.php", userData);
}

export function loginUser(credentials) {
  return apiRequest("auth/login.php", credentials);
}
