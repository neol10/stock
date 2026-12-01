import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import dashboardService from "../services/dashboardService";
import {
  Package,
  Boxes,
  DollarSign,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Layers,
  Clock,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import LoadingState from "../components/ui/LoadingState";
import ErrorState from "../components/ui/ErrorState";

export const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await dashboardService.getMetrics();
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return <LoadingState message="Calculando indicadores estratégicos do inventário..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="Não foi possível carregar os dados do painel"
        message={error}
        onRetry={fetchDashboard}
      />
    );
  }

  const {
    overview = {},
    stockAlerts = {},
    movementsSummary = {},
    categoryDistribution = [],
    recentMovements = [],
  } = data || {};

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Products */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:border-cyan-500/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total de Produtos
            </span>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-white tracking-tight">
              {overview.totalProducts || 0}
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <span className="text-cyan-400 font-semibold">{overview.totalCategories || 0}</span> categorias registradas
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-transparent"></div>
        </div>

        {/* Units in Stock */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:border-purple-500/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Unidades em Estoque
            </span>
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
              <Boxes className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-white tracking-tight">
              {overview.totalStockUnits || 0}
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              Volume total de itens armazenados
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-transparent"></div>
        </div>

        {/* Inventory Total Value */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Valor do Patrimônio
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-white tracking-tight">
              R$ {(overview.totalInventoryValue || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              Avaliação de custo de estoque
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-transparent"></div>
        </div>

        {/* Stock Alerts Card */}
        <Link
          to="/alerts"
          className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:border-amber-500/40 transition-all block cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Alertas de Estoque
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-amber-300 tracking-tight flex items-baseline gap-2">
              <span>{stockAlerts.lowStockCount || 0}</span>
              {stockAlerts.outOfStockCount > 0 && (
                <span className="text-xs font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                  {stockAlerts.outOfStockCount} zerado(s)
                </span>
              )}
            </div>
            <p className="text-xs text-amber-400/80 mt-1 flex items-center gap-1 group-hover:underline">
              <span>Ver itens que exigem reposição</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-transparent"></div>
        </Link>
      </div>

      {/* Movements balance banner */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Fluxo Operacional de Movimentações</h3>
            <p className="text-xs text-slate-400">Histórico acumulado de entradas e saídas processadas</p>
          </div>
        </div>

        <div className="flex items-center gap-6 w-full md:w-auto justify-around">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ArrowDownRight className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Entradas</div>
              <div className="text-lg font-bold text-white">{movementsSummary.totalEntries || 0}</div>
            </div>
          </div>

          <div className="h-8 w-[1px] bg-slate-800"></div>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <ArrowUpRight className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Saídas</div>
              <div className="text-lg font-bold text-white">{movementsSummary.totalExits || 0}</div>
            </div>
          </div>

          <div className="h-8 w-[1px] bg-slate-800"></div>

          <div>
            <div className="text-xs text-slate-400 font-medium">Total Geral</div>
            <div className="text-lg font-bold text-cyan-400">{movementsSummary.totalMovements || 0}</div>
          </div>
        </div>
      </div>

      {/* Two columns: Category Breakdown & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Category Breakdown */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <Layers className="w-5 h-5 text-cyan-400" />
              <h3 className="font-bold text-white text-base">Distribuição por Categoria</h3>
            </div>
            <Link to="/categories" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300">
              Gerenciar
            </Link>
          </div>

          {categoryDistribution.length === 0 ? (
            <p className="text-sm text-slate-500 my-auto text-center py-8">Nenhuma categoria cadastrada.</p>
          ) : (
            <div className="space-y-4 flex-1">
              {categoryDistribution.map((cat) => {
                const totalUnits = Number(overview.totalStockUnits) || 0;
                const percentage = totalUnits > 0 ? Math.min(100, Math.round((cat.stockUnits / totalUnits) * 100)) : 0;

                return (
                  <div key={cat.id} className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="font-semibold text-white">{cat.name}</span>
                      <span className="text-xs font-medium text-slate-400">
                        {cat.productsCount} itens | R$ {cat.totalValue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden flex">
                      <div
                        className="bg-gradient-to-r from-cyan-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5 font-medium">
                      <span>{cat.stockUnits} unidades</span>
                      <span>{percentage}% do volume</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Movements Activity */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <Clock className="w-5 h-5 text-purple-400" />
              <h3 className="font-bold text-white text-base">Últimas Movimentações</h3>
            </div>
            <Link to="/movements" className="text-xs font-semibold text-purple-400 hover:text-purple-300">
              Ver Histórico Completo
            </Link>
          </div>

          {recentMovements.length === 0 ? (
            <p className="text-sm text-slate-500 my-auto text-center py-8">Nenhuma movimentação recente registrada.</p>
          ) : (
            <div className="space-y-3 flex-1">
              {recentMovements.map((mov) => {
                const isEntry = mov.type === "ENTRY";

                return (
                  <div
                    key={mov.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                          isEntry
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        }`}
                      >
                        {isEntry ? (
                          <ArrowDownRight className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {mov.product?.name || "Produto"}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {isEntry ? "Entrada" : "Saída"} por {mov.user?.name || "Usuário"} ({mov.user?.role})
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div
                        className={`text-sm font-bold ${
                          isEntry ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {isEntry ? `+${mov.quantity}` : `-${mov.quantity}`} un
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {new Date(mov.createdAt).toLocaleDateString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
