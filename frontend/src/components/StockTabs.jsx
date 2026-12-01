import React from "react";
import { NavLink } from "react-router-dom";
import { Package, Layers, AlertTriangle } from "lucide-react";

export const StockTabs = () => {
  const tabs = [
    { to: "/products", label: "Produtos", icon: Package },
    { to: "/categories", label: "Categorias", icon: Layers },
    { to: "/alerts", label: "Estoque Baixo", icon: AlertTriangle },
  ];

  return (
    <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3 overflow-x-auto">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              `inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                isActive
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                  : "text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent"
              }`
            }
          >
            <Icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </NavLink>
        );
      })}
    </div>
  );
};

export default StockTabs;
