import React, { useState, useEffect } from "react";
import movementService from "../services/movementService";
import productService from "../services/productService";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import {
  ArrowLeftRight,
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  Filter,
  Calendar,
  Package,
  User,
} from "lucide-react";
import LoadingState from "../components/ui/LoadingState";
import ErrorState from "../components/ui/ErrorState";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";

export const Movements = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [movements, setMovements] = useState([]);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [typeFilter, setTypeFilter] = useState("");
  const [productFilter, setProductFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalError, setModalError] = useState(null);
  const [formData, setFormData] = useState({
    type: "ENTRY",
    productId: "",
    quantity: "",
    reason: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await productService.list({ limit: 100 });
      setProducts(res.data || []);
      if (res.data?.length > 0 && !formData.productId) {
        setFormData((prev) => ({ ...prev, productId: res.data[0].id.toString() }));
      }
    } catch (err) {
      console.warn("Erro ao carregar produtos:", err.message);
    }
  };

  const fetchMovements = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        type: typeFilter,
        productId: productFilter,
        startDate,
        endDate,
        limit: 100,
      };

      const res = await movementService.list(params);
      setMovements(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    fetchMovements();
  }, [typeFilter, productFilter, startDate, endDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError(null);

    const parsedProductId = parseInt(formData.productId, 10);
    const qty = parseInt(formData.quantity, 10);

    if (Number.isNaN(parsedProductId)) {
      setModalError("Selecione um produto válido. Cadastre um produto antes de registrar movimentações.");
      return;
    }
    if (!Number.isInteger(qty) || qty <= 0) {
      setModalError("Informe uma quantidade inteira maior que zero.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await movementService.create({
        type: formData.type,
        quantity: qty,
        reason: formData.reason,
        productId: parsedProductId,
      });

      const action = formData.type === "ENTRY" ? "Entrada" : "Saída";
      toast.success(
        `${action} registrada com sucesso! Novo saldo: ${res.product.currentQuantity} unidades.`
      );

      setIsModalOpen(false);
      setFormData({
        type: "ENTRY",
        productId: products[0]?.id?.toString() || "",
        quantity: "",
        reason: "",
      });

      fetchMovements();
      fetchProducts(); // Refresh product stock levels
    } catch (err) {
      setModalError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedProductObj = products.find(
    (p) => p.id === parseInt(formData.productId, 10)
  );

  return (
    <div className="space-y-6">
      {/* Action and Filter Header */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Rastreamento de Movimentações</h2>
          <p className="text-xs text-slate-400">Histórico de entradas e saídas de estoque</p>
        </div>

        <button
          onClick={() => {
            setModalError(null);
            if (products.length > 0) {
              setFormData((prev) => ({
                ...prev,
                productId: prev.productId || products[0].id.toString(),
              }));
            }
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Movimentação</span>
        </button>
      </div>

      {/* Filter strip */}
      <div className="glass-panel p-4 rounded-xl border border-slate-800 flex flex-wrap items-center gap-3">
        {/* Type filter */}
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 rounded-xl glass-input text-xs font-medium text-slate-200"
        >
          <option value="" className="bg-slate-900">Todos os Tipos</option>
          <option value="ENTRY" className="bg-slate-900">Apenas Entradas (+)</option>
          <option value="EXIT" className="bg-slate-900">Apenas Saídas (-)</option>
        </select>

        {/* Product filter */}
        <select
          value={productFilter}
          onChange={(e) => setProductFilter(e.target.value)}
          className="px-3 py-2 rounded-xl glass-input text-xs font-medium text-slate-200"
        >
          <option value="" className="bg-slate-900">Todos os Produtos</option>
          {products.map((p) => (
            <option key={p.id} value={p.id} className="bg-slate-900">
              {p.name} ({p.sku})
            </option>
          ))}
        </select>

        {/* Date filters */}
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-2 rounded-xl glass-input text-xs text-slate-200"
            title="Data inicial"
          />
          <span className="text-slate-500 text-xs">até</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3 py-2 rounded-xl glass-input text-xs text-slate-200"
            title="Data final"
          />
        </div>

        {(typeFilter || productFilter || startDate || endDate) && (
          <button
            onClick={() => {
              setTypeFilter("");
              setProductFilter("");
              setStartDate("");
              setEndDate("");
            }}
            className="text-xs text-slate-400 hover:text-white underline ml-auto"
          >
            Limpar Filtros
          </button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <LoadingState message="Buscando movimentações no banco de dados..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMovements} />
      ) : movements.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="Nenhuma movimentação registrada"
          description="Registre a primeira entrada ou saída para começar a alimentar o histórico."
          actionLabel="Nova Movimentação"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="glass-panel rounded-2xl border border-slate-800/90 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/80 text-[11px] uppercase tracking-wider font-bold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-4 px-5">Tipo</th>
                  <th className="py-4 px-5">Produto</th>
                  <th className="py-4 px-5 text-center">Quantidade</th>
                  <th className="py-4 px-5">Motivo / Justificativa</th>
                  <th className="py-4 px-5">Responsável</th>
                  <th className="py-4 px-5 text-right">Data e Hora</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {movements.map((mov) => {
                  const isEntry = mov.type === "ENTRY";

                  return (
                    <tr
                      key={mov.id}
                      className="hover:bg-slate-900/50 transition-colors"
                    >
                      {/* Movement Type */}
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                            isEntry
                              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                              : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                          }`}
                        >
                          {isEntry ? (
                            <>
                              <ArrowDownRight className="w-3.5 h-3.5 text-emerald-400" />
                              Entrada
                            </>
                          ) : (
                            <>
                              <ArrowUpRight className="w-3.5 h-3.5 text-rose-400" />
                              Saída
                            </>
                          )}
                        </span>
                      </td>

                      {/* Product */}
                      <td className="py-3.5 px-5">
                        <div className="text-white font-semibold">{mov.product?.name}</div>
                        <div className="text-xs font-mono text-cyan-400">
                          {mov.product?.sku}
                        </div>
                      </td>

                      {/* Quantity */}
                      <td className="py-3.5 px-5 text-center font-extrabold text-sm">
                        <span className={isEntry ? "text-emerald-400" : "text-rose-400"}>
                          {isEntry ? `+${mov.quantity}` : `-${mov.quantity}`} un
                        </span>
                      </td>

                      {/* Reason */}
                      <td className="py-3.5 px-5 text-slate-300 text-xs">
                        {mov.reason || (
                          <span className="text-slate-500 italic">Sem motivo informado</span>
                        )}
                      </td>

                      {/* User */}
                      <td className="py-3.5 px-5">
                        <div className="text-white text-xs font-semibold">{mov.user?.name}</div>
                        <div className="text-[10px] text-slate-500 uppercase">{mov.user?.role}</div>
                      </td>

                      {/* Timestamp */}
                      <td className="py-3.5 px-5 text-right font-mono text-xs text-slate-400">
                        {new Date(mov.createdAt).toLocaleString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3.5 bg-slate-900/60 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <span>Total: {total} movimentação(ões) auditada(s)</span>
            <span className="text-[11px] text-slate-500">Transações atômicas garantidas</span>
          </div>
        </div>
      )}

      {/* NEW MOVEMENT MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Registrar Movimentação de Estoque"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {modalError && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs font-medium">
              {modalError}
            </div>
          )}

          {products.length === 0 && (
            <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-500/30 text-amber-200 text-xs font-medium">
              Nenhum produto cadastrado ainda. Cadastre um produto primeiro para registrar movimentações.
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Selecione o Produto *
            </label>
            <select
              required
              value={formData.productId}
              onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-sm text-white"
            >
              {products.length === 0 && (
                <option value="" disabled className="bg-slate-900">Nenhum produto disponível</option>
              )}
              {products.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-900">
                  {p.name} (SKU: {p.sku}) — Saldo: {p.quantity} un
                </option>
              ))}
            </select>
          </div>

          {selectedProductObj && (
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-400">Saldo Atual:</span>{" "}
                <span className="text-white font-bold">{selectedProductObj.quantity} un</span>
              </div>
              <div>
                <span className="text-slate-400">Estoque Mínimo:</span>{" "}
                <span className="text-amber-400 font-bold">{selectedProductObj.minStock} un</span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Tipo de Operação *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: "ENTRY" })}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                  formData.type === "ENTRY"
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-lg shadow-emerald-500/10"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800"
                }`}
              >
                + ENTRADA (Acréscimo)
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: "EXIT" })}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                  formData.type === "EXIT"
                    ? "bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-lg shadow-rose-500/10"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800"
                }`}
              >
                - SAÍDA (Baixa)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Quantidade *
            </label>
            <input
              type="number"
              min="1"
              required
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-sm text-white font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Motivo / Justificativa
            </label>
            <input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Ex: Compra, Venda, Devolução, Ajuste de contagem"
              className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
            />
          </div>

          {selectedProductObj && (
            <div className="text-xs text-slate-400 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80">
              Projeção de novo estoque:{" "}
              <span className="font-bold text-cyan-400">
                {formData.type === "ENTRY"
                  ? selectedProductObj.quantity + (parseInt(formData.quantity, 10) || 0)
                  : selectedProductObj.quantity - (parseInt(formData.quantity, 10) || 0)}{" "}
                unidades
              </span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-5 py-2 rounded-xl font-bold text-xs text-slate-950 shadow-lg transition-all disabled:opacity-50 ${
                formData.type === "ENTRY"
                  ? "bg-emerald-400 hover:bg-emerald-300 shadow-emerald-500/20"
                  : "bg-rose-400 hover:bg-rose-300 shadow-rose-500/20"
              }`}
            >
              {submitting ? "Processando..." : "Confirmar Movimentação"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Movements;
