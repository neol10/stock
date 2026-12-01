import React from "react";
import { Inbox, Plus } from "lucide-react";

export const EmptyState = ({
  icon: Icon = Inbox,
  title = "Nenhum registro encontrado",
  description = "Ainda não existem dados cadastrados ou os filtros aplicados não retornaram resultados.",
  actionLabel,
  onAction,
}) => {
  return (
    <div className="py-16 px-6 text-center max-w-md mx-auto">
      <div className="w-16 h-16 rounded-2xl bg-slate-900/80 border border-slate-800 text-slate-500 mx-auto mb-4 flex items-center justify-center">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-base font-bold text-white mb-1.5">{title}</h3>
      <p className="text-sm text-slate-400 mb-6 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
};

export default EmptyState;
