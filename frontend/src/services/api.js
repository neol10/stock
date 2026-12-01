const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

class ApiClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
  }

  getToken() {
    return localStorage.getItem("neo_stock_token");
  }

  setToken(token) {
    if (token) {
      localStorage.setItem("neo_stock_token", token);
    } else {
      localStorage.removeItem("neo_stock_token");
    }
  }

  getUser() {
    const userStr = localStorage.getItem("neo_stock_user");
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  }

  setUser(user) {
    if (user) {
      localStorage.setItem("neo_stock_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("neo_stock_user");
    }
  }

  clearSession() {
    localStorage.removeItem("neo_stock_token");
    localStorage.removeItem("neo_stock_user");
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
    const token = this.getToken();

    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers,
    };

    let response;
    try {
      response = await fetch(url, config);
    } catch (networkError) {
      throw new Error(
        "Não foi possível conectar ao servidor. Verifique sua conexão ou se a API está em execução."
      );
    }

    // Handle 401 Unauthorized / Expired Token
    if (response.status === 401) {
      // Clear session if token expired or invalid
      if (token && !endpoint.includes("/auth/login")) {
        this.clearSession();
        window.dispatchEvent(new CustomEvent("neo_stock_auth_expired"));
      }
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      payload = { message: "Resposta inválida do servidor." };
    }

    if (!response.ok) {
      const errorMessage =
        Array.isArray(payload?.details) && payload.details.length > 0
          ? payload.details.join(" • ")
          : payload?.message || "Ocorreu um erro ao processar a requisição.";

      const error = new Error(errorMessage);
      error.status = response.status;
      error.details = payload?.details || null;
      throw error;
    }

    return payload;
  }

  get(endpoint, params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        query.append(key, value);
      }
    });

    const queryString = query.toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return this.request(url, { method: "GET" });
  }

  post(endpoint, body = {}) {
    return this.request(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  put(endpoint, body = {}) {
    return this.request(endpoint, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: "DELETE" });
  }
}

export const api = new ApiClient(API_URL);
export default api;
