import api from "./api";

export const authService = {
  async login(email, password) {
    const res = await api.post("/auth/login", { email, password });
    if (res.data?.token) {
      api.setToken(res.data.token);
      api.setUser(res.data.user);
    }
    return res.data;
  },

  async register(name, email, password, role) {
    const res = await api.post("/auth/register", { name, email, password, role });
    // Only set session if not already logged in
    if (!api.getToken() && res.data?.token) {
      api.setToken(res.data.token);
      api.setUser(res.data.user);
    }
    return res.data;
  },

  async getMe() {
    const res = await api.get("/auth/me");
    if (res.data) {
      api.setUser(res.data);
    }
    return res.data;
  },

  logout() {
    api.clearSession();
  },

  getCurrentUser() {
    return api.getUser();
  },

  isAuthenticated() {
    return Boolean(api.getToken());
  },
};

export default authService;
