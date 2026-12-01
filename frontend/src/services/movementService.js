import api from "./api";

export const movementService = {
  async list(params = {}) {
    return api.get("/movements", params);
  },

  async getById(id) {
    const res = await api.get(`/movements/${id}`);
    return res.data;
  },

  async create(movementData) {
    const res = await api.post("/movements", movementData);
    return res.data;
  },
};

export default movementService;
