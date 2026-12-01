import api from "./api";

export const productService = {
  async list(params = {}) {
    return api.get("/products", params);
  },

  async getById(id) {
    const res = await api.get(`/products/${id}`);
    return res.data;
  },

  async create(productData) {
    const res = await api.post("/products", productData);
    return res.data;
  },

  async update(id, productData) {
    const res = await api.put(`/products/${id}`, productData);
    return res.data;
  },

  async delete(id) {
    const res = await api.delete(`/products/${id}`);
    return res.data;
  },

  async getLowStockAlerts() {
    const res = await api.get("/products/alerts/low-stock");
    return res.data;
  },
};

export default productService;
