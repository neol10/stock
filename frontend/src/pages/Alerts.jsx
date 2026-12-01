import React, { useState, useEffect } from "react";
import productService from "../services/productService";
import movementService from "../services/movementService";
import { useToast } from "../contexts/ToastContext";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowDownRight,
  Package,
  Boxes,
  CheckCircle2,
  TrendingDown,
} from "lucide-react";
import LoadingState from "../components/ui/LoadingState";
import ErrorState from "../components/ui/ErrorState";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";
import StockTabs from "../components/StockTabs";

export const Alerts = () => {
  const toast = useToast();

  const [alertsData, setAlertsData] = useState({ totalAlerts: 0, alerts: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Quick Restock Modal
  const [isRestockOpen, setIsRestockOpen] = useState(false);
  const [modalError, setModalError] = useState(null);
  const [targetProduct, setTargetProduct] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("Reposição por alerta de estoque baixo");
  const [submitting, setSubmitting] = useState(false);

  const fetchAlerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productService.getLowStockAlerts();
      setAlertsData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleRestock = async (e) => {
    e.preventDefault();
    setModalError(null);
    const qty = parseInt(quantity, 10);
    if (!Number.isInteger(qty) || qty <= 0) {
      setModalError("Informe uma quantidade inteira maior que zero.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await movementService.create({
        type: "ENTRY",
        quantity: qty,
        reason,
        productId: targetProduct.id,
      });

      toast.success(
        `Reposição de ${qty} un realizada para "${targetProduct.name}"! Novo saldo: ${res.product.currentQuantity}`
      );
      setIsRestockOpen(false);
      setTargetProduct(null);
      fetchAlerts();
    } catch (err) {
      setModalError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const openRestock = (item) => {
    setModalError(null);
    setTargetProduct(item);
    setQuantity(item.deficiency > 0 ? item.deficiency.toString() : "");
    setIsRestockOpen(true);
  };

  const criticalCount = alertsData.alerts.filter((a) => a.quantity === 0).length;

  return (
    <div className="space-y-6">
      <StockTabs />

      {/* Header Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="glass-card p-5 rounded-2xl border-amber-500/20">
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total de Alertas</span>
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div className="text-3xl font-extrabold text-amber-300 mt-2">
            {alertsData.totalAlerts}
          </div>
          <p className="text-xs text-slate-400 mt-1">Itens no limite ou abaixo do estoque mínimo</p>
        </div>

        <div className="glass-card p-5 rounded-2xl border-rose-500/20">
          <div className="flex items-center justify-between text-rose-400">
            <span className="text-xs font-bold uppercase tracking-wider">Produtos Zerados</span>
            <TrendingDown className="w-5 h-5" />
          </div>
          <div className="text-3xl font-extrabold text-rose-300 mt-2">
            {criticalCount}
          </div>
          <p className="text-xs text-slate-400 mt-1">Saldo zero com risco de ruptura</p>
        </div>

        <div className="glass-card p-5 rounded-2xl border-cyan-500/20">
          <div className="flex items-center justify-between text-cyan-400">
            <span className="text-xs font-bold uppercase tracking-wider">Ação Recomendada</span>
            <Boxes className="w-5 h-5" />
          </div>
          <div className="text-base font-bold text-cyan-300 mt-2">
            Emissão de Pedido de Compra
          </div>
          <p className="text-xs text-slate-400 mt-1">Utilize a reposição rápida para normalizar</p>
        </div>
      </div>

      {/* Main Alert List */}
      {loading ? (
        <LoadingState message="Verificando níveis de estoque no Neon..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchAlerts} />
      ) : alertsData.alerts.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="Todos os estoques estão saudáveis!"
          description="Nenhum produto encontra-se abaixo do estoque mínimo configurado. Parabéns pela gestão do inventário!"
        />
      ) : (
        <div className="glass-panel rounded-2xl border border-slate-800/90 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/80 text-[11px] uppercase tracking-wider font-bold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-4 px-5">Gravidade</th>
                  <th className="py-4 px-5">SKU</th>
                  <th className="py-4 px-5">Produto</th>
                  <th className="py-4 px-5">Categoria</th>
                  <th className="py-4 px-5 text-center">Saldo Atual</th>
                  <th className="py-4 px-5 text-center">Mínimo Exigido</th>
                  <th className="py-4 px-5 text-center">Déficit</th>
                  <th className="py-4 px-5 text-right">Ação Imediata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {alertsData.alerts.map((item) => {
                  const isZero = item.quantity === 0;

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-900/50 transition-colors"
                    >
                      {/* Alert Level Badge */}
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                            isZero
                              ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                              : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                          }`}
                        >
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          {item.alertLevel}
                        </span>
                      </td>

                      {/* SKU */}
                      <td className="py-3.5 px-5 font-mono text-xs text-cyan-400 font-semibold">
                        {item.sku}
                      </td>

                      {/* Product Name */}
                      <td className="py-3.5 px-5 text-white font-semibold">
                        {item.name}
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-5 text-xs text-slate-400">
                        {item.category}
                      </td>

                      {/* Current Stock */}
                      <td className="py-3.5 px-5 text-center font-extrabold text-base">
                        <span className={isZero ? "text-rose-400" : "text-amber-400"}>
                          {item.quantity}
                        </span>
                      </td>

                      {/* Min Stock */}
                      <td className="py-3.5 px-5 text-center text-slate-400">
                        {item.minStock}
                      </td>

                      {/* Deficit */}
                      <td className="py-3.5 px-5 text-center font-bold text-rose-400">
                        -{item.deficiency} un
                      </td>

                      {/* Quick Restock Action */}
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => openRestock(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 text-xs font-bold shadow-lg shadow-emerald-500/20 transition-all"
                        >
                          <ArrowDownRight className="w-3.5 h-3.5" />
                          <span>Reabastecer</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RESTOCK MODAL */}
      <Modal
        isOpen={isRestockOpen}
        onClose={() => setIsRestockOpen(false)}
        title={`Reabastecer: ${targetProduct?.name || ""}`}
      >
        <form onSubmit={handleRestock} className="space-y-4">
          {modalError && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs font-medium">
              {modalError}
            </div>
          )}
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-400">Saldo Atual:</span>{" "}
              <span className="font-bold text-amber-400">{targetProduct?.quantity} un</span>
            </div>
            <div>
              <span className="text-slate-400">Déficit Mínimo:</span>{" "}
              <span className="font-bold text-rose-400">{targetProduct?.deficiency} un</span>
            </div>
            <div>
              <span className="text-slate-400">Meta Mínima:</span>{" "}
              <span className="font-bold text-cyan-400">{targetProduct?.minStock} un</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Quantidade de Entrada *
            </label>
            <input
              type="number"
              min="1"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-sm text-white font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Motivo do Reabastecimento
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsRestockOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 disabled:opacity-50"
            >
              {submitting ? "Gravando entrada..." : "Confirmar Reabastecimento"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Alerts;
