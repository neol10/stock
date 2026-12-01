import api from "./api";

export const userService = {
  async list(params = {}) {
    return api.get("/users", params);
  },

  async getById(id) {
    const res = await api.get(`/users/${id}`);
    return res.data;
  },

  async create(userData) {
    const res = await api.post("/users", userData);
    return res.data;
  },

  async update(id, userData) {
    const res = await api.put(`/users/${id}`, userData);
    return res.data;
  },

  async delete(id) {
    const res = await api.delete(`/users/${id}`);
    return res.data;
  },
};

export default userService;
