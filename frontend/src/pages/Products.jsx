import React, { useState, useEffect } from "react";
import productService from "../services/productService";
import categoryService from "../services/categoryService";
import movementService from "../services/movementService";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import {
  Package,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  ArrowLeftRight,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Tag,
  Boxes,
} from "lucide-react";
import LoadingState from "../components/ui/LoadingState";
import ErrorState from "../components/ui/ErrorState";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";
import StockTabs from "../components/StockTabs";

export const Products = () => {
  const { isAdmin } = useAuth();
  const toast = useToast();

  // State
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [stockFilter, setStockFilter] = useState(""); // all, inStock, outOfStock, lowStock
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [modalError, setModalError] = useState(null);

  // Selected for edit/delete/movement
  const [currentProduct, setCurrentProduct] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    description: "",
    price: "",
    quantity: "",
    minStock: "",
    categoryId: "",
  });

  const [movementForm, setMovementForm] = useState({
    type: "ENTRY",
    quantity: "",
    reason: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async () => {
    try {
      const data = await categoryService.list();
      setCategories(data);
      if (data.length > 0) {
        setFormData((prev) =>
          prev.categoryId ? prev : { ...prev, categoryId: data[0].id.toString() }
        );
      }
    } catch (err) {
      console.warn("Erro ao carregar categorias:", err.message);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        search,
        categoryId: selectedCategory,
        sortBy,
        sortOrder,
        limit: 100,
      };

      if (stockFilter === "lowStock") params.lowStock = "true";
      if (stockFilter === "inStock") params.inStock = "true";
      if (stockFilter === "outOfStock") params.outOfStock = "true";

      const res = await productService.list(params);
      setProducts(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, selectedCategory, stockFilter, sortBy, sortOrder]);

  // Create Product handler
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setModalError(null);

    const parsedPrice = parseFloat(String(formData.price).replace(",", "."));
    const parsedQuantity = formData.quantity === "" ? 0 : parseInt(formData.quantity, 10);
    const parsedMinStock = formData.minStock === "" ? 0 : parseInt(formData.minStock, 10);
    const parsedCategoryId = parseInt(formData.categoryId, 10);

    if (!formData.name || formData.name.trim().length < 2) {
      setModalError("O nome do produto deve ter ao menos 2 caracteres.");
      return;
    }
    if (!formData.sku || formData.sku.trim().length < 2) {
      setModalError("O SKU deve ter ao menos 2 caracteres.");
      return;
    }
    if (Number.isNaN(parsedCategoryId)) {
      setModalError("Selecione uma categoria válida. Caso não exista nenhuma, cadastre na aba Categorias.");
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setModalError("Informe um preço válido maior ou igual a 0.");
      return;
    }
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 0) {
      setModalError("O estoque inicial deve ser um número inteiro maior ou igual a 0.");
      return;
    }
    if (!Number.isInteger(parsedMinStock) || parsedMinStock < 0) {
      setModalError("O estoque mínimo deve ser um número inteiro maior ou igual a 0.");
      return;
    }

    setSubmitting(true);
    try {
      await productService.create({
        name: formData.name.trim(),
        sku: formData.sku.trim().toUpperCase(),
        description: formData.description.trim(),
        price: parsedPrice,
        quantity: parsedQuantity,
        minStock: parsedMinStock,
        categoryId: parsedCategoryId,
      });

      toast.success("Produto cadastrado com sucesso!");
      setIsCreateModalOpen(false);
      resetForm();
      fetchProducts();
    } catch (err) {
      setModalError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Edit Product handler
  const handleEditProduct = async (e) => {
    e.preventDefault();
    setModalError(null);

    const parsedPrice = parseFloat(String(formData.price).replace(",", "."));
    const parsedMinStock = formData.minStock === "" ? 0 : parseInt(formData.minStock, 10);
    const parsedCategoryId = parseInt(formData.categoryId, 10);

    if (!formData.name || formData.name.trim().length < 2) {
      setModalError("O nome do produto deve ter ao menos 2 caracteres.");
      return;
    }
    if (!formData.sku || formData.sku.trim().length < 2) {
      setModalError("O SKU deve ter ao menos 2 caracteres.");
      return;
    }
    if (Number.isNaN(parsedCategoryId)) {
      setModalError("Selecione uma categoria válida.");
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setModalError("Informe um preço válido maior ou igual a 0.");
      return;
    }
    if (!Number.isInteger(parsedMinStock) || parsedMinStock < 0) {
      setModalError("O estoque mínimo deve ser um número inteiro maior ou igual a 0.");
      return;
    }

    setSubmitting(true);
    try {
      await productService.update(currentProduct.id, {
        name: formData.name.trim(),
        sku: formData.sku.trim().toUpperCase(),
        description: formData.description.trim(),
        price: parsedPrice,
        minStock: parsedMinStock,
        categoryId: parsedCategoryId,
      });

      toast.success("Produto atualizado com sucesso!");
      setIsEditModalOpen(false);
      resetForm();
      fetchProducts();
    } catch (err) {
      setModalError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Product handler
  const handleDeleteProduct = async () => {
    setModalError(null);
    setSubmitting(true);
    try {
      await productService.delete(currentProduct.id);
      toast.success("Produto excluído com sucesso.");
      setIsDeleteModalOpen(false);
      setCurrentProduct(null);
      fetchProducts();
    } catch (err) {
      setModalError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Movement handler
  const handleQuickMovement = async (e) => {
    e.preventDefault();
    setModalError(null);

    const qty = parseInt(movementForm.quantity, 10);
    if (!Number.isInteger(qty) || qty <= 0) {
      setModalError("Informe uma quantidade inteira maior que zero.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await movementService.create({
        type: movementForm.type,
        quantity: qty,
        reason: movementForm.reason,
        productId: currentProduct.id,
      });

      const action = movementForm.type === "ENTRY" ? "Entrada" : "Saída";
      toast.success(`${action} de ${qty} un registrada! Novo saldo: ${res.product.currentQuantity}`);
      setIsMovementModalOpen(false);
      setMovementForm({ type: "ENTRY", quantity: "", reason: "" });
      fetchProducts();
    } catch (err) {
      setModalError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (prod) => {
    setModalError(null);
    setCurrentProduct(prod);
    setFormData({
      name: prod.name,
      sku: prod.sku,
      description: prod.description || "",
      price: prod.price.toString(),
      quantity: prod.quantity.toString(),
      minStock: prod.minStock.toString(),
      categoryId: prod.categoryId.toString(),
    });
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (prod) => {
    setModalError(null);
    setCurrentProduct(prod);
    setIsDeleteModalOpen(true);
  };

  const openMovementModal = (prod) => {
    setModalError(null);
    setCurrentProduct(prod);
    setMovementForm({
      type: "ENTRY",
      quantity: "",
      reason: "",
    });
    setIsMovementModalOpen(true);
  };

  const resetForm = () => {
    setModalError(null);
    setFormData({
      name: "",
      sku: "",
      description: "",
      price: "",
      quantity: "",
      minStock: "",
      categoryId: categories[0]?.id?.toString() || "",
    });
    setCurrentProduct(null);
  };

  return (
    <div className="space-y-6">
      <StockTabs />

      {/* Top action and filter bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, SKU ou descrição..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm text-white placeholder-slate-500"
          />
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2.5 rounded-xl glass-input text-xs font-medium text-slate-200 cursor-pointer"
          >
            <option value="" className="bg-slate-900">Todas as Categorias</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id} className="bg-slate-900">
                {c.name}
              </option>
            ))}
          </select>

          {/* Stock status filter */}
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl glass-input text-xs font-medium text-slate-200 cursor-pointer"
          >
            <option value="" className="bg-slate-900">Todos os Status</option>
            <option value="inStock" className="bg-slate-900">Em Estoque</option>
            <option value="lowStock" className="bg-slate-900">Estoque Baixo</option>
            <option value="outOfStock" className="bg-slate-900">Zerados</option>
          </select>

          {/* New product button (ADMIN only) */}
          {isAdmin && (
            <button
              onClick={() => {
                resetForm();
                setIsCreateModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all shrink-0 ml-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Produto</span>
            </button>
          )}
        </div>
      </div>

      {/* Role info banner for EMPLOYEE */}
      {!isAdmin && (
        <div className="px-4 py-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-300 flex items-center justify-between gap-2">
          <span>
            Perfil <strong>Operador</strong>: você pode consultar produtos e registrar entradas/saídas. Apenas administradores podem cadastrar, editar ou excluir produtos.
          </span>
        </div>
      )}

      {/* Main Products Table */}
      {loading ? (
        <LoadingState message="Buscando produtos no inventário..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchProducts} />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Nenhum produto encontrado"
          description="Nenhum item corresponde aos critérios de pesquisa ou o inventário está vazio."
          actionLabel={isAdmin ? "Cadastrar Primeiro Produto" : null}
          onAction={() => {
            resetForm();
            setIsCreateModalOpen(true);
          }}
        />
      ) : (
        <div className="glass-panel rounded-2xl border border-slate-800/90 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/80 text-[11px] uppercase tracking-wider font-bold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-4 px-5">SKU</th>
                  <th className="py-4 px-5">Produto</th>
                  <th className="py-4 px-5">Categoria</th>
                  <th className="py-4 px-5 text-right">Preço Unit.</th>
                  <th className="py-4 px-5 text-center">Saldo Atual</th>
                  <th className="py-4 px-5 text-center">Estoque Mín.</th>
                  <th className="py-4 px-5 text-center">Status</th>
                  <th className="py-4 px-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {products.map((prod) => {
                  const isOutOfStock = prod.quantity === 0;
                  const isLow = prod.isLowStock;

                  return (
                    <tr
                      key={prod.id}
                      className="hover:bg-slate-900/50 transition-colors group"
                    >
                      {/* SKU */}
                      <td className="py-3.5 px-5 font-mono text-xs text-cyan-400 font-semibold">
                        {prod.sku}
                      </td>

                      {/* Product Name & Description */}
                      <td className="py-3.5 px-5">
                        <div className="text-white font-semibold">{prod.name}</div>
                        {prod.description && (
                          <div className="text-xs text-slate-400 truncate max-w-xs">
                            {prod.description}
                          </div>
                        )}
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-slate-900 border border-slate-800 text-slate-300">
                          <Tag className="w-3 h-3 text-slate-500" />
                          {prod.category?.name || "Sem categoria"}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-3.5 px-5 text-right text-white font-semibold">
                        R$ {prod.price.toFixed(2)}
                      </td>

                      {/* Quantity */}
                      <td className="py-3.5 px-5 text-center">
                        <span
                          className={`inline-block font-bold text-sm ${
                            isOutOfStock
                              ? "text-rose-400"
                              : isLow
                              ? "text-amber-400"
                              : "text-emerald-400"
                          }`}
                        >
                          {prod.quantity}
                        </span>
                      </td>

                      {/* Min Stock */}
                      <td className="py-3.5 px-5 text-center text-slate-400 text-xs">
                        {prod.minStock}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-5 text-center">
                        {isOutOfStock ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                            <XCircle className="w-3 h-3" />
                            Zerado
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            <AlertTriangle className="w-3 h-3" />
                            Baixo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 className="w-3 h-3" />
                            Normal
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Quick movement button (ADMIN and EMPLOYEE) */}
                          <button
                            onClick={() => openMovementModal(prod)}
                            title="Registrar Entrada ou Saída"
                            className="p-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 transition-all"
                          >
                            <ArrowLeftRight className="w-4 h-4" />
                          </button>

                          {/* Admin Edit/Delete */}
                          {isAdmin && (
                            <>
                              <button
                                onClick={() => openEditModal(prod)}
                                title="Editar Produto"
                                className="p-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 transition-all"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => openDeleteModal(prod)}
                                title="Excluir Produto"
                                className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3.5 bg-slate-900/60 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <span>Exibindo {products.length} de {total} produtos</span>
            <span className="text-[11px] text-slate-500">Persistência direta no Neon PostgreSQL</span>
          </div>
        </div>
      )}

      {/* CREATE PRODUCT MODAL */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Cadastrar Novo Produto"
      >
        <form onSubmit={handleCreateProduct} className="space-y-4">
          {modalError && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs font-medium">
              {modalError}
            </div>
          )}

          {categories.length === 0 && (
            <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-500/30 text-amber-200 text-xs font-medium">
              Nenhuma categoria cadastrada. Cadastre uma categoria na aba <strong>Categorias</strong> antes de criar um produto.
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Nome do Produto *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Teclado Mecânico RGB"
                className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                SKU (Código Único) *
              </label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                placeholder="Ex: TEC-RGB-001"
                className="w-full px-3 py-2 rounded-xl glass-input text-sm font-mono text-cyan-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Categoria *
            </label>
            <select
              required
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
            >
              <option value="" disabled className="bg-slate-900">Selecione uma categoria...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Preço (R$) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="0.00"
                className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Estoque Inicial
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Estoque Mín.
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={formData.minStock}
                onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Descrição (opcional)
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Especificações técnicas, dimensões, etc."
              className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 disabled:opacity-50"
            >
              {submitting ? "Cadastrando..." : "Cadastrar Produto"}
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT PRODUCT MODAL */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Editar Produto"
      >
        <form onSubmit={handleEditProduct} className="space-y-4">
          {modalError && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs font-medium">
              {modalError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Nome do Produto *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                SKU *
              </label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 rounded-xl glass-input text-sm font-mono text-cyan-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Categoria *
            </label>
            <select
              required
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Preço Unitário (R$) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Estoque Mínimo *
              </label>
              <input
                type="number"
                min="0"
                required
                value={formData.minStock}
                onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Descrição
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-400 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20 disabled:opacity-50"
            >
              {submitting ? "Salvando..." : "Salvar Alterações"}
            </button>
          </div>
        </form>
      </Modal>

      {/* QUICK MOVEMENT MODAL */}
      <Modal
        isOpen={isMovementModalOpen}
        onClose={() => setIsMovementModalOpen(false)}
        title={`Movimentação de Estoque: ${currentProduct?.name || ""}`}
      >
        <form onSubmit={handleQuickMovement} className="space-y-4">
          {modalError && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs font-medium">
              {modalError}
            </div>
          )}
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400">Saldo Atual em Estoque:</div>
              <div className="text-lg font-bold text-white">
                {currentProduct?.quantity || 0} unidades
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Estoque Mínimo:</div>
              <div className="text-sm font-semibold text-amber-400">
                {currentProduct?.minStock || 0} unidades
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Tipo de Movimentação *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMovementForm({ ...movementForm, type: "ENTRY" })}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                  movementForm.type === "ENTRY"
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-lg shadow-emerald-500/10"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800"
                }`}
              >
                + Entrada de Estoque
              </button>
              <button
                type="button"
                onClick={() => setMovementForm({ ...movementForm, type: "EXIT" })}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                  movementForm.type === "EXIT"
                    ? "bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-lg shadow-rose-500/10"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800"
                }`}
              >
                - Saída de Estoque
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Quantidade a Movimentar *
            </label>
            <input
              type="number"
              min="1"
              required
              value={movementForm.quantity}
              onChange={(e) => setMovementForm({ ...movementForm, quantity: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-sm text-white font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Motivo / Observação
            </label>
            <input
              type="text"
              value={movementForm.reason}
              onChange={(e) => setMovementForm({ ...movementForm, reason: e.target.value })}
              placeholder="Ex: Compra com fornecedor, Venda pedido #104, Ajuste inventário"
              className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
            />
          </div>

          {/* Real-time projection preview */}
          {currentProduct && (
            <div className="text-xs text-slate-400 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80">
              Projeção de novo saldo:{" "}
              <span className="font-bold text-cyan-400">
                {movementForm.type === "ENTRY"
                  ? currentProduct.quantity + (parseInt(movementForm.quantity, 10) || 0)
                  : currentProduct.quantity - (parseInt(movementForm.quantity, 10) || 0)}{" "}
                unidades
              </span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsMovementModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-5 py-2 rounded-xl font-bold text-xs text-slate-950 shadow-lg transition-all disabled:opacity-50 ${
                movementForm.type === "ENTRY"
                  ? "bg-emerald-400 hover:bg-emerald-300 shadow-emerald-500/20"
                  : "bg-rose-400 hover:bg-rose-300 shadow-rose-500/20"
              }`}
            >
              {submitting ? "Processando..." : "Confirmar Movimentação"}
            </button>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirmar Exclusão"
      >
        <div className="space-y-4">
          {modalError && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs font-medium">
              {modalError}
            </div>
          )}
          <p className="text-sm text-slate-300">
            Tem certeza que deseja excluir o produto{" "}
            <span className="font-bold text-white">{currentProduct?.name}</span> (SKU: {currentProduct?.sku})?
          </p>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs leading-relaxed flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Regra de Integridade:</strong> Se este produto possuir histórico de movimentações registradas, a exclusão será rejeitada pelo backend para preservar a rastreabilidade.
            </span>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleDeleteProduct}
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/20 disabled:opacity-50"
            >
              {submitting ? "Excluindo..." : "Excluir Permanentemente"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Products;
